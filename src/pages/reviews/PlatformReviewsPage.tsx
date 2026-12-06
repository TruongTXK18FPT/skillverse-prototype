import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  AlertTriangle,
  Angry,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Filter,
  Frown,
  Lock,
  LogIn,
  Meh,
  MessageSquareHeart,
  Quote,
  RefreshCw,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAppToast } from "../../context/ToastContext";
import platformReviewService from "../../services/platformReviewService";
import userService from "../../services/userService";
import {
  EMPTY_PLATFORM_REVIEW_STATS,
  PLATFORM_REVIEW_EXPERIENCE_TAGS,
  PlatformReview,
  PlatformReviewStats,
  RATING_LABELS_VI,
  RATING_STATUS_ORDER,
  formatReviewDateTimeVi,
  formatReviewDateVi,
  getRatingStatusMeta,
  getReviewerInitials,
} from "../../data/platformReviewDTOs";
import "./PlatformReviewsPage.css";

type SortOption = "createdAt,desc" | "rating,desc" | "rating,asc";

const PAGE_SIZE = 9;
const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 1000;
const MAX_TITLE_LENGTH = 120;

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; details?: Record<string, unknown> | string }
      | string
      | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      if (data.details && typeof data.details === "object") {
        const firstDetail = Object.values(data.details).find(
          (val) => typeof val === "string" && val.trim().length > 0,
        );
        if (typeof firstDetail === "string") return firstDetail;
      }
      if (typeof data.message === "string" && data.message.trim()) {
        return data.message;
      }
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

const resolveRoleLabel = (roles?: string[]): string => {
  const upper = (roles || []).map((role) => role.toUpperCase());
  if (upper.includes("ADMIN") || upper.some((r) => r.endsWith("_ADMIN"))) {
    return "Quản trị viên";
  }
  if (upper.includes("MENTOR")) return "Mentor";
  if (upper.includes("RECRUITER") || upper.includes("BUSINESS")) {
    return "Doanh nghiệp";
  }
  return "Học viên";
};

const renderRatingStatusIcon = (star: number, size = 15) => {
  switch (star) {
    case 5:
      return <Sparkles size={size} />;
    case 4:
      return <Smile size={size} />;
    case 3:
      return <Meh size={size} />;
    case 2:
      return <Frown size={size} />;
    default:
      return <Angry size={size} />;
  }
};

