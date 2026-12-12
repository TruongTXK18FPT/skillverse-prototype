import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  MessageSquareHeart,
  Quote,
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
  getRatingStatusMeta,
  getReviewerInitials,
} from "../../data/platformReviewDTOs";
import { useAuth } from "../../context/AuthContext";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./PlatformReviewsSection.css";

interface StreamSlot {
  slotKey: string;
  review: PlatformReview;
  dodgeDir: -1 | 1;
  baseY: number;
}

interface CardPhysics {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
  dodgeDir: -1 | 1;
  baseY: number;
}

const STREAM_SPEED_PX_PER_SEC = 46;
const CARD_GAP_DESKTOP = 28;
const CARD_GAP_MOBILE = 20;

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
          draggable={false}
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
  const [heldIndex, setHeldIndex] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const physicsRef = useRef<CardPhysics[]>([]);
  const heldIndexRef = useRef<number | null>(null);

  heldIndexRef.current = heldIndex;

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

  // Build shuffled horizontal stream slots (repeat smoothly when DB has few reviews so stream never has gaps)
  const streamSlots = useMemo<StreamSlot[]>(() => {
    if (reviews.length === 0) return [];
    const shuffled = shuffleArray(reviews);
    const minSlots = 7;
    const totalSlots = Math.max(shuffled.length, minSlots);
    const result: StreamSlot[] = [];

    for (let i = 0; i < totalSlots; i += 1) {
      const review = shuffled[i % shuffled.length];
      const dodgeDir: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const baseY = ((i % 3) - 1) * 7;
      result.push({
        slotKey: `${review.id}-slot-${i}`,
        review,
        dodgeDir,
        baseY,
      });
    }
    return result;
  }, [reviews]);

  // Release held review cleanly whenever pointer is released anywhere or window blurs
  useEffect(() => {
    const releaseHold = () => {
      if (heldIndexRef.current !== null) {
        heldIndexRef.current = null;
        setHeldIndex(null);
      }
    };

    window.addEventListener("pointerup", releaseHold);
    window.addEventListener("pointercancel", releaseHold);
    window.addEventListener("blur", releaseHold);
    return () => {
      window.removeEventListener("pointerup", releaseHold);
      window.removeEventListener("pointercancel", releaseHold);
      window.removeEventListener("blur", releaseHold);
    };
  }, []);

  // 60fps continuous horizontal stream + hold-to-pin + magnetic dodge physics
  useEffect(() => {
    if (streamSlots.length === 0 || loading) return;

    const stageEl = stageRef.current;
    if (!stageEl) return;

    const getMetrics = () => {
      const stageWidth = stageEl.clientWidth || window.innerWidth || 1200;
      const stageHeight = stageEl.clientHeight || 440;
      const isMobile = stageWidth < 680;
      const firstCardEl = cardRefs.current[0];
      const cardWidth = firstCardEl?.offsetWidth || (isMobile ? 290 : 340);
      const cardHeight = firstCardEl?.offsetHeight || 226;
      const gap = isMobile ? CARD_GAP_MOBILE : CARD_GAP_DESKTOP;
      return { stageWidth, stageHeight, cardWidth, cardHeight, gap };
    };

    const initialMetrics = getMetrics();
    const initialStride = initialMetrics.cardWidth + initialMetrics.gap;

    physicsRef.current = streamSlots.map((slot, index) => ({
      x: index * initialStride,
      y: slot.baseY,
      scale: 1,
      rotate: 0,
      opacity: 1,
      dodgeDir: slot.dodgeDir,
      baseY: slot.baseY,
    }));

    let animationFrameId = 0;
    let lastTimestamp = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const { stageWidth, stageHeight, cardWidth, cardHeight, gap } = getMetrics();
      const stride = cardWidth + gap;
      const centerY = (stageHeight - cardHeight) / 2;
      const dodgeRadiusX = cardWidth * 1.18;
      const maxSafeOffsetY = Math.max(48, (stageHeight - cardHeight) / 2 - 12);
      const dodgeAmplitudeY = Math.min(cardHeight * 0.64, maxSafeOffsetY);
      const smooth = 1 - Math.exp(-9.5 * dt);

      const cards = physicsRef.current;
      const currentHeld = heldIndexRef.current;
      const heldCard = currentHeld !== null ? cards[currentHeld] : null;
      const heldCenterX = heldCard ? heldCard.x + cardWidth / 2 : 0;

      // 1. Advance horizontal positions for all non-held cards
      for (let i = 0; i < cards.length; i += 1) {
        if (i === currentHeld) continue;
        cards[i].x -= STREAM_SPEED_PX_PER_SEC * dt;
      }

      // 2. Wrap cards that fully exited the left edge to the right end of the stream
      for (let i = 0; i < cards.length; i += 1) {
        if (i === currentHeld) continue;
        if (cards[i].x < -cardWidth - 36) {
          let maxX = stageWidth;
          for (let j = 0; j < cards.length; j += 1) {
            if (j === i) continue;
            if (cards[j].x > maxX) {
              maxX = cards[j].x;
            }
          }
          cards[i].x = Math.max(stageWidth + gap, maxX + stride);
          cards[i].y = cards[i].baseY;
          cards[i].rotate = 0;
          cards[i].scale = 1;
          cards[i].opacity = 1;
        }
      }

      // 3. When no card is held, softly relax any post-release horizontal overlap
      if (currentHeld === null && cards.length > 1) {
        const order = cards.map((_, idx) => idx).sort((a, b) => cards[a].x - cards[b].x);
        const relaxRate = 1 - Math.exp(-5.5 * dt);
        for (let k = 0; k < order.length - 1; k += 1) {
          const leftCard = cards[order[k]];
          const rightCard = cards[order[k + 1]];
          const actualDist = rightCard.x - leftCard.x;
          if (actualDist < stride) {
            const push = (stride - actualDist) * relaxRate;
            rightCard.x += push;
          }
        }
      }

      // 4. Compute vertical magnetic dodge & apply GPU-accelerated transforms
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const el = cardRefs.current[i];
        if (!el) continue;

        let targetY = card.baseY;
        let targetScale = 1;
        let targetRotate = 0;
        let targetOpacity = 1;

        if (i === currentHeld) {
          targetY = 0;
          targetScale = 1.05;
          targetRotate = 0;
          targetOpacity = 1;
        } else if (heldCard) {
          const cardCenterX = card.x + cardWidth / 2;
          const dx = cardCenterX - heldCenterX;
          const absDx = Math.abs(dx);

          if (absDx < dodgeRadiusX) {
            const norm = absDx / dodgeRadiusX; // 0 at center overlap, 1 at edge
            const dodgeFactor = 0.5 * (1 + Math.cos(Math.PI * norm));
            const steerSign = dx >= 0 ? -1 : 1;
            const curveSlope = Math.sin(Math.PI * norm);

            targetY = card.baseY + card.dodgeDir * dodgeAmplitudeY * dodgeFactor;
            targetScale = 1 - 0.11 * dodgeFactor;
            targetRotate = card.dodgeDir * steerSign * 5.2 * curveSlope;
            targetOpacity = 1 - 0.36 * dodgeFactor;
          }
        }

        card.y += (targetY - card.y) * smooth;
        card.scale += (targetScale - card.scale) * smooth;
        card.rotate += (targetRotate - card.rotate) * smooth;
        card.opacity += (targetOpacity - card.opacity) * smooth;

        const renderY = centerY + card.y;
        el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${renderY.toFixed(2)}px, 0) scale(${card.scale.toFixed(4)}) rotate(${card.rotate.toFixed(2)}deg)`;
        el.style.opacity = card.opacity.toFixed(3);
        el.style.zIndex = i === currentHeld ? "35" : String(10 + Math.round(card.scale * 10));
      }

      animationFrameId = window.requestAnimationFrame(step);
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [streamSlots, loading]);

  const handleCardPointerDown = (index: number, e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    heldIndexRef.current = index;
    setHeldIndex(index);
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
          titlePrefix="Đánh giá về"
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
                <span>Đánh giá SkillVerse ngay</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/reviews" className="sv-pr-cta-secondary">
                Xem tất cả đánh giá
              </Link>
            </div>
          </div>
        </div>

        {/* Continuous Horizontal Stream Stage with Hold-to-Pin & Magnetic Dodge */}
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
        ) : streamSlots.length === 0 ? (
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
              <span>Gửi đánh giá đầu tiên</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div
            ref={stageRef}
            className={`sv-pr-hstream-stage ${heldIndex !== null ? "has-held-card" : ""}`}
            aria-label="Luồng đánh giá chạy ngang liên tục — nhấn giữ một thẻ để đọc"
          >
            <div className="sv-pr-hfade left" aria-hidden="true" />
            <div className="sv-pr-hfade right" aria-hidden="true" />

            {streamSlots.map((slot, index) => {
              const { review } = slot;
              const isHeld = heldIndex === index;

              return (
                <article
                  key={slot.slotKey}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className={`sv-pr-review-card sv-pr-hcard ${isHeld ? "is-held" : ""}`}
                  onPointerDown={(e) => handleCardPointerDown(index, e)}
                  onDragStart={(e) => e.preventDefault()}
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
                    <div className="sv-pr-rating-inline-group">
                      {renderStarRow(review.rating, 14)}
                      <span
                        className={`sv-pr-status-pill tone-${getRatingStatusMeta(review.rating).tone}`}
                      >
                        {getRatingStatusMeta(review.rating).label}
                      </span>
                    </div>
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
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default PlatformReviewsSection;
