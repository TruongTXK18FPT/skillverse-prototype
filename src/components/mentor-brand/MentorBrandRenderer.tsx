import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  EyeOff,
  Film,
  FolderGit2,
  Github,
  Globe,
  Linkedin,
  MapPin,
  MessageSquare,
  Newspaper,
  Palette,
  Pencil,
  Quote,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Target,
  Users,
  Video,
  Youtube,
  Zap,
} from "lucide-react";
import {
  BRAND_SECTION_REGISTRY,
  BrandSectionId,
  MentorBrandConfig,
  MentorBrandResponse,
} from "../../types/MentorBrand";
import { CourseSummaryDTO } from "../../data/courseDTOs";
import { ReviewResponse } from "../../services/reviewService";
import "./MentorBrandPage.css";
import { getSafeHref } from '../../utils/sanitizeHtml';

interface MentorBrandRendererProps {
  data: MentorBrandResponse;
  config: MentorBrandConfig;
  courses?: CourseSummaryDTO[];
  reviews?: ReviewResponse[];
  isOwner?: boolean;
  isPreviewMode?: boolean;
  activePreviewSection?: BrandSectionId | null;
  onSelectSection?: (sectionId: BrandSectionId) => void;
  onMoveSection?: (sectionId: BrandSectionId, direction: -1 | 1) => void;
  onHideSection?: (sectionId: BrandSectionId) => void;
  onBookSession?: (bookingType: "GENERAL" | "ROADMAP_MENTORING") => void;
  onOpenStudio?: () => void;
}

function getInitials(name: string): string {
  const parts = (name || "M").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

function formatVnd(amount?: number | null): string {
  if (!amount || amount <= 0) return "Liên hệ";
  return `${Math.round(amount).toLocaleString("vi-VN")} đ`;
}

const REVIEW_TAG_META: Record<
  string,
  {
    label: string;
    icon: React.ComponentType<{ size?: number }>;
  }
> = {
  CONTENT_QUALITY: {
    label: "Chất lượng nội dung",
    icon: BookOpen,
  },
  PUNCTUALITY: {
    label: "Đúng giờ",
    icon: Clock,
  },
  COMMUNICATION: {
    label: "Giao tiếp tốt",
    icon: MessageSquare,
  },
  PREPARATION: {
    label: "Chuẩn bị kỹ",
    icon: CheckCircle2,
  },
  FRIENDLY: {
    label: "Thân thiện",
    icon: Smile,
  },
  KNOWLEDGEABLE: {
    label: "Chuyên môn cao",
    icon: Zap,
  },
};

function parseReviewComment(raw?: string | null): {
  tags: string[];
  message: string;
} {
  const src = (raw || "").trim();
  const match = src.match(/^\[([A-Z0-9_,\s]+)\]\s*(.*)$/s);
  if (!match) return { tags: [], message: src };
  const tags = match[1]
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return { tags, message: match[2].trim() };
}

function formatFallbackReviewTag(code: string): string {
  return code
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function resolveVideoEmbed(url: string): {
  type: "iframe" | "video" | "none";
  src: string;
} {
  const trimmed = (url || "").trim();
  if (!trimmed) return { type: "none", src: "" };

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
  );
  if (ytMatch) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  const tiktokMatch = trimmed.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tiktokMatch) {
    return {
      type: "iframe",
      src: `https://www.tiktok.com/player/v1/${tiktokMatch[1]}`,
    };
  }

  return { type: "video", src: trimmed };
}

/**
 * Hiển thị danh sách thẻ gọn gàng:
 * - 1, 2, 3 mục -> lưới cân đối vừa khít 1 hàng (không bị lòi thẻ xuống hàng)
 * - 4+ mục -> thanh trượt ngang 1 hàng mượt có nút mũi tên trái/phải
 */