const ReviewerAvatar: React.FC<{
  avatarUrl: string | null | undefined;
  fullName: string;
  size?: "sm" | "md" | "lg";
}> = ({ avatarUrl, fullName, size = "md" }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  if (avatarUrl && !failed) {
    return (
      <div className={`sv-rp-avatar sv-rp-avatar--${size}`}>
        <img
          src={avatarUrl}
          alt={fullName}
          onError={() => setFailed(true)}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className={`sv-rp-avatar sv-rp-avatar--${size} sv-rp-avatar--fallback`}>
      <span>{getReviewerInitials(fullName)}</span>
    </div>
  );
};

const PlatformReviewsPage: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { showSuccess, showError } = useAppToast();
  const [searchParams] = useSearchParams();
  const composerRef = useRef<HTMLDivElement | null>(null);

  // Public listing & stats
  const [stats, setStats] = useState<PlatformReviewStats>(EMPTY_PLATFORM_REVIEW_STATS);
  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("createdAt,desc");

  // Current user profile preview (fresh avatar & name)
  const [profilePreview, setProfilePreview] = useState<{
    fullName: string;
    avatarUrl: string | null;
    roleLabel: string;
  }>({
    fullName: user?.fullName || "Thành viên SkillVerse",
    avatarUrl: user?.avatarUrl || null,
    roleLabel: resolveRoleLabel(user?.roles),
  });

  // Current user's own review state
  const [myReview, setMyReview] = useState<PlatformReview | null>(null);
  const [loadingMyReview, setLoadingMyReview] = useState(false);
  const [isEditingMyReview, setIsEditingMyReview] = useState(false);
  const [showDeleteOwnModal, setShowDeleteOwnModal] = useState(false);

  // Composer form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [experienceTag, setExperienceTag] = useState<string>(PLATFORM_REVIEW_EXPERIENCE_TAGS[0]);
  const [title, setTitle] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingOwn, setDeletingOwn] = useState(false);

  useEffect(() => {
    document.title = "Đánh Giá Nền Tảng SkillVerse – Cảm Nhận Cộng Đồng";
  }, []);

  useEffect(() => {
    if (searchParams.get("compose") === "1" && composerRef.current) {
      window.setTimeout(() => {
        composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [searchParams]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await platformReviewService.getPublicStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch platform review stats:", error);
    }
  }, []);

  const fetchPublicReviews = useCallback(async () => {
    try {
      setLoadingList(true);
      const data = await platformReviewService.getPublicReviews({
        rating: ratingFilter,
        page,
        size: PAGE_SIZE,
        sort: sortBy,
      });
      setReviews(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (error) {
      console.error("Failed to fetch public platform reviews:", error);
      showError("Không thể tải đánh giá", "Vui lòng thử lại sau ít phút.");
    } finally {
      setLoadingList(false);
    }
  }, [ratingFilter, page, sortBy, showError]);

  const fetchMyReviewAndProfile = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setMyReview(null);
      setIsEditingMyReview(false);
      return;
    }

    setLoadingMyReview(true);
    try {
      const [existingReviewResult, profileResult] = await Promise.allSettled([
        platformReviewService.getMyReview(),
        userService.getMyProfile(),
      ]);

      let resolvedName = user.fullName || user.email?.split("@")[0] || "Thành viên SkillVerse";
      let resolvedAvatar: string | null = user.avatarUrl || null;
      const roleLabel = resolveRoleLabel(user.roles);

      if (profileResult.status === "fulfilled" && profileResult.value) {
        const profile = profileResult.value as {
          fullName?: string;
          companyName?: string;
          avatarMediaUrl?: string;
          avatarUrl?: string;
          companyLogoUrl?: string;
        };
        if (profile.fullName?.trim()) {
          resolvedName = profile.fullName.trim();
        } else if (profile.companyName?.trim()) {
          resolvedName = profile.companyName.trim();
        }
        const candidateAvatar =
          profile.avatarMediaUrl || profile.avatarUrl || profile.companyLogoUrl;
        if (candidateAvatar?.trim()) {
          resolvedAvatar = candidateAvatar.trim();
        }
      }

      if (existingReviewResult.status === "fulfilled") {
        const existing = existingReviewResult.value;
        setMyReview(existing);
        if (existing) {
          resolvedName = existing.userFullName || resolvedName;
          resolvedAvatar = existing.userAvatar || resolvedAvatar;
          setRating(existing.rating);
          setTitle(existing.title || "");
          setComment(existing.comment);
          setExperienceTag(existing.experienceTag || PLATFORM_REVIEW_EXPERIENCE_TAGS[0]);
          setIsEditingMyReview(false);
        }
      }

      setProfilePreview({
        fullName: resolvedName,
        avatarUrl: resolvedAvatar,
        roleLabel,
      });
    } finally {
      setLoadingMyReview(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchPublicReviews();
  }, [fetchPublicReviews]);

  useEffect(() => {
    if (!authLoading) {
      fetchMyReviewAndProfile();
    }
  }, [authLoading, fetchMyReviewAndProfile]);

  const handleToggleStarFilter = (star: number | null) => {
    setPage(0);
    setRatingFilter((prev) => (prev === star ? null : star));
  };

  const handleStartEdit = () => {
    if (!myReview) return;
    setRating(myReview.rating);
    setTitle(myReview.title || "");
    setComment(myReview.comment);
    setExperienceTag(myReview.experienceTag || PLATFORM_REVIEW_EXPERIENCE_TAGS[0]);
    setFormError(null);
    setIsEditingMyReview(true);
  };

  const handleCancelEdit = () => {
    if (myReview) {
      setRating(myReview.rating);
      setTitle(myReview.title || "");
      setComment(myReview.comment);
      setExperienceTag(myReview.experienceTag || PLATFORM_REVIEW_EXPERIENCE_TAGS[0]);
    }
    setFormError(null);
    setIsEditingMyReview(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!isAuthenticated) {
      setFormError("Vui lòng đăng nhập để gửi đánh giá.");
      return;
    }

    const trimmedComment = comment.trim();
    const trimmedTitle = title.trim();

    if (rating < 1 || rating > 5) {
      setFormError("Vui lòng chọn số sao từ 1 đến 5.");
      return;
    }

    if (trimmedComment.length < MIN_COMMENT_LENGTH) {
      setFormError(`Nội dung đánh giá cần tối thiểu ${MIN_COMMENT_LENGTH} ký tự.`);
      return;
    }

    if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      setFormError(`Nội dung đánh giá tối đa ${MAX_COMMENT_LENGTH} ký tự.`);
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setFormError(`Tiêu đề tối đa ${MAX_TITLE_LENGTH} ký tự.`);
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        rating,
        title: trimmedTitle || undefined,
        comment: trimmedComment,
        experienceTag: experienceTag || undefined,
      };

      const saved = myReview
        ? await platformReviewService.updateMyReview(payload)
        : await platformReviewService.createReview(payload);

      setMyReview(saved);
      setProfilePreview((prev) => ({
        ...prev,
        fullName: saved.userFullName || prev.fullName,
        avatarUrl: saved.userAvatar || prev.avatarUrl,
        roleLabel: saved.userRoleLabel || prev.roleLabel,
      }));
      setIsEditingMyReview(false);
      showSuccess(
        myReview ? "Đã cập nhật đánh giá!" : "Cảm ơn bạn đã đánh giá SkillVerse!",
        "Đánh giá của bạn đã được ghi nhận và hiển thị cùng cộng đồng.",
      );
      setPage(0);
      await Promise.all([fetchStats(), fetchPublicReviews()]);
    } catch (error) {
      const msg = extractErrorMessage(error, "Không thể gửi đánh giá. Vui lòng thử lại.");
      setFormError(msg);
      showError("Gửi đánh giá thất bại", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeleteOwn = async () => {
    try {
      setDeletingOwn(true);
      await platformReviewService.deleteMyReview();
      setMyReview(null);
      setIsEditingMyReview(false);
      setRating(5);
      setTitle("");
      setComment("");
      setExperienceTag(PLATFORM_REVIEW_EXPERIENCE_TAGS[0]);
      setShowDeleteOwnModal(false);
      showSuccess("Đã xóa đánh giá", "Bạn có thể viết đánh giá mới bất cứ lúc nào.");
      setPage(0);
      await Promise.all([fetchStats(), fetchPublicReviews()]);
    } catch (error) {
      const msg = extractErrorMessage(error, "Không thể xóa đánh giá của bạn.");
      showError("Xóa thất bại", msg);
    } finally {
      setDeletingOwn(false);
    }
  };

  const activeRatingValue = hoverRating || rating;
  const activeRatingMeta = RATING_LABELS_VI[activeRatingValue] || RATING_LABELS_VI[5];

  const distributionRows = useMemo(() => {
    const total = stats.totalReviews || 0;
    const raw = [
      { star: 5, count: stats.fiveStarCount },
      { star: 4, count: stats.fourStarCount },
      { star: 3, count: stats.threeStarCount },
      { star: 2, count: stats.twoStarCount },
      { star: 1, count: stats.oneStarCount },
    ];
    return raw.map((item) => ({
      ...item,
      percent: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  }, [stats]);

  const showComposerForm = isAuthenticated && (!myReview || isEditingMyReview);

  return (
    <div className="sv-reviews-page">
      <div className="sv-rp-ambient-glow" aria-hidden="true" />

      <div className="sv-rp-shell">
        {/* Top Back Navigation */}
        <div className="sv-rp-top-nav">
          <Link to="/#danh-gia-skillverse" className="sv-rp-back-link">
            <ArrowLeft size={16} />
            <span>Quay lại Trang Chủ</span>
          </Link>
          <span className="sv-rp-live-chip">
            <Sparkles size={13} />
            <span>VERIFIED COMMUNITY REVIEWS</span>
          </span>
        </div>

        {/* Hero Heading */}
        <header className="sv-rp-hero">
          <div className="sv-rp-kicker">
            <MessageSquareHeart size={15} />
            <span>SKILLVERSE FEEDBACK NEXUS</span>
          </div>
          <h1 className="sv-rp-title">
            Đánh Giá Nền Tảng{" "}
            <span className="sv-rp-neon-text">SkillVerse</span>
          </h1>
          <p className="sv-rp-subtitle">
            Mọi góp ý từ 1 đến 5 sao của bạn đều giúp SkillVerse nâng cấp lộ trình AI, chất lượng Mentor và trải nghiệm học tập mỗi ngày.
          </p>
        </header>

        {/* Main Top Grid: Rating Summary + Auth-gated Composer */}
        <div className="sv-rp-top-grid">
          {/* Left: Stats & Interactive Star Distribution */}
          <aside className="sv-rp-summary-card">
            <div className="sv-rp-corner tl" aria-hidden="true" />
            <div className="sv-rp-corner br" aria-hidden="true" />

            <div className="sv-rp-summary-score">
              <span className="sv-rp-big-neon">
                {stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "0.0"}
              </span>
              <span className="sv-rp-big-max">/ 5.0</span>
            </div>

            <div className="sv-rp-stars-row large" aria-label={`Điểm trung bình ${stats.averageRating} sao`}>
              {[1, 2, 3, 4, 5].map((s) => {
                const filled = stats.totalReviews > 0 && s <= Math.round(stats.averageRating);
                return (
                  <Star
                    key={s}
                    size={22}
                    className={`sv-rp-star ${filled ? "is-filled" : "is-empty"}`}
                    fill={filled ? "currentColor" : "none"}
                  />
                );
              })}
            </div>

            <p className="sv-rp-summary-total">
              <strong>{stats.totalReviews.toLocaleString("vi-VN")}</strong> lượt đánh giá đã xác thực
            </p>

            <div className="sv-rp-dist-list">
              {distributionRows.map((row) => {
                const isSelected = ratingFilter === row.star;
                return (
                  <button
                    key={row.star}
                    type="button"
                    className={`sv-rp-dist-btn ${isSelected ? "is-active" : ""}`}
                    onClick={() => handleToggleStarFilter(row.star)}
                    title={`Lọc các đánh giá ${row.star} sao`}
                  >
                    <span className="sv-rp-dist-star">
                      {row.star} <Star size={12} fill="currentColor" />
                    </span>
                    <span className="sv-rp-dist-bar-track">
                      <span
                        className="sv-rp-dist-bar-fill"
                        style={{ width: `${row.percent}%` }}
                      />
                    </span>
                    <span className="sv-rp-dist-num">{row.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="sv-rp-sentiment-chips">
              <div className="sv-rp-sent-box positive">
                <span className="sv-rp-sent-val">{stats.positiveCount}</span>
                <span className="sv-rp-sent-lbl">Tích cực (4–5★)</span>
              </div>
              <div className="sv-rp-sent-box neutral">
                <span className="sv-rp-sent-val">{stats.neutralCount}</span>
                <span className="sv-rp-sent-lbl">Trung lập (3★)</span>
              </div>
              <div className="sv-rp-sent-box negative">
                <span className="sv-rp-sent-val">{stats.negativeCount}</span>
                <span className="sv-rp-sent-lbl">Góp ý (1–2★)</span>
              </div>
            </div>
          </aside>

          {/* Right: Auth-Gated Composer / Existing Review Card */}
          <section
            ref={composerRef}
            id="write-review"
            className="sv-rp-composer-card"
            aria-labelledby="sv-rp-composer-heading"
          >
            <div className="sv-rp-corner tl" aria-hidden="true" />
            <div className="sv-rp-corner br" aria-hidden="true" />

            {authLoading || loadingMyReview ? (
              <div className="sv-rp-center-state">
                <RefreshCw size={32} className="sv-rp-spin" />
                <p>Đang kiểm tra trạng thái tài khoản...</p>
              </div>
            ) : !isAuthenticated ? (
              <div className="sv-rp-auth-gate">
                <div className="sv-rp-lock-orb">
                  <Lock size={30} />
                </div>
                <span className="sv-rp-gate-badge">
                  <ShieldCheck size={14} />
                  <span>YÊU CẦU ĐĂNG NHẬP</span>
                </span>
                <h2 id="sv-rp-composer-heading" className="sv-rp-gate-title">
                  Đăng nhập để gửi đánh giá kèm{" "}
                  <span className="sv-rp-neon-text">Avatar của bạn</span>
                </h2>
                <p className="sv-rp-gate-desc">
                  Để đảm bảo tính minh bạch và chống spam, chỉ thành viên đã đăng nhập SkillVerse mới có thể chấm sao (1–5★) và viết nhận xét. Đánh giá của bạn sẽ hiển thị kèm ảnh đại diện, tên và vai trò tài khoản.
                </p>
                <div className="sv-rp-gate-actions">
                  <Link
                    to={`/login?redirect=${encodeURIComponent("/reviews?compose=1")}`}
                    className="sv-rp-btn-primary"
                  >
                    <LogIn size={18} />
                    <span>Đăng Nhập Ngay</span>
                  </Link>
                  <Link to="/register" className="sv-rp-btn-ghost">
                    <UserPlus size={17} />
                    <span>Tạo Tài Khoản Mới</span>
                  </Link>
                </div>
              </div>
            ) : !showComposerForm && myReview ? (
              <div className="sv-rp-my-review-view">
                <div className="sv-rp-my-review-top">
                  <span className="sv-rp-verified-pill">
                    <CheckCircle2 size={15} />
                    <span>Đánh giá của bạn đã được đăng tải</span>
                  </span>
                  <div className="sv-rp-my-review-actions">
                    <button
                      type="button"
                      className="sv-rp-btn-ghost compact"
                      onClick={handleStartEdit}
                    >
                      <Edit3 size={15} />
                      <span>Chỉnh sửa</span>
                    </button>
                    <button
                      type="button"
                      className="sv-rp-btn-danger compact"
                      onClick={() => setShowDeleteOwnModal(true)}
                    >
                      <Trash2 size={15} />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>

                <div className="sv-rp-my-review-card">
                  <div className="sv-rp-identity-row">
                    <ReviewerAvatar
                      avatarUrl={myReview.userAvatar}
                      fullName={myReview.userFullName}
                      size="lg"
                    />
                    <div className="sv-rp-identity-info">
                      <h3>{myReview.userFullName}</h3>
                      <div className="sv-rp-identity-meta">
                        <span className="sv-rp-role-badge">{myReview.userRoleLabel}</span>
                        {myReview.experienceTag && (
                          <span className="sv-rp-tag-badge">{myReview.experienceTag}</span>
                        )}
                      </div>
                    </div>
                    <div className="sv-rp-rating-chip">
                      <span>{myReview.rating}.0</span>
                      <Star size={14} fill="currentColor" />
                    </div>
                  </div>

                  <div className="sv-rp-stars-row">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={18}
                        className={`sv-rp-star ${s <= myReview.rating ? "is-filled" : "is-empty"}`}
                        fill={s <= myReview.rating ? "currentColor" : "none"}
                      />
                    ))}
                    <span
                      className={`sv-rp-status-chip tone-${getRatingStatusMeta(myReview.rating).tone}`}
                    >
                      {renderRatingStatusIcon(myReview.rating, 13)}
                      <span>{getRatingStatusMeta(myReview.rating).label}</span>
                    </span>
                    <span className="sv-rp-inline-date">
                      Cập nhật: {formatReviewDateTimeVi(myReview.updatedAt || myReview.createdAt)}
                    </span>
                  </div>

                  {myReview.title && (
                    <h4 className="sv-rp-review-headline">{myReview.title}</h4>
                  )}

                  <p className="sv-rp-review-text">{myReview.comment}</p>
                </div>

                <p className="sv-rp-hint-line">
                  Đánh giá của bạn sẽ tự động xuất hiện ngẫu nhiên trong luồng cảm nhận trên Trang Chủ SkillVerse.
                </p>
              </div>
            ) : (
              <form className="sv-rp-form" onSubmit={handleSubmit} noValidate>
                <div className="sv-rp-form-head">
                  <div>
                    <h2 id="sv-rp-composer-heading" className="sv-rp-form-title">
                      {myReview ? "Cập Nhật Đánh Giá Của Bạn" : "Viết Đánh Giá Về SkillVerse"}
                    </h2>
                    <p className="sv-rp-form-sub">
                      Đánh giá sẽ hiển thị công khai kèm ảnh đại diện tài khoản SkillVerse của bạn.
                    </p>
                  </div>
                  {myReview && (
                    <button
                      type="button"
                      className="sv-rp-btn-ghost compact"
                      onClick={handleCancelEdit}
                    >
                      <X size={15} />
                      <span>Hủy sửa</span>
                    </button>
                  )}
                </div>

                {/* Live Identity Preview with User Avatar */}
                <div className="sv-rp-identity-preview">
                  <ReviewerAvatar
                    avatarUrl={profilePreview.avatarUrl}
                    fullName={profilePreview.fullName}
                    size="md"
                  />
                  <div className="sv-rp-identity-info">
                    <span className="sv-rp-preview-label">Đang đánh giá với tư cách</span>
                    <div className="sv-rp-preview-name-row">
                      <strong>{profilePreview.fullName}</strong>
                      <span className="sv-rp-role-badge">{profilePreview.roleLabel}</span>
                    </div>
                  </div>
                </div>

                {/* 1-5 Star Selector + Interactive Status Deck */}
                <div className="sv-rp-field">
                  <label className="sv-rp-label">
                    Mức độ hài lòng của bạn <span className="sv-rp-req">*</span>
                  </label>
                  <div className={`sv-rp-rating-deck tone-${activeRatingMeta.tone}`}>
                    <div className="sv-rp-star-picker-row">
                      <div
                        className="sv-rp-star-picker"
                        onMouseLeave={() => setHoverRating(0)}
                        role="radiogroup"
                        aria-label="Chọn số sao từ 1 đến 5"
                      >
                        {[1, 2, 3, 4, 5].map((starValue) => {
                          const isActive = starValue <= activeRatingValue;
                          return (
                            <button
                              key={starValue}
                              type="button"
                              role="radio"
                              aria-checked={rating === starValue}
                              aria-label={`${starValue} sao - ${RATING_LABELS_VI[starValue].label}`}
                              className={`sv-rp-star-pick-btn ${isActive ? "is-active" : ""}`}
                              onMouseEnter={() => setHoverRating(starValue)}
                              onClick={() => setRating(starValue)}
                            >
                              <Star size={30} fill={isActive ? "currentColor" : "none"} />
                            </button>
                          );
                        })}
                      </div>

                      <div className="sv-rp-rating-spotlight">
                        <span className={`sv-rp-rating-tone tone-${activeRatingMeta.tone}`}>
                          {renderRatingStatusIcon(activeRatingValue, 15)}
                          <span>
                            {activeRatingValue}/5 • {activeRatingMeta.label}
                          </span>
                        </span>
                        <span className="sv-rp-rating-desc">
                          {activeRatingMeta.description}
                        </span>
                      </div>
                    </div>

                    <div
                      className="sv-rp-status-selector"
                      role="group"
                      aria-label="Chọn nhanh trạng thái đánh giá"
                    >
                      {RATING_STATUS_ORDER.map((starValue) => {
                        const meta = RATING_LABELS_VI[starValue];
                        const isSelected = rating === starValue;
                        const isPreviewed = hoverRating === starValue;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            className={`sv-rp-status-pill tone-${meta.tone} ${isSelected ? "is-selected" : ""} ${isPreviewed ? "is-previewed" : ""}`}
                            onMouseEnter={() => setHoverRating(starValue)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(starValue)}
                          >
                            <span className="sv-rp-status-pill-star">{starValue}★</span>
                            <span className="sv-rp-status-pill-label">{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Experience Tag Selector */}
                <div className="sv-rp-field">
                  <label className="sv-rp-label">Điểm bạn ấn tượng / muốn góp ý</label>
                  <div className="sv-rp-tag-grid">
                    {PLATFORM_REVIEW_EXPERIENCE_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={`sv-rp-tag-option ${experienceTag === tag ? "is-selected" : ""}`}
                        onClick={() => setExperienceTag(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Title */}
                <div className="sv-rp-field">
                  <div className="sv-rp-label-row">
                    <label htmlFor="sv-review-title" className="sv-rp-label">
                      Tiêu đề ngắn (tùy chọn)
                    </label>
                    <span className="sv-rp-char-count">
                      {title.length}/{MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <input
                    id="sv-review-title"
                    type="text"
                    className="sv-rp-input"
                    value={title}
                    maxLength={MAX_TITLE_LENGTH}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Lộ trình AI cực kỳ rõ ràng và dễ theo dõi!"
                  />
                </div>

                {/* Comment Textarea */}
                <div className="sv-rp-field">
                  <div className="sv-rp-label-row">
                    <label htmlFor="sv-review-comment" className="sv-rp-label">
                      Nội dung đánh giá <span className="sv-rp-req">*</span>
                    </label>
                    <span
                      className={`sv-rp-char-count ${
                        comment.trim().length > 0 && comment.trim().length < MIN_COMMENT_LENGTH
                          ? "is-warn"
                          : ""
                      }`}
                    >
                      {comment.trim().length}/{MAX_COMMENT_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="sv-review-comment"
                    className="sv-rp-textarea"
                    rows={4}
                    maxLength={MAX_COMMENT_LENGTH}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm thực tế của bạn về SkillVerse (tối thiểu 10 ký tự)..."
                    required
                  />
                </div>

                {formError && (
                  <div className="sv-rp-form-error" role="alert">
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="sv-rp-form-footer">
                  <span className="sv-rp-form-note">
                    Vui lòng sử dụng ngôn ngữ văn minh, mang tính xây dựng.
                  </span>
                  <button
                    type="submit"
                    className="sv-rp-btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <RefreshCw size={17} className="sv-rp-spin" />
                        <span>Đang gửi...</span>
                      </>
                    ) : (
                      <>
                        <Send size={17} />
                        <span>{myReview ? "Lưu Thay Đổi" : "Gửi Đánh Giá"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* All Public Reviews Directory */}
        <section id="all-reviews" className="sv-rp-list-section" aria-labelledby="sv-rp-list-heading">
          <div className="sv-rp-list-toolbar">
            <div>
              <h2 id="sv-rp-list-heading" className="sv-rp-list-title">
                Tất Cả Đánh Giá Cộng Đồng{" "}
                <span className="sv-rp-count-badge">{totalElements}</span>
              </h2>
              {ratingFilter !== null && (
                <p className="sv-rp-filter-note">
                  Đang lọc các đánh giá <strong>{ratingFilter} sao</strong>
                </p>
              )}
            </div>

            <div className="sv-rp-toolbar-controls">
              <div className="sv-rp-star-filters" role="group" aria-label="Lọc theo số sao">
                <span className="sv-rp-filter-icon">
                  <Filter size={14} />
                </span>
                <button
                  type="button"
                  className={`sv-rp-filter-pill ${ratingFilter === null ? "is-active" : ""}`}
                  onClick={() => handleToggleStarFilter(null)}
                >
                  Tất cả
                </button>
                {[5, 4, 3, 2, 1].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`sv-rp-filter-pill ${ratingFilter === star ? "is-active" : ""}`}
                    onClick={() => handleToggleStarFilter(star)}
                  >
                    {star}★
                  </button>
                ))}
              </div>

              <select
                className="sv-rp-sort-select"
                value={sortBy}
                onChange={(e) => {
                  setPage(0);
                  setSortBy(e.target.value as SortOption);
                }}
                aria-label="Sắp xếp đánh giá"
              >
                <option value="createdAt,desc">Mới nhất</option>
                <option value="rating,desc">Sao cao nhất</option>
                <option value="rating,asc">Sao thấp nhất</option>
              </select>
            </div>
          </div>

          {loadingList ? (
            <div className="sv-rp-center-state box">
              <RefreshCw size={34} className="sv-rp-spin" />
              <p>Đang tải danh sách đánh giá...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="sv-rp-center-state box">
              <MessageSquareHeart size={36} className="sv-rp-empty-icon" />
              <h3>
                {ratingFilter !== null
                  ? `Chưa có đánh giá ${ratingFilter} sao nào`
                  : "Chưa có đánh giá nào được đăng tải"}
              </h3>
              <p>
                {ratingFilter !== null
                  ? "Thử xóa bộ lọc sao để xem tất cả đánh giá khác từ cộng đồng."
                  : "Hãy là người đầu tiên chia sẻ cảm nhận của bạn về SkillVerse!"}
              </p>
              {ratingFilter !== null && (
                <button
                  type="button"
                  className="sv-rp-btn-ghost compact"
                  onClick={() => setRatingFilter(null)}
                >
                  Xem tất cả đánh giá
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="sv-rp-cards-grid">
                {reviews.map((item) => {
                  const isOwn = Boolean(user && item.userId === user.id);
                  return (
                    <article
                      key={item.id}
                      className={`sv-rp-card ${isOwn ? "is-own" : ""}`}
                    >
                      <div className="sv-rp-card-top-line" aria-hidden="true" />

                      <header className="sv-rp-card-header">
                        <div className="sv-rp-card-author">
                          <ReviewerAvatar
                            avatarUrl={item.userAvatar}
                            fullName={item.userFullName}
                            size="md"
                          />
                          <div className="sv-rp-identity-info">
                            <h3 className="sv-rp-card-name">
                              {item.userFullName}
                              {isOwn && <span className="sv-rp-own-chip">Bạn</span>}
                            </h3>
                            <div className="sv-rp-identity-meta">
                              <span className="sv-rp-role-badge">{item.userRoleLabel}</span>
                              <span className="sv-rp-card-date">
                                {formatReviewDateVi(item.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="sv-rp-rating-chip">
                          <span>{item.rating}.0</span>
                          <Star size={13} fill="currentColor" />
                        </div>
                      </header>

                      <div className="sv-rp-card-meta-row">
                        <div className="sv-rp-stars-row">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={15}
                              className={`sv-rp-star ${s <= item.rating ? "is-filled" : "is-empty"}`}
                              fill={s <= item.rating ? "currentColor" : "none"}
                            />
                          ))}
                          <span
                            className={`sv-rp-status-chip tone-${getRatingStatusMeta(item.rating).tone}`}
                          >
                            {getRatingStatusMeta(item.rating).label}
                          </span>
                        </div>
                        {item.experienceTag && (
                          <span className="sv-rp-tag-badge">{item.experienceTag}</span>
                        )}
                      </div>

                      {item.title && (
                        <h4 className="sv-rp-review-headline">{item.title}</h4>
                      )}

                      <div className="sv-rp-card-quote">
                        <Quote size={16} className="sv-rp-quote-icon" aria-hidden="true" />
                        <p className="sv-rp-review-text">{item.comment}</p>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="sv-rp-pagination">
                  <button
                    type="button"
                    className="sv-rp-page-btn"
                    disabled={page <= 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    <ChevronLeft size={16} />
                    <span>Trước</span>
                  </button>
                  <span className="sv-rp-page-info">
                    Trang <strong>{page + 1}</strong> / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="sv-rp-page-btn"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    <span>Tiếp</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Delete Own Review Confirmation Modal */}
      {showDeleteOwnModal &&
        ReactDOM.createPortal(
          <div
            className="sv-rp-modal-overlay"
            onClick={() => !deletingOwn && setShowDeleteOwnModal(false)}
          >
            <div className="sv-rp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sv-rp-modal-head">
                <div className="sv-rp-modal-icon">
                  <AlertTriangle size={22} />
                </div>
                <h3>Xóa đánh giá của bạn?</h3>
              </div>
              <p className="sv-rp-modal-body">
                Đánh giá của bạn sẽ bị gỡ khỏi hệ thống và Trang Chủ SkillVerse. Bạn có thể gửi lại đánh giá mới bất cứ lúc nào.
              </p>
              <div className="sv-rp-modal-foot">
                <button
                  type="button"
                  className="sv-rp-btn-ghost compact"
                  disabled={deletingOwn}
                  onClick={() => setShowDeleteOwnModal(false)}
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  className="sv-rp-btn-danger solid compact"
                  disabled={deletingOwn}
                  onClick={handleConfirmDeleteOwn}
                >
                  {deletingOwn ? "Đang xóa..." : "Xóa đánh giá"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default PlatformReviewsPage;
