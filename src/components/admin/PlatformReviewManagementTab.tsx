import React, { useCallback, useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Filter,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import platformReviewService from "../../services/platformReviewService";
import { useAppToast } from "../../context/ToastContext";
import {
  EMPTY_PLATFORM_REVIEW_STATS,
  PlatformReview,
  PlatformReviewSentiment,
  PlatformReviewStats,
  formatReviewDateTimeVi,
  getRatingStatusMeta,
  getReviewerInitials,
} from "../../data/platformReviewDTOs";
import "./PlatformReviewManagementTab.css";

type AdminSortOption =
  | "createdAt,desc"
  | "createdAt,asc"
  | "rating,asc"
  | "rating,desc";

const PAGE_SIZE = 12;

const extractApiError = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | string | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object" && typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

const AdminReviewerAvatar: React.FC<{
  avatarUrl: string | null;
  fullName: string;
  size?: "sm" | "lg";
}> = ({ avatarUrl, fullName, size = "sm" }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  if (avatarUrl && !failed) {
    return (
      <div className={`prm-avatar prm-avatar--${size}`}>
        <img src={avatarUrl} alt={fullName} onError={() => setFailed(true)} loading="lazy" />
      </div>
    );
  }

  return (
    <div className={`prm-avatar prm-avatar--${size} prm-avatar--fallback`}>
      <span>{getReviewerInitials(fullName)}</span>
    </div>
  );
};

const getSentimentMeta = (rating: number): { label: string; className: string } => {
  if (rating <= 2) {
    return { label: "Tiêu cực", className: "negative" };
  }
  if (rating === 3) {
    return { label: "Trung lập", className: "neutral" };
  }
  return { label: "Tích cực", className: "positive" };
};

const PlatformReviewManagementTab: React.FC = () => {
  const { showSuccess, showError } = useAppToast();

  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [stats, setStats] = useState<PlatformReviewStats>(EMPTY_PLATFORM_REVIEW_STATS);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Filters & Pagination
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sentiment, setSentiment] = useState<PlatformReviewSentiment>("ALL");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<AdminSortOption>("createdAt,desc");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Selection & Modals
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [detailReview, setDetailReview] = useState<PlatformReview | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlatformReview | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(0);
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await platformReviewService.getAdminStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch admin platform review stats:", error);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const data = await platformReviewService.getAdminReviews({
        search: debouncedSearch || undefined,
        rating: ratingFilter,
        sentiment,
        page,
        size: PAGE_SIZE,
        sort: sortBy,
      });
      setReviews(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setSelectedIds([]);
    } catch (error) {
      console.error("Failed to fetch admin platform reviews:", error);
      showError(
        "Lỗi tải danh sách đánh giá",
        extractApiError(error, "Không thể tải danh sách đánh giá trang."),
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, ratingFilter, sentiment, page, sortBy, showError]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleRefreshAll = async () => {
    await Promise.all([fetchStats(), fetchReviews()]);
  };

  const handleSelectSentiment = (next: PlatformReviewSentiment) => {
    setPage(0);
    setRatingFilter(null);
    setSentiment(next);
  };

  const handleSelectRating = (star: number | null) => {
    setPage(0);
    setSentiment("ALL");
    setRatingFilter((prev) => (prev === star ? null : star));
  };

  const allOnPageSelected = useMemo(
    () => reviews.length > 0 && reviews.every((item) => selectedIds.includes(item.id)),
    [reviews, selectedIds],
  );

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(reviews.map((item) => item.id));
    }
  };

  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirmSingleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setActionLoading(true);
      await platformReviewService.deleteReviewAdmin(deleteTarget.id);
      showSuccess(
        "Đã xóa đánh giá",
        `Đã gỡ đánh giá ${deleteTarget.rating} sao của ${deleteTarget.userFullName} khỏi hệ thống.`,
      );
      if (detailReview?.id === deleteTarget.id) {
        setDetailReview(null);
      }
      setDeleteTarget(null);
      await handleRefreshAll();
    } catch (error) {
      showError(
        "Xóa đánh giá thất bại",
        extractApiError(error, "Không thể xóa đánh giá này."),
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      setActionLoading(true);
      const count = await platformReviewService.deleteReviewsBatchAdmin(selectedIds);
      showSuccess(
        "Xóa hàng loạt thành công",
        `Đã xóa ${count} đánh giá khỏi hệ thống và Trang Chủ.`,
      );
      setShowBatchDeleteModal(false);
      setSelectedIds([]);
      await handleRefreshAll();
    } catch (error) {
      showError(
        "Xóa hàng loạt thất bại",
        extractApiError(error, "Không thể xóa các đánh giá đã chọn."),
      );
    } finally {
      setActionLoading(false);
    }
  };

  const positivePercent = stats.totalReviews > 0
    ? Math.round((stats.positiveCount / stats.totalReviews) * 100)
    : 0;
  const negativePercent = stats.totalReviews > 0
    ? Math.round((stats.negativeCount / stats.totalReviews) * 100)
    : 0;

  const starCounts = useMemo(
    () => [
      { star: 5, count: stats.fiveStarCount },
      { star: 4, count: stats.fourStarCount },
      { star: 3, count: stats.threeStarCount },
      { star: 2, count: stats.twoStarCount },
      { star: 1, count: stats.oneStarCount },
    ],
    [stats],
  );

  return (
    <div className="prm-tab">
      {/* Neon HUD Header */}
      <header className="prm-header">
        <div className="prm-header-info">
          <span className="prm-header-eyebrow">KIỂM DUYỆT PHẢN HỒI NỀN TẢNG</span>
          <h2>Quản Lý Đánh Giá Trang SkillVerse</h2>
          <p>
            Giám sát điểm hài lòng cộng đồng, lọc nhanh đánh giá tiêu cực (1–2 sao) và xóa các nội dung không phù hợp khỏi Landing Page.
          </p>
        </div>

        <div className="prm-header-actions">
          <a
            href="/reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="prm-btn prm-btn--ghost"
          >
            <ExternalLink size={16} />
            <span>Xem trang đánh giá</span>
          </a>
          <button
            type="button"
            className="prm-btn prm-btn--cyan"
            onClick={handleRefreshAll}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "prm-spin" : ""} />
            <span>Làm mới</span>
          </button>
        </div>
      </header>

      {/* 5 KPI Summary Cards */}
      <section className="prm-kpi-grid" aria-label="Thống kê đánh giá">
        <button
          type="button"
          className={`prm-kpi-card ${sentiment === "ALL" && ratingFilter === null ? "is-selected" : ""}`}
          onClick={() => handleSelectSentiment("ALL")}
        >
          <div className="prm-kpi-icon cyan">
            <MessageSquare size={20} />
          </div>
          <div className="prm-kpi-body">
            <span className="prm-kpi-label">Tổng Đánh Giá</span>
            <strong className="prm-kpi-value">{stats.totalReviews.toLocaleString("vi-VN")}</strong>
            <span className="prm-kpi-sub">Hiển thị công khai</span>
          </div>
        </button>

        <div className="prm-kpi-card static">
          <div className="prm-kpi-icon gold">
            <Star size={20} fill="currentColor" />
          </div>
          <div className="prm-kpi-body">
            <span className="prm-kpi-label">Điểm Trung Bình</span>
            <strong className="prm-kpi-value neon">
              {stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "0.0"}
              <small> / 5.0</small>
            </strong>
            <div className="prm-mini-stars">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={12}
                  className={s <= Math.round(stats.averageRating) ? "filled" : "empty"}
                  fill={s <= Math.round(stats.averageRating) ? "currentColor" : "none"}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`prm-kpi-card ${sentiment === "POSITIVE" ? "is-selected positive" : ""}`}
          onClick={() => handleSelectSentiment("POSITIVE")}
        >
          <div className="prm-kpi-icon emerald">
            <ThumbsUp size={20} />
          </div>
          <div className="prm-kpi-body">
            <span className="prm-kpi-label">Tích Cực (4–5 ★)</span>
            <strong className="prm-kpi-value emerald">{stats.positiveCount}</strong>
            <span className="prm-kpi-sub">{positivePercent}% tổng đánh giá</span>
          </div>
        </button>

        <button
          type="button"
          className={`prm-kpi-card ${sentiment === "NEUTRAL" ? "is-selected neutral" : ""}`}
          onClick={() => handleSelectSentiment("NEUTRAL")}
        >
          <div className="prm-kpi-icon amber">
            <CheckCircle2 size={20} />
          </div>
          <div className="prm-kpi-body">
            <span className="prm-kpi-label">Trung Lập (3 ★)</span>
            <strong className="prm-kpi-value amber">{stats.neutralCount}</strong>
            <span className="prm-kpi-sub">Cần theo dõi cải thiện</span>
          </div>
        </button>

        <button
          type="button"
          className={`prm-kpi-card danger-card ${sentiment === "NEGATIVE" ? "is-selected negative" : ""}`}
          onClick={() => handleSelectSentiment("NEGATIVE")}
        >
          <div className="prm-kpi-icon danger">
            <ThumbsDown size={20} />
          </div>
          <div className="prm-kpi-body">
            <span className="prm-kpi-label">
              Tiêu Cực (1–2 ★)
              {stats.negativeCount > 0 && <span className="prm-alert-dot" />}
            </span>
            <strong className="prm-kpi-value danger">{stats.negativeCount}</strong>
            <span className="prm-kpi-sub">
              {stats.negativeCount > 0
                ? `${negativePercent}% • Nhấn để kiểm duyệt`
                : "Không có đánh giá tiêu cực"}
            </span>
          </div>
        </button>
      </section>

      {/* Filter & Search Panel */}
      <section className="prm-toolbar-panel">
        <div className="prm-toolbar-top">
          <div className="prm-search-box">
            <Search size={17} className="prm-search-icon" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên người dùng, email, tiêu đề, chủ đề hoặc nội dung đánh giá..."
            />
            {searchInput && (
              <button
                type="button"
                className="prm-search-clear"
                onClick={() => setSearchInput("")}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="prm-sort-wrap">
            <Filter size={15} />
            <select
              value={sortBy}
              onChange={(e) => {
                setPage(0);
                setSortBy(e.target.value as AdminSortOption);
              }}
              aria-label="Sắp xếp danh sách đánh giá"
            >
              <option value="createdAt,desc">Mới nhất trước</option>
              <option value="rating,asc">Sao thấp nhất trước (Ưu tiên tiêu cực)</option>
              <option value="rating,desc">Sao cao nhất trước</option>
              <option value="createdAt,asc">Cũ nhất trước</option>
            </select>
          </div>
        </div>

        <div className="prm-toolbar-bottom">
          {/* Sentiment Tabs */}
          <div className="prm-sentiment-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={sentiment === "ALL" && ratingFilter === null}
              className={`prm-filter-tab ${sentiment === "ALL" && ratingFilter === null ? "active" : ""}`}
              onClick={() => handleSelectSentiment("ALL")}
            >
              Tất cả ({stats.totalReviews})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sentiment === "NEGATIVE"}
              className={`prm-filter-tab danger ${sentiment === "NEGATIVE" ? "active" : ""}`}
              onClick={() => handleSelectSentiment("NEGATIVE")}
            >
              <ShieldAlert size={14} />
              <span>Tiêu cực 1–2★</span>
              <span className="prm-tab-count danger">{stats.negativeCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sentiment === "NEUTRAL"}
              className={`prm-filter-tab neutral ${sentiment === "NEUTRAL" ? "active" : ""}`}
              onClick={() => handleSelectSentiment("NEUTRAL")}
            >
              <span>Trung lập 3★</span>
              <span className="prm-tab-count">{stats.neutralCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sentiment === "POSITIVE"}
              className={`prm-filter-tab positive ${sentiment === "POSITIVE" ? "active" : ""}`}
              onClick={() => handleSelectSentiment("POSITIVE")}
            >
              <span>Tích cực 4–5★</span>
              <span className="prm-tab-count">{stats.positiveCount}</span>
            </button>
          </div>

          {/* Exact Star Quick Chips */}
          <div className="prm-star-chips">
            {starCounts.map(({ star, count }) => (
              <button
                key={star}
                type="button"
                className={`prm-star-chip ${ratingFilter === star ? "active" : ""} ${star <= 2 ? "is-low" : ""}`}
                onClick={() => handleSelectRating(star)}
              >
                <span>{star}★</span>
                <small>{count}</small>
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Moderation Action Bar */}
        {selectedIds.length > 0 && (
          <div className="prm-bulk-bar">
            <span className="prm-bulk-text">
              Đã chọn <strong>{selectedIds.length}</strong> đánh giá
            </span>
            <div className="prm-bulk-actions">
              <button
                type="button"
                className="prm-btn prm-btn--ghost compact"
                onClick={() => setSelectedIds([])}
              >
                Bỏ chọn
              </button>
              <button
                type="button"
                className="prm-btn prm-btn--danger compact"
                onClick={() => setShowBatchDeleteModal(true)}
              >
                <Trash2 size={15} />
                <span>Xóa đã chọn ({selectedIds.length})</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Reviews Moderation Table */}
      <section className="prm-table-card">
        {loading ? (
          <div className="prm-state-box">
            <RefreshCw size={36} className="prm-spin" />
            <p>Đang tải danh sách đánh giá nền tảng...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="prm-state-box">
            <MessageSquare size={38} className="prm-empty-icon" />
            <h3>Không tìm thấy đánh giá nào phù hợp</h3>
            <p>
              {debouncedSearch || ratingFilter !== null || sentiment !== "ALL"
                ? "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm để xem các đánh giá khác."
                : "Chưa có người dùng nào gửi đánh giá cho trang SkillVerse."}
            </p>
            {(debouncedSearch || ratingFilter !== null || sentiment !== "ALL") && (
              <button
                type="button"
                className="prm-btn prm-btn--cyan compact"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setSentiment("ALL");
                  setRatingFilter(null);
                  setPage(0);
                }}
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="prm-table-scroll">
              <table className="prm-table">
                <thead>
                  <tr>
                    <th className="prm-col-check">
                      <input
                        type="checkbox"
                        checked={allOnPageSelected}
                        onChange={toggleSelectAllOnPage}
                        aria-label="Chọn tất cả đánh giá trên trang"
                      />
                    </th>
                    <th className="prm-col-user">Người Đánh Giá</th>
                    <th className="prm-col-rating">Số Sao & Phân Loại</th>
                    <th className="prm-col-content">Nội Dung Đánh Giá</th>
                    <th className="prm-col-date">Thời Gian</th>
                    <th className="prm-col-actions">Kiểm Duyệt</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((review) => {
                    const sentimentMeta = getSentimentMeta(review.rating);
                    const isChecked = selectedIds.includes(review.id);
                    const isEdited =
                      Boolean(review.updatedAt) &&
                      Boolean(review.createdAt) &&
                      review.updatedAt !== review.createdAt;

                    return (
                      <tr
                        key={review.id}
                        className={`${review.negative ? "prm-row-negative" : ""} ${isChecked ? "prm-row-selected" : ""}`}
                      >
                        <td className="prm-col-check">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectRow(review.id)}
                            aria-label={`Chọn đánh giá #${review.id}`}
                          />
                        </td>

                        <td>
                          <div className="prm-user-cell">
                            <AdminReviewerAvatar
                              avatarUrl={review.userAvatar}
                              fullName={review.userFullName}
                            />
                            <div className="prm-user-meta">
                              <strong className="prm-user-name">{review.userFullName}</strong>
                              {review.userEmail && (
                                <span className="prm-user-email">{review.userEmail}</span>
                              )}
                              <div className="prm-user-badges">
                                <span className="prm-role-tag">{review.userRoleLabel}</span>
                                <span className="prm-id-tag">ID #{review.userId}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="prm-rating-cell">
                            <div className="prm-stars-inline">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  size={14}
                                  className={s <= review.rating ? "filled" : "empty"}
                                  fill={s <= review.rating ? "currentColor" : "none"}
                                />
                              ))}
                              <span className="prm-rating-num">{review.rating}/5</span>
                            </div>
                            <span className={`prm-sentiment-badge ${sentimentMeta.className}`}>
                              {getRatingStatusMeta(review.rating).label}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className="prm-content-cell">
                            <div className="prm-content-head">
                              {review.experienceTag && (
                                <span className="prm-exp-chip">{review.experienceTag}</span>
                              )}
                              {review.title && (
                                <span className="prm-review-title">{review.title}</span>
                              )}
                            </div>
                            <p className="prm-review-excerpt">{review.comment}</p>
                          </div>
                        </td>

                        <td>
                          <div className="prm-date-cell">
                            <span>{formatReviewDateTimeVi(review.createdAt)}</span>
                            {isEdited && <small className="prm-edited-flag">Đã chỉnh sửa</small>}
                          </div>
                        </td>

                        <td>
                          <div className="prm-action-cell">
                            <button
                              type="button"
                              className="prm-icon-btn view"
                              title="Xem chi tiết đánh giá"
                              onClick={() => setDetailReview(review)}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              className="prm-icon-btn delete"
                              title="Xóa đánh giá này"
                              onClick={() => setDeleteTarget(review)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="prm-table-footer">
              <span className="prm-total-caption">
                Hiển thị <strong>{reviews.length}</strong> /{" "}
                <strong>{totalElements.toLocaleString("vi-VN")}</strong> đánh giá
              </span>

              {totalPages > 1 && (
                <div className="prm-pagination">
                  <button
                    type="button"
                    className="prm-page-btn"
                    disabled={page <= 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    <ChevronLeft size={16} />
                    <span>Trước</span>
                  </button>
                  <span className="prm-page-text">
                    Trang <strong>{page + 1}</strong> / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="prm-page-btn"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    <span>Tiếp</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </footer>
          </>
        )}
      </section>

      {/* Review Detail Modal */}
      {detailReview &&
        ReactDOM.createPortal(
          <div className="prm-modal-overlay" onClick={() => setDetailReview(null)}>
            <div className="prm-modal prm-detail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="prm-modal-header">
                <div>
                  <span className="prm-modal-eyebrow">CHI TIẾT ĐÁNH GIÁ #{detailReview.id}</span>
                  <h3>Kiểm Duyệt Nội Dung Phản Hồi</h3>
                </div>
                <button
                  type="button"
                  className="prm-modal-close"
                  onClick={() => setDetailReview(null)}
                  aria-label="Đóng"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="prm-modal-body">
                {detailReview.negative && (
                  <div className="prm-negative-alert">
                    <ShieldAlert size={18} />
                    <span>
                      Đánh giá tiêu cực ({detailReview.rating} sao) — Admin có thể xóa nếu nội dung vi phạm tiêu chuẩn cộng đồng, spam hoặc không phù hợp.
                    </span>
                  </div>
                )}

                <div className="prm-detail-user-card">
                  <AdminReviewerAvatar
                    avatarUrl={detailReview.userAvatar}
                    fullName={detailReview.userFullName}
                    size="lg"
                  />
                  <div className="prm-detail-user-info">
                    <h4>{detailReview.userFullName}</h4>
                    <div className="prm-detail-meta-list">
                      <span>
                        <UserIcon size={13} />
                        {detailReview.userRoleLabel} (User ID #{detailReview.userId})
                      </span>
                      {detailReview.userEmail && (
                        <span>
                          <Mail size={13} />
                          {detailReview.userEmail}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="prm-detail-rating-box">
                    <span className="prm-detail-score">{detailReview.rating}.0 ★</span>
                    <span
                      className={`prm-sentiment-badge ${getSentimentMeta(detailReview.rating).className}`}
                    >
                      {getRatingStatusMeta(detailReview.rating).label}
                    </span>
                  </div>
                </div>

                <div className="prm-detail-content-box">
                  <div className="prm-detail-stars-row">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={18}
                        className={s <= detailReview.rating ? "filled" : "empty"}
                        fill={s <= detailReview.rating ? "currentColor" : "none"}
                      />
                    ))}
                    {detailReview.experienceTag && (
                      <span className="prm-exp-chip">{detailReview.experienceTag}</span>
                    )}
                  </div>

                  {detailReview.title && (
                    <h4 className="prm-detail-title">{detailReview.title}</h4>
                  )}

                  <p className="prm-detail-comment">{detailReview.comment}</p>

                  <div className="prm-detail-timestamps">
                    <span>Ngày gửi: {formatReviewDateTimeVi(detailReview.createdAt)}</span>
                    <span>Cập nhật: {formatReviewDateTimeVi(detailReview.updatedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="prm-modal-footer">
                <button
                  type="button"
                  className="prm-btn prm-btn--ghost"
                  onClick={() => setDetailReview(null)}
                >
                  Đóng
                </button>
                <button
                  type="button"
                  className="prm-btn prm-btn--danger"
                  onClick={() => setDeleteTarget(detailReview)}
                >
                  <Trash2 size={16} />
                  <span>Xóa Đánh Giá Này</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Single Delete Confirmation Modal */}
      {deleteTarget &&
        ReactDOM.createPortal(
          <div
            className="prm-modal-overlay high"
            onClick={() => !actionLoading && setDeleteTarget(null)}
          >
            <div className="prm-modal prm-delete-modal" onClick={(e) => e.stopPropagation()}>
              <div className="prm-delete-head">
                <div className="prm-delete-icon">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3>Xác Nhận Xóa Đánh Giá</h3>
                  <p>Hành động này không thể hoàn tác</p>
                </div>
              </div>

              <div className="prm-delete-body">
                <p>
                  Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá{" "}
                  <strong>{deleteTarget.rating} sao</strong> của{" "}
                  <strong>{deleteTarget.userFullName}</strong> khỏi hệ thống và Landing Page không?
                </p>
                <blockquote className="prm-delete-preview">
                  “{deleteTarget.comment}”
                </blockquote>
              </div>

              <div className="prm-modal-footer">
                <button
                  type="button"
                  className="prm-btn prm-btn--ghost"
                  disabled={actionLoading}
                  onClick={() => setDeleteTarget(null)}
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  className="prm-btn prm-btn--danger solid"
                  disabled={actionLoading}
                  onClick={handleConfirmSingleDelete}
                >
                  <Trash2 size={16} />
                  <span>{actionLoading ? "Đang xóa..." : "Xóa vĩnh viễn"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Batch Delete Confirmation Modal */}
      {showBatchDeleteModal &&
        ReactDOM.createPortal(
          <div
            className="prm-modal-overlay high"
            onClick={() => !actionLoading && setShowBatchDeleteModal(false)}
          >
            <div className="prm-modal prm-delete-modal" onClick={(e) => e.stopPropagation()}>
              <div className="prm-delete-head">
                <div className="prm-delete-icon">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3>Xóa Hàng Loạt {selectedIds.length} Đánh Giá?</h3>
                  <p>Hành động này không thể hoàn tác</p>
                </div>
              </div>

              <div className="prm-delete-body">
                <p>
                  Tất cả <strong>{selectedIds.length}</strong> đánh giá đã chọn sẽ bị gỡ vĩnh viễn khỏi cơ sở dữ liệu và Landing Page SkillVerse.
                </p>
              </div>

              <div className="prm-modal-footer">
                <button
                  type="button"
                  className="prm-btn prm-btn--ghost"
                  disabled={actionLoading}
                  onClick={() => setShowBatchDeleteModal(false)}
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  className="prm-btn prm-btn--danger solid"
                  disabled={actionLoading}
                  onClick={handleConfirmBatchDelete}
                >
                  <Trash2 size={16} />
                  <span>{actionLoading ? "Đang xóa..." : `Xóa ${selectedIds.length} đánh giá`}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default PlatformReviewManagementTab;
