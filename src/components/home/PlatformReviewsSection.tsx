import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  MessageSquareHeart,
  Pause,
  Play,
  Quote,
  Shuffle,
  Sparkles,
  Star,
  UserCheck,
} from "lucide-react";
import platformReviewService from "../../services/platformReviewService";
import {
  EMPTY_PLATFORM_REVIEW_STATS,
  PlatformReview,
  PlatformReviewStats,
  formatReviewDateVi,
  getReviewerInitials,
} from "../../data/platformReviewDTOs";
import { useAuth } from "../../context/AuthContext";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./PlatformReviewsSection.css";

interface LaneCardEntry {
  instanceKey: string;
  review: PlatformReview;
}

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const resolveLaneLayout = (
  reviewCount: number,
  viewportWidth: number,
): { laneCount: number; cardsPerLane: number } => {
  if (reviewCount <= 0) {
    return { laneCount: 0, cardsPerLane: 0 };
  }
  if (viewportWidth < 720) {
    return { laneCount: 1, cardsPerLane: reviewCount >= 3 ? 2 : 1 };
  }
  if (viewportWidth < 1120) {
    if (reviewCount === 1) return { laneCount: 1, cardsPerLane: 1 };
    if (reviewCount <= 3) return { laneCount: 1, cardsPerLane: reviewCount >= 3 ? 2 : 1 };
    if (reviewCount === 4) return { laneCount: 2, cardsPerLane: 1 };
    return { laneCount: 2, cardsPerLane: 2 };
  }
  // Desktop (>= 1120px)
  if (reviewCount === 1) return { laneCount: 1, cardsPerLane: 1 };
  if (reviewCount <= 3) return { laneCount: 1, cardsPerLane: reviewCount >= 3 ? 2 : 1 };
  if (reviewCount === 4) return { laneCount: 2, cardsPerLane: 1 };
  if (reviewCount <= 7) return { laneCount: 2, cardsPerLane: 2 };
  return { laneCount: 3, cardsPerLane: 2 };
};