const CompactRowShowcase: React.FC<{
  count: number;
  headerLeft?: React.ReactNode;
  children: React.ReactNode;
}> = ({ count, headerLeft, children }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const useCarousel = count > 3;

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.72), behavior: "smooth" });
  };

  return (
    <>
      {(headerLeft || useCarousel) && (
        <div className="mb-section-head-row">
          <div>{headerLeft}</div>
          {useCarousel && (
            <div className="mb-carousel-controls" aria-label="Điều hướng ngang">
              <button
                type="button"
                className="mb-carousel-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollByCard(-1);
                }}
                title="Xem trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="mb-carousel-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollByCard(1);
                }}
                title="Xem tiếp"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {useCarousel ? (
        <div ref={trackRef} className="mb-carousel-track">
          {children}
        </div>
      ) : (
        <div className={`mb-balanced-grid cols-${Math.max(1, Math.min(3, count))}`}>
          {children}
        </div>
      )}
    </>
  );
};

const MentorBrandRenderer: React.FC<MentorBrandRendererProps> = ({
  data,
  config,
  courses = [],
  reviews = [],
  isOwner = false,
  isPreviewMode = false,
  activePreviewSection = null,
  onSelectSection,
  onMoveSection,
  onHideSection,
  onBookSession,
  onOpenStudio,
}) => {
  const visibleBlocks = config.sections.filter(
    (block) => block.visible || block.id === "hero",
  );

  const renderSectionWrapper = (
    sectionId: BrandSectionId,
    visibleIdx: number,
    children: React.ReactNode,
  ) => {
    if (!children) return null;
    const isSelectable = isPreviewMode && Boolean(onSelectSection);
    const isActive = isPreviewMode && activePreviewSection === sectionId;
    const meta = BRAND_SECTION_REGISTRY.find((m) => m.id === sectionId);

    return (
      <motion.div
        key={sectionId}
        id={`brand-section-${sectionId}`}
        className={`mb-section-wrap ${isSelectable ? "is-selectable" : ""} ${isActive ? "is-active-preview" : ""}`}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.32 }}
      >
        {isPreviewMode && onSelectSection && (
          <div className="mb-canvas-toolbar">
            <span className="mb-canvas-toolbar-label">
              Mục: {meta?.defaultTitle || sectionId}
            </span>

            <div className="mb-canvas-toolbar-actions">
              <button
                type="button"
                className="mb-canvas-edit-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSection(sectionId);
                }}
              >
                <Pencil size={12} />
                <span>Chỉnh sửa</span>
              </button>

              {onMoveSection && (
                <>
                  <button
                    type="button"
                    className="mb-canvas-icon-btn"
                    disabled={visibleIdx === 0}
                    title="Đưa lên"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSection(sectionId, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="mb-canvas-icon-btn"
                    disabled={visibleIdx === visibleBlocks.length - 1}
                    title="Đưa xuống"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSection(sectionId, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                </>
              )}

              {onHideSection && !meta?.locked && (
                <button
                  type="button"
                  className="mb-canvas-icon-btn"
                  title="Ẩn mục này"
                  onClick={(e) => {
                    e.stopPropagation();
                    onHideSection(sectionId);
                  }}
                >
                  <EyeOff size={13} />
                </button>
              )}
            </div>
          </div>
        )}

        {children}
      </motion.div>
    );
  };

  const renderHeroSection = () => {
    const cutoutSrc = config.cutoutImageUrl;
    const avatarFallback = config.studioPortraitUrl || data.avatarUrl;
    const socials = config.socialLinks || {};

    return (
      <header className="mb-hero-card">
        {config.coverBannerUrl && (
          <div
            className="mb-hero-cover-bg"
            style={{ backgroundImage: `url(${config.coverBannerUrl})` }}
            aria-hidden="true"
          />
        )}
        <div className="mb-hero-cover-vignette" aria-hidden="true" />
        <div className="mb-corner tl" aria-hidden="true" />
        <div className="mb-corner tr" aria-hidden="true" />
        <div className="mb-corner bl" aria-hidden="true" />
        <div className="mb-corner br" aria-hidden="true" />

        <div className={`mb-hero-grid layout-${config.heroLayout || "split-right"}`}>
          <div className="mb-hero-info">
            <span className="mb-hero-badge">
              <Sparkles size={13} />
              <span>{config.heroBadge || "MENTOR ĐÃ XÁC THỰC"}</span>
            </span>

            <h1 className="mb-hero-name">{data.fullName}</h1>

            {data.professionalTitle && (
              <p className="mb-hero-role">{data.professionalTitle}</p>
            )}

            {config.heroHeadline && (
              <p className="mb-hero-headline">{config.heroHeadline}</p>
            )}

            {config.heroStatement && (
              <p className="mb-hero-statement">{config.heroStatement}</p>
            )}

            <div className="mb-hero-meta-pills">
              {data.location && (
                <span className="mb-meta-pill">
                  <MapPin size={14} />
                  <span>{data.location}</span>
                </span>
              )}
              {typeof data.yearsOfExperience === "number" && data.yearsOfExperience > 0 && (
                <span className="mb-meta-pill">
                  <Briefcase size={14} />
                  <span>{data.yearsOfExperience}+ năm kinh nghiệm</span>
                </span>
              )}
              {data.identityVerified && (
                <span className="mb-meta-pill">
                  <ShieldCheck size={14} />
                  <span>Đã xác thực CCCD</span>
                </span>
              )}
              {data.ratingAverage && data.ratingAverage > 0 ? (
                <span className="mb-meta-pill">
                  <Star size={14} fill="currentColor" />
                  <span>
                    {data.ratingAverage.toFixed(1)} ({data.ratingCount || 0} đánh giá)
                  </span>
                </span>
              ) : null}
            </div>

            {/* Verified Skill Certificates — click any skill to view its Official Certificate */}
            {(data.verifiedSkillDetails?.length || 0) > 0 && (
              <div className="mb-hero-verified-skills" aria-label="Kỹ năng đã xác thực chứng chỉ">
                {data.verifiedSkillDetails!.map((sk, skIdx) => (
                  <Link
                    key={`${sk.skillName}-${skIdx}`}
                    to={`/mentors/${data.mentorId}/verified-skills/${encodeURIComponent(sk.skillName)}`}
                    className="mb-hero-skill-cert-pill"
                    title="Nhấn để xem chứng chỉ xác thực kỹ năng"
                  >
                    <ShieldCheck size={14} />
                    <span>{sk.skillName}</span>
                    <ExternalLink size={11} style={{ opacity: 0.7 }} />
                  </Link>
                ))}
              </div>
            )}

            {config.showBookingCta && (
              <div className="mb-hero-ctas">
                <button
                  type="button"
                  className="mb-cta-primary"
                  onClick={(e) => {
                    if (isPreviewMode) return;
                    e.stopPropagation();
                    onBookSession?.("GENERAL");
                  }}
                >
                  <Calendar size={16} />
                  <span>{config.primaryCtaLabel || "Đặt lịch cố vấn 1:1"}</span>
                  {data.hourlyRate && data.hourlyRate > 0 ? (
                    <span>• {formatVnd(data.hourlyRate)}/h</span>
                  ) : null}
                </button>

                {data.roadmapMentoringPrice && data.roadmapMentoringPrice > 0 ? (
                  <button
                    type="button"
                    className="mb-cta-secondary"
                    onClick={(e) => {
                      if (isPreviewMode) return;
                      e.stopPropagation();
                      onBookSession?.("ROADMAP_MENTORING");
                    }}
                  >
                    <Target size={15} />
                    <span>Đồng hành lộ trình • {formatVnd(data.roadmapMentoringPrice)}</span>
                  </button>
                ) : null}
              </div>
            )}

            <div className="mb-hero-socials">
              {socials.website && (
                <a href={getSafeHref(socials.website)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <Globe size={13} />
                  <span>Website</span>
                </a>
              )}
              {socials.linkedin && (
                <a href={getSafeHref(socials.linkedin)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <Linkedin size={13} />
                  <span>LinkedIn</span>
                </a>
              )}
              {socials.github && (
                <a href={getSafeHref(socials.github)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <Github size={13} />
                  <span>GitHub</span>
                </a>
              )}
              {socials.youtube && (
                <a href={getSafeHref(socials.youtube)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <Youtube size={13} />
                  <span>YouTube</span>
                </a>
              )}
              {socials.facebook && (
                <a href={getSafeHref(socials.facebook)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <ExternalLink size={13} />
                  <span>Facebook</span>
                </a>
              )}
              {socials.tiktok && (
                <a href={getSafeHref(socials.tiktok)} target="_blank" rel="noopener noreferrer" className="mb-social-chip">
                  <Film size={13} />
                  <span>TikTok</span>
                </a>
              )}
            </div>
          </div>

          <div className="mb-hero-stage">
            <div className="mb-stage-grid" aria-hidden="true" />
            <div className="mb-stage-glow-ring" aria-hidden="true" />

            {cutoutSrc ? (
              <img
                src={cutoutSrc}
                alt={`${data.fullName} – Ảnh thương hiệu Mentor`}
                className="mb-stage-cutout-img"
              />
            ) : avatarFallback ? (
              <div className="mb-stage-avatar-fallback">
                <img src={avatarFallback} alt={data.fullName} />
              </div>
            ) : (
              <div className="mb-stage-monogram">{getInitials(data.fullName)}</div>
            )}

            <div className="mb-stage-hud-pill">
              <span className="mb-hud-live-indicator">
                <span className="mb-hud-dot" aria-hidden="true" />
                <span>{config.floatingHudLabel || "Đang mở lịch cố vấn 1:1"}</span>
              </span>
              {typeof data.portfolioViews === "number" && (
                <span>{data.portfolioViews.toLocaleString("vi-VN")} lượt xem</span>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  };

  const renderMetricsSection = () => {
    const items = (config.metrics || []).filter((m) => m.value || m.label);
    if (items.length === 0 && !isPreviewMode) return null;
    const colsClass =
      items.length === 2 ? "cols-2" : items.length === 3 ? "cols-3" : "";

    return (
      <section aria-label="Con số nổi bật">
        <div className={`mb-metrics-grid ${colsClass}`}>
          {items.slice(0, 4).map((metric) => (
            <div key={metric.id} className="mb-metric-card">
              <span className="mb-metric-value">{metric.value}</span>
              <span className="mb-metric-label">{metric.label}</span>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderStorySection = (titleOverride?: string) => {
    const paragraphs = (config.storyParagraphs || []).filter((p) => p.trim());
    const achievements = (config.achievements || []).filter((a) => a.title.trim());

    if (
      paragraphs.length === 0 &&
      !config.mentoringPhilosophy &&
      achievements.length === 0 &&
      !isPreviewMode
    ) {
      return null;
    }

    const portraitUrl = config.studioPortraitUrl || data.avatarUrl;

    return (
      <section className="mb-panel" aria-labelledby="mb-story-heading">
        <div className={`mb-story-grid ${portraitUrl ? "has-portrait" : ""}`}>
          {portraitUrl && (
            <figure className="mb-story-portrait-card">
              <img src={portraitUrl} alt={data.fullName} loading="lazy" />
              {config.storyImageCaption && (
                <figcaption>{config.storyImageCaption}</figcaption>
              )}
            </figure>
          )}

          <div>
            <div className="mb-section-head" style={{ marginBottom: "1rem" }}>
              <span className="mb-kicker">
                <Compass size={14} /> CÂU CHUYỆN &amp; DẤU ẤN
              </span>
              <h2 id="mb-story-heading" className="mb-section-title">
                {titleOverride || config.storyTitle || `Câu chuyện của ${data.fullName}`}
              </h2>
            </div>

            <div className="mb-story-paragraphs">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {config.mentoringPhilosophy && (
              <div className="mb-philosophy-quote">
                <span className="mb-philosophy-label">
                  <Quote size={12} style={{ marginRight: 5, verticalAlign: "middle" }} />
                  Triết lý đồng hành
                </span>
                <blockquote>“{config.mentoringPhilosophy}”</blockquote>
              </div>
            )}

            {achievements.length > 0 && (
              <div className="mb-story-achievements" aria-label="Thành tích nổi bật">
                {achievements.map((ach) => (
                  <span key={ach.id} className="mb-story-ach-chip">
                    <Award size={15} />
                    <span>{ach.title}</span>
                    {ach.year && <span className="mb-story-ach-year">({ach.year})</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };

  const renderVideoSection = (titleOverride?: string) => {
    const vid = config.featuredVideo;
    const videoUrl = vid?.url || data.videoIntroUrl || "";
    const resolved = resolveVideoEmbed(videoUrl);

    if ((!vid?.enabled || resolved.type === "none") && !isPreviewMode) {
      return null;
    }

    return (
      <section className="mb-panel" aria-labelledby="mb-video-heading">
        <div className={`mb-video-layout placement-${vid?.placement || "right"}`}>
          <div className="mb-video-frame-wrap">
            {resolved.type === "iframe" ? (
              <iframe
                src={resolved.src}
                title={vid?.title || `Clip giới thiệu ${data.fullName}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : resolved.type === "video" ? (
              <video src={resolved.src} poster={vid?.posterUrl} controls preload="metadata" />
            ) : (
              <div className="mb-video-empty-placeholder">
                <Video size={32} />
                <span>Nhấn “Chỉnh sửa” ở góc trên để dán link YouTube / TikTok hoặc tải clip MP4</span>
              </div>
            )}
          </div>

          <div className="mb-video-narrative">
            <span className="mb-kicker">
              <Video size={14} /> CLIP GIỚI THIỆU
            </span>
            <h3 id="mb-video-heading">
              {titleOverride || vid?.title || `Lắng nghe chia sẻ từ ${data.fullName}`}
            </h3>
            <p>
              {vid?.caption ||
                "Hiểu nhanh phong cách hướng dẫn và cách tôi đồng hành cùng học viên qua từng chặng mục tiêu."}
            </p>
          </div>
        </div>
      </section>
    );
  };

  const renderPressSection = (titleOverride?: string) => {
    const articles = config.pressArticles || [];
    if (articles.length === 0 && !isPreviewMode) return null;

    const header = (
      <div className="mb-section-head">
        <span className="mb-kicker">
          <Newspaper size={14} /> TRUYỀN THÔNG &amp; ẤN PHẨM
        </span>
        <h2 id="mb-press-heading" className="mb-section-title">
          {titleOverride || "Bài báo & góc nhìn chuyên môn"}
        </h2>
      </div>
    );

    return (
      <section className="mb-panel" aria-labelledby="mb-press-heading">
        {articles.length === 0 ? (
          <>
            {header}
            <div className="mb-empty-note" style={{ marginTop: "1rem" }}>
              Chưa có bài báo nào. Nhấn <strong>“Chỉnh sửa”</strong> ở góc phải để thêm bài báo về bạn chỉ trong 5 giây.
            </div>
          </>
        ) : config.pressLayout === "spotlight" && articles.length <= 2 ? (
          <>
            <div className="mb-section-head-row">{header}</div>
            <div className="mb-balanced-grid cols-1">
              {articles.map((article) => (
                <article key={article.id} className="mb-press-card is-spotlight">
                  <div className="mb-press-cover">
                    {article.coverImageUrl && (
                      <img src={article.coverImageUrl} alt={article.title} loading="lazy" />
                    )}
                    {article.badge && <span className="mb-press-badge">{article.badge}</span>}
                  </div>
                  <div className="mb-press-body">
                    <div className="mb-press-meta">
                      <span>{article.source || "Báo chí"}</span>
                      <span>{article.date}</span>
                    </div>
                    <h3 className="mb-press-title">{article.title}</h3>
                    {article.excerpt && (
                      <p className="mb-press-excerpt mb-clamp-2">{article.excerpt}</p>
                    )}
                    {article.url && (
                      <a href={getSafeHref(article.url)} target="_blank" rel="noopener noreferrer" className="mb-press-link">
                        <span>Đọc bài viết</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <CompactRowShowcase count={articles.length} headerLeft={header}>
            {articles.map((article) => (
              <article key={article.id} className="mb-press-card">
                <div className="mb-press-cover">
                  {article.coverImageUrl && (
                    <img src={article.coverImageUrl} alt={article.title} loading="lazy" />
                  )}
                  {article.badge && <span className="mb-press-badge">{article.badge}</span>}
                </div>
                <div className="mb-press-body">
                  <div className="mb-press-meta">
                    <span>{article.source || "Báo chí"}</span>
                    <span>{article.date}</span>
                  </div>
                  <h3 className="mb-press-title mb-clamp-2">{article.title}</h3>
                  {article.excerpt && (
                    <p className="mb-press-excerpt mb-clamp-2">{article.excerpt}</p>
                  )}
                  {article.url && (
                    <a href={getSafeHref(article.url)} target="_blank" rel="noopener noreferrer" className="mb-press-link">
                      <span>Đọc bài viết</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </CompactRowShowcase>
        )}
      </section>
    );
  };

  const renderMentorshipOfferSection = (titleOverride?: string) => {
    if (!config.showBookingCta && courses.length === 0 && !isPreviewMode) return null;

    const hasJourneyOffer = Boolean(
      data.roadmapMentoringPrice && data.roadmapMentoringPrice > 0,
    );

    return (
      <section className="mb-panel" aria-labelledby="mb-offer-heading">
        <div className="mb-section-head-row">
          <div className="mb-section-head">
            <span className="mb-kicker">
              <Users size={14} /> CỐ VẤN &amp; KHÓA HỌC
            </span>
            <h2 id="mb-offer-heading" className="mb-section-title">
              {titleOverride || "Đồng hành trực tiếp cùng Mentor"}
            </h2>
          </div>
        </div>

        <div className={`mb-balanced-grid ${hasJourneyOffer ? "cols-2" : "cols-1"}`}>
          <div className="mb-offer-card">
            <span className="mb-kicker">
              <Calendar size={13} /> CỐ VẤN 1:1 TRỰC TIẾP
            </span>
            <div className="mb-offer-price">
              {formatVnd(data.hourlyRate)} <span>/ giờ</span>
            </div>
            <p className="mb-section-subtitle">
              Giải đáp trực tiếp bài toán nghề nghiệp, review sản phẩm và lên chiến lược phát triển cá nhân.
            </p>
            <div>
              <button
                type="button"
                className="mb-cta-primary"
                onClick={(e) => {
                  if (isPreviewMode) return;
                  e.stopPropagation();
                  onBookSession?.("GENERAL");
                }}
              >
                <Calendar size={15} />
                <span>Đặt lịch 1:1 ngay</span>
              </button>
            </div>
          </div>

          {hasJourneyOffer && (
            <div className="mb-offer-card">
              <span className="mb-kicker">
                <Target size={13} /> ĐỒNG HÀNH LỘ TRÌNH JOURNEY
              </span>
              <div className="mb-offer-price">
                {formatVnd(data.roadmapMentoringPrice)} <span>/ trọn chặng</span>
              </div>
              <p className="mb-section-subtitle">
                Đồng hành xuyên suốt lộ trình kỹ năng, chấm bài dự án và xác thực năng lực thực tế.
              </p>
              <div>
                <button
                  type="button"
                  className="mb-cta-secondary"
                  onClick={(e) => {
                    if (isPreviewMode) return;
                    e.stopPropagation();
                    onBookSession?.("ROADMAP_MENTORING");
                  }}
                >
                  <Target size={15} />
                  <span>Đăng ký đồng hành</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {config.showCoursesShowcase && courses.length > 0 && (
          <div style={{ marginTop: "1.5rem" }}>
            <CompactRowShowcase
              count={courses.length}
              headerLeft={
                <span className="mb-kicker">
                  <BookOpen size={13} /> KHÓA HỌC ĐANG GIẢNG DẠY ({courses.length})
                </span>
              }
            >
              {courses.map((course) => (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="mb-course-card"
                >
                  <div className="mb-course-thumb">
                    {course.thumbnailUrl && (
                      <img src={course.thumbnailUrl} alt={course.title} loading="lazy" />
                    )}
                  </div>
                  <div className="mb-course-info">
                    <h4 className="mb-clamp-2">{course.title}</h4>
                    <div className="mb-course-meta">
                      <span>{course.level || "Thực chiến"}</span>
                      <strong style={{ color: "var(--mentor-accent)" }}>
                        {course.price && course.price > 0
                          ? formatVnd(course.price)
                          : "Miễn phí"}
                      </strong>
                    </div>
                  </div>
                </Link>
              ))}
            </CompactRowShowcase>
          </div>
        )}
      </section>
    );
  };

  const renderProjectsSection = (titleOverride?: string) => {
    const projects = data.projects || [];
    if (projects.length === 0 && !isPreviewMode) return null;

    const header = (
      <div className="mb-section-head">
        <span className="mb-kicker">
          <FolderGit2 size={14} /> DỰ ÁN TIÊU BIỂU
        </span>
        <h2 id="mb-projects-heading" className="mb-section-title">
          {titleOverride || "Những sản phẩm thực tế nổi bật"}
        </h2>
      </div>
    );

    return (
      <section className="mb-panel" aria-labelledby="mb-projects-heading">
        {projects.length === 0 ? (
          <>
            {header}
            <div className="mb-empty-note" style={{ marginTop: "1rem" }}>
              Chưa có dự án nào. Nhấn <strong>“Chỉnh sửa”</strong> ở góc phải để thêm dự án tiêu biểu của bạn.
            </div>
          </>
        ) : (
          <CompactRowShowcase count={projects.length} headerLeft={header}>
            {projects.map((project) => (
              <article key={project.id} className="mb-project-card">
                {project.thumbnailUrl && (
                  <div className="mb-project-thumb">
                    <img src={project.thumbnailUrl} alt={project.title} loading="lazy" />
                  </div>
                )}
                <div className="mb-project-body">
                  <h3 className="mb-clamp-2">{project.title}</h3>
                  <p className="mb-clamp-2">{project.description}</p>
                  {project.tools && project.tools.length > 0 && (
                    <div className="mb-chip-row">
                      {project.tools.slice(0, 4).map((tool, toolIdx) => (
                        <span key={`${tool}-${toolIdx}`} className="mb-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mb-hero-socials" style={{ marginTop: "0.25rem" }}>
                    {project.projectUrl && (
                      <a href={getSafeHref(project.projectUrl)} target="_blank" rel="noopener noreferrer" className="mb-press-link">
                        <span>Xem sản phẩm</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={getSafeHref(project.githubUrl)} target="_blank" rel="noopener noreferrer" className="mb-press-link">
                        <Github size={12} />
                        <span>Mã nguồn</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </CompactRowShowcase>
        )}
      </section>
    );
  };

  const renderReviewsSection = (titleOverride?: string) => {
    if (!config.showReviews) return null;
    if (reviews.length === 0 && !isPreviewMode) return null;

    const header = (
      <div className="mb-section-head">
        <span className="mb-kicker">
          <Star size={14} /> CẢM NHẬN HỌC VIÊN
        </span>
        <h2 id="mb-reviews-heading" className="mb-section-title">
          {titleOverride || "Học viên nói gì sau khi đồng hành"}
        </h2>
      </div>
    );

    return (
      <section className="mb-panel" aria-labelledby="mb-reviews-heading">
        {reviews.length === 0 ? (
          <>
            {header}
            <div className="mb-empty-note" style={{ marginTop: "1rem" }}>
              Đánh giá từ học viên sau các buổi cố vấn sẽ tự động hiển thị gọn gàng tại đây.
            </div>
          </>
        ) : (
          <CompactRowShowcase count={reviews.length} headerLeft={header}>
            {reviews.map((rev) => {
              const parsed = parseReviewComment(rev.comment);
              return (
                <article key={rev.id} className="mb-review-card">
                  <div className="mb-review-head">
                    <div className="mb-review-author">
                      {rev.learnerAvatar ? (
                        <img
                          src={rev.learnerAvatar}
                          alt={rev.learnerName || "Học viên"}
                          className="mb-review-avatar"
                        />
                      ) : (
                        <div className="mb-review-avatar">
                          {getInitials(rev.learnerName || "HV")}
                        </div>
                      )}
                      <div>
                        <strong className="mb-review-name">
                          {rev.isAnonymous
                            ? "Học viên ẩn danh"
                            : rev.learnerName || "Học viên SkillVerse"}
                        </strong>
                        <span className="mb-review-date">
                          {rev.createdAt
                            ? new Date(rev.createdAt).toLocaleDateString("vi-VN")
                            : "Đã xác thực"}
                        </span>
                      </div>
                    </div>
                    <div
                      className="mb-review-stars"
                      aria-label={`${rev.rating} trên 5 sao`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          fill={s <= rev.rating ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                  </div>

                  {parsed.tags.length > 0 && (
                    <div
                      className="mb-review-tags"
                      aria-label="Điểm nổi bật được đánh giá"
                    >
                      {parsed.tags.map((tagKey, idx) => {
                        const meta = REVIEW_TAG_META[tagKey];
                        const TagIcon = meta?.icon || Sparkles;
                        return (
                          <span
                            key={`${rev.id}-${tagKey}-${idx}`}
                            className="mb-review-tag"
                          >
                            <TagIcon size={11} />
                            <span>
                              {meta ? meta.label : formatFallbackReviewTag(tagKey)}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {parsed.message && (
                    <p
                      className="mb-review-comment"
                      title={parsed.message}
                    >
                      “{parsed.message}”
                    </p>
                  )}
                </article>
              );
            })}
          </CompactRowShowcase>
        )}
      </section>
    );
  };

  const renderBySectionId = (sectionId: BrandSectionId, titleOverride?: string) => {
    switch (sectionId) {
      case "hero":
        return renderHeroSection();
      case "metrics":
        return renderMetricsSection();
      case "story":
        return renderStorySection(titleOverride);
      case "video":
        return renderVideoSection(titleOverride);
      case "press":
        return renderPressSection(titleOverride);
      case "mentorship-offer":
        return renderMentorshipOfferSection(titleOverride);
      case "projects":
        return renderProjectsSection(titleOverride);
      case "reviews":
        return renderReviewsSection(titleOverride);
      default:
        return null;
    }
  };

  return (
    <div
      className={`mb-page mb-page--${config.backdropStyle || "cosmic-starfield"} mb-style-${config.profileStyle || "tech-executive"} ${isPreviewMode ? "is-preview" : ""}`}
      style={
        {
          "--mentor-accent": config.accentColor || "#00e5ff",
        } as React.CSSProperties
      }
    >
      <div className="mb-container">
        {!isPreviewMode && (
          <nav className="mb-top-nav" aria-label="Điều hướng trang thương hiệu Mentor">
            <Link to="/mentorship" className="mb-back-btn">
              <ArrowLeft size={16} />
              <span>Quay lại danh sách Mentor</span>
            </Link>

            <div className="mb-top-nav-right">
              <span className="mb-verified-pill">
                <ShieldCheck size={14} />
                <span>SKILLVERSE MENTOR BRAND</span>
              </span>

              {isOwner && (
                <button
                  type="button"
                  className="mb-owner-edit-btn"
                  onClick={onOpenStudio}
                >
                  <Palette size={15} />
                  <span>Chỉnh sửa trang của tôi</span>
                </button>
              )}
            </div>
          </nav>
        )}

        {visibleBlocks.map((block, visibleIdx) =>
          renderSectionWrapper(
            block.id,
            visibleIdx,
            renderBySectionId(block.id, block.titleOverride),
          ),
        )}
      </div>
    </div>
  );
};

export default MentorBrandRenderer;