const ReviewAvatar: React.FC<{
  avatarUrl: string | null;
  fullName: string;
}> = ({ avatarUrl, fullName }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  if (avatarUrl && !imgFailed) {
    return (
      <div className="sv-pr-avatar-ring">
        <img
          src={avatarUrl}
          alt={fullName}
          className="sv-pr-avatar-img"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className="sv-pr-avatar-ring sv-pr-avatar-fallback" aria-hidden="true">
      <span>{getReviewerInitials(fullName)}</span>
    </div>
  );
};

const renderStarRow = (rating: number, size = 15) => (
  <div className="sv-pr-stars" aria-label={`Đánh giá ${rating} trên 5 sao`}>
    {[1, 2, 3, 4, 5].map((starIndex) => {
      const filled = starIndex <= rating;
      return (
        <Star
          key={starIndex}
          size={size}
          className={`sv-pr-star ${filled ? "is-filled" : "is-empty"}`}
          fill={filled ? "currentColor" : "none"}
        />
      );
    })}
  </div>
);

const PlatformReviewsSection: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [stats, setStats] = useState<PlatformReviewStats>(EMPTY_PLATFORM_REVIEW_STATS);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredLane, setHoveredLane] = useState<number | null>(null);
  const [lanes, setLanes] = useState<LaneCardEntry[][]>([]);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280,
  );

  const counterRef = useRef(1);
  const lanesRef = useRef<LaneCardEntry[][]>([]);
  const hoveredLaneRef = useRef<number | null>(null);
  const isPausedRef = useRef(false);

  lanesRef.current = lanes;
  hoveredLaneRef.current = hoveredLane;
  isPausedRef.current = isPaused;

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchShowcaseData = async () => {
      try {
        setLoading(true);
        const [showcaseList, statsData] = await Promise.all([
          platformReviewService.getShowcaseReviews(30),
          platformReviewService.getPublicStats(),
        ]);
        if (!active) return;
        setReviews(showcaseList);
        setStats(statsData);
      } catch (error) {
        console.error("Failed to fetch SkillVerse platform reviews:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchShowcaseData();
    return () => {
      active = false;
    };
  }, []);

  const { laneCount, cardsPerLane } = useMemo(
    () => resolveLaneLayout(reviews.length, viewportWidth),
    [reviews.length, viewportWidth],
  );

  const buildInitialLanes = useCallback(
    (sourceReviews: PlatformReview[], cols: number, perCol: number): LaneCardEntry[][] => {
      if (cols === 0 || perCol === 0 || sourceReviews.length === 0) {
        return [];
      }
      const shuffled = shuffleArray(sourceReviews);
      const nextLanes: LaneCardEntry[][] = [];
      let cursor = 0;
      for (let laneIdx = 0; laneIdx < cols; laneIdx += 1) {
        const laneItems: LaneCardEntry[] = [];
        for (let slotIdx = 0; slotIdx < perCol && cursor < shuffled.length; slotIdx += 1) {
          const item = shuffled[cursor];
          cursor += 1;
          counterRef.current += 1;
          laneItems.push({
            instanceKey: `${item.id}-${counterRef.current}`,
            review: item,
          });
        }
        nextLanes.push(laneItems);
      }
      return nextLanes;
    },
    [],
  );

  useEffect(() => {
    setLanes(buildInitialLanes(reviews, laneCount, cardsPerLane));
  }, [reviews, laneCount, cardsPerLane, buildInitialLanes]);

  const canAnimate = useMemo(
    () => reviews.length > laneCount * cardsPerLane && laneCount > 0,
    [reviews.length, laneCount, cardsPerLane],
  );

  const advanceLaneRandomly = useCallback(
    (laneIndex: number) => {
      if (reviews.length <= 1) return;

      setLanes((prevLanes) => {
        if (!prevLanes[laneIndex] || prevLanes[laneIndex].length === 0) {
          return prevLanes;
        }

        // Collect all review IDs currently displayed across every lane
        const visibleIds = new Set<number>();
        prevLanes.forEach((lane) => {
          lane.forEach((entry) => visibleIds.add(entry.review.id));
        });

        let candidates = reviews.filter((r) => !visibleIds.has(r.id));
        if (candidates.length === 0) {
          const currentLaneIds = new Set(prevLanes[laneIndex].map((e) => e.review.id));
          candidates = reviews.filter((r) => !currentLaneIds.has(r.id));
        }
        if (candidates.length === 0) {
          return prevLanes;
        }

        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        counterRef.current += 1;
        const newEntry: LaneCardEntry = {
          instanceKey: `${picked.id}-${counterRef.current}`,
          review: picked,
        };

        const isDownwardLane = laneCount >= 2 && laneIndex % 2 === 1;
        const nextLanes = prevLanes.map((lane, idx) => {
          if (idx !== laneIndex) return lane;
          if (lane.length <= 1) return [newEntry];
          // Smooth vertical step:
          // Upward lanes drop oldest top card & append fresh card at bottom
          // Middle downward lane prepends fresh card at top & drops bottom card
          return isDownwardLane
            ? [newEntry, ...lane.slice(0, lane.length - 1)]
            : [...lane.slice(1), newEntry];
        });

        return nextLanes;
      });
    },
    [reviews, laneCount],
  );

  // Independent, slow, randomized step-and-dwell vertical schedulers per lane
  useEffect(() => {
    if (!canAnimate) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timerIds: Array<number | undefined> = new Array(laneCount).fill(undefined);
    let disposed = false;

    const scheduleLaneTick = (laneIndex: number, isInitial: boolean) => {
      if (disposed) return;
      // Generous reading dwell time: ~6.2s to 9.8s per lane with organic random jitter
      const baseDwellMs = 6200 + laneIndex * 950;
      const randomJitterMs = Math.floor(Math.random() * 2600);
      const initialOffsetMs = isInitial ? 2600 + laneIndex * 2100 + Math.floor(Math.random() * 1100) : baseDwellMs + randomJitterMs;

      timerIds[laneIndex] = window.setTimeout(() => {
        if (disposed) return;
        const pausedNow =
          isPausedRef.current ||
          hoveredLaneRef.current === laneIndex ||
          document.visibilityState === "hidden";

        if (!pausedNow && lanesRef.current.length > laneIndex) {
          advanceLaneRandomly(laneIndex);
        }
        scheduleLaneTick(laneIndex, false);
      }, initialOffsetMs);
    };

    for (let i = 0; i < laneCount; i += 1) {
      scheduleLaneTick(i, true);
    }

    return () => {
      disposed = true;
      timerIds.forEach((id) => {
        if (id !== undefined) {
          window.clearTimeout(id);
        }
      });
    };
  }, [canAnimate, laneCount, advanceLaneRandomly]);

  const handleManualShuffle = () => {
    if (reviews.length <= 1) return;
    setLanes(buildInitialLanes(reviews, laneCount, cardsPerLane));
  };

  const starBreakdown = useMemo(() => {
    const total = stats.totalReviews || 0;
    const rows = [
      { star: 5, count: stats.fiveStarCount },
      { star: 4, count: stats.fourStarCount },
      { star: 3, count: stats.threeStarCount },
      { star: 2, count: stats.twoStarCount },
      { star: 1, count: stats.oneStarCount },
    ];
    return rows.map((row) => ({
      ...row,
      percent: total > 0 ? Math.round((row.count / total) * 100) : 0,
    }));
  }, [stats]);

  const formattedAverage = stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "5.0";

  return (
    <section
      className="sv-platform-reviews-section"
      id="danh-gia-skillverse"
      aria-labelledby="sv-platform-reviews-heading"
    >
      <div className="section-container sv-pr-container">
        <SectionHeaderHUD
          id="sv-platform-reviews-heading"
          indexLabel="04"
          eyebrow="TIẾNG NÓI TỪ CỘNG ĐỒNG"
          titlePrefix="Đánh Giá Về"
          titleHighlight="SkillVerse"
          icon={<MessageSquareHeart size={26} />}
          microNote="Những chia sẻ thực tế từ học viên, Mentor và doanh nghiệp đã trải nghiệm hệ sinh thái định hướng nghề nghiệp AI của SkillVerse."
        />

        {/* Neon Telemetry Bar + Direct CTA to Review Page */}
        <div className="sv-pr-telemetry-panel">
          <div className="sv-pr-holo-corner tl" aria-hidden="true" />
          <div className="sv-pr-holo-corner br" aria-hidden="true" />

          <div className="sv-pr-score-block">
            <div className="sv-pr-score-badge">
              <Sparkles size={14} />
              <span>CHỈ SỐ HÀI LÒNG THỰC TẾ</span>
            </div>
            <div className="sv-pr-score-value-row">
              <span className="sv-pr-neon-score">{formattedAverage}</span>
              <span className="sv-pr-score-max">/ 5.0</span>
            </div>
            {renderStarRow(Math.round(stats.totalReviews > 0 ? stats.averageRating : 5), 18)}
            <p className="sv-pr-score-caption">
              {stats.totalReviews > 0
                ? `Dựa trên ${stats.totalReviews.toLocaleString("vi-VN")} đánh giá đã xác thực tài khoản`
                : "Hãy trở thành thành viên đầu tiên gửi đánh giá cho SkillVerse"}
            </p>
          </div>

          <div className="sv-pr-distribution-block" aria-label="Phân bố điểm đánh giá">
            {starBreakdown.map((item) => (
              <div key={item.star} className="sv-pr-dist-row">
                <span className="sv-pr-dist-label">
                  {item.star} <Star size={12} fill="currentColor" />
                </span>
                <div className="sv-pr-dist-track">
                  <div
                    className="sv-pr-dist-fill"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
                <span className="sv-pr-dist-count">{item.count}</span>
              </div>
            ))}
          </div>

          <div className="sv-pr-cta-block">
            <p className="sv-pr-cta-eyebrow">CHIA SẺ TRẢI NGHIỆM CỦA BẠN</p>
            <h3 className="sv-pr-cta-title">
              Bạn nghĩ gì về <span className="sv-pr-neon-inline">SkillVerse</span>?
            </h3>
            <p className="sv-pr-cta-note">
              <UserCheck size={15} />
              <span>
                {isAuthenticated
                  ? "Bạn đã đăng nhập — gửi đánh giá kèm ảnh đại diện ngay!"
                  : "Đăng nhập tài khoản SkillVerse để gửi đánh giá kèm ảnh đại diện của bạn."}
              </span>
            </p>
            <div className="sv-pr-cta-actions">
              <Link to="/reviews?compose=1" className="sv-pr-cta-primary">
                <span>Đánh Giá SkillVerse Ngay</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/reviews" className="sv-pr-cta-secondary">
                Xem tất cả đánh giá
              </Link>
            </div>
          </div>
        </div>

        {/* Vertical Randomized Review Stream Stage */}
        {loading ? (
          <div className="sv-pr-loading-grid" aria-busy="true">
            {[0, 1, 2].map((col) => (
              <div key={col} className="sv-pr-skeleton-card">
                <div className="sv-pr-skeleton-head">
                  <div className="sv-pr-skeleton-avatar" />
                  <div className="sv-pr-skeleton-meta">
                    <div className="sv-pr-skeleton-line short" />
                    <div className="sv-pr-skeleton-line tiny" />
                  </div>
                </div>
                <div className="sv-pr-skeleton-line" />
                <div className="sv-pr-skeleton-line" />
                <div className="sv-pr-skeleton-line medium" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="sv-pr-empty-stage">
            <div className="sv-pr-empty-icon">
              <MessageSquareHeart size={34} />
            </div>
            <h3 className="sv-pr-empty-title">
              Luồng đánh giá cộng đồng đang chờ những <span className="sv-pr-neon-inline">tín hiệu đầu tiên</span>
            </h3>
            <p className="sv-pr-empty-desc">
              Hãy chia sẻ cảm nhận từ 1 đến 5 sao về trải nghiệm học tập, lộ trình AI hoặc Mentor của bạn trên SkillVerse.
            </p>
            <Link to="/reviews?compose=1" className="sv-pr-cta-primary">
              <span>Gửi Đánh Giá Đầu Tiên</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="sv-pr-stream-wrapper">
            {/* Subtle Stream Controls & Live Status */}
            <div className="sv-pr-stream-toolbar">
              <div className="sv-pr-live-pill">
                <span className={`sv-pr-live-dot ${isPaused || hoveredLane !== null ? "is-paused" : ""}`} />
                <span>
                  {hoveredLane !== null
                    ? "Đang tạm dừng cột bạn di chuột để dễ đọc"
                    : isPaused
                      ? "Đã tạm dừng luồng đánh giá"
                      : canAnimate
                        ? "Luồng đánh giá ngẫu nhiên mượt mà • Di chuột vào thẻ để dừng đọc"
                        : "Hiển thị các đánh giá mới nhất từ thành viên SkillVerse"}
                </span>
              </div>

              {canAnimate && (
                <div className="sv-pr-stream-controls">
                  <button
                    type="button"
                    className="sv-pr-control-btn"
                    onClick={() => setIsPaused((prev) => !prev)}
                  >
                    {isPaused ? <Play size={14} /> : <Pause size={14} />}
                    <span>{isPaused ? "Tiếp tục chạy" : "Tạm dừng"}</span>
                  </button>
                  <button
                    type="button"
                    className="sv-pr-control-btn"
                    onClick={handleManualShuffle}
                    title="Hiển thị tổ hợp đánh giá ngẫu nhiên khác"
                  >
                    <Shuffle size={14} />
                    <span>Đổi ngẫu nhiên</span>
                  </button>
                </div>
              )}
            </div>

            {/* Vertical Multi-Lane Stage */}
            <div
              className={`sv-pr-lanes-stage sv-pr-lanes-${laneCount}`}
              aria-live="polite"
            >
              <div className="sv-pr-edge-fade top" aria-hidden="true" />
              <div className="sv-pr-edge-fade bottom" aria-hidden="true" />

              {lanes.map((laneCards, laneIndex) => {
                const isDownward = laneCount >= 2 && laneIndex % 2 === 1;
                const enterY = isDownward ? -44 : 44;
                const exitY = isDownward ? 44 : -44;
                const isLaneHovered = hoveredLane === laneIndex;

                return (
                  <div
                    key={laneIndex}
                    className={`sv-pr-lane ${isLaneHovered ? "is-hovered" : ""}`}
                    onMouseEnter={() => setHoveredLane(laneIndex)}
                    onMouseLeave={() => setHoveredLane((prev) => (prev === laneIndex ? null : prev))}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {laneCards.map(({ instanceKey, review }) => (
                        <motion.article
                          key={instanceKey}
                          layout="position"
                          initial={{ opacity: 0, y: enterY, scale: 0.965 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: exitY, scale: 0.965 }}
                          transition={{
                            duration: 1.35,
                            ease: [0.22, 1, 0.36, 1],
                            layout: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
                          }}
                          className="sv-pr-review-card"
                        >
                          <div className="sv-pr-card-glow-line" aria-hidden="true" />

                          <header className="sv-pr-card-header">
                            <div className="sv-pr-card-author">
                              <ReviewAvatar
                                avatarUrl={review.userAvatar}
                                fullName={review.userFullName}
                              />
                              <div className="sv-pr-author-info">
                                <h4 className="sv-pr-author-name">{review.userFullName}</h4>
                                <div className="sv-pr-author-meta">
                                  <span className="sv-pr-role-chip">{review.userRoleLabel}</span>
                                  {review.createdAt && (
                                    <span className="sv-pr-date">
                                      {formatReviewDateVi(review.createdAt)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="sv-pr-card-rating-pill">
                              <span>{review.rating}.0</span>
                              <Star size={13} fill="currentColor" />
                            </div>
                          </header>

                          <div className="sv-pr-card-rating-row">
                            {renderStarRow(review.rating, 14)}
                            {review.experienceTag && (
                              <span className="sv-pr-tag-chip">{review.experienceTag}</span>
                            )}
                          </div>

                          {review.title && (
                            <h5 className="sv-pr-card-title">{review.title}</h5>
                          )}

                          <div className="sv-pr-card-body">
                            <Quote size={16} className="sv-pr-quote-icon" aria-hidden="true" />
                            <p className="sv-pr-card-comment">{review.comment}</p>
                          </div>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PlatformReviewsSection;
