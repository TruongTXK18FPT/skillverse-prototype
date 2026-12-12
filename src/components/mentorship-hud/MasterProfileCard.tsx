import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpenText,
  Briefcase,
  Calendar,
  ChevronRight,
  Heart,
  ShieldCheck,
  Star,
  Target,
} from "lucide-react";
import { formatSkillDisplayName } from "../../utils/mentorSkillTaxonomy";
import "./mentorship-modern.css";

interface MasterProfileCardProps {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviews: number;
  hourlyRate: number;
  roadmapMentoringPrice?: number;
  expertise: string[];
  languages: string[];
  availability: string;
  experience: string;
  bio: string;
  avatar: string;
  cutoutImageUrl?: string;
  studioPortraitUrl?: string;
  coverBannerUrl?: string;
  brandAccentColor?: string;
  brandHeadline?: string;
  badges: string[];
  isFavorite: boolean;
  preChatEnabled?: boolean;
  verifiedSkills?: string[];
  slug?: string;
  onEstablishLink: () => void;
  onBookRoadmap?: () => void;
  onToggleFavorite?: () => void;
  onViewProfile?: () => void;
}

function getShortName(fullName: string): string {
  const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Mentor";
  return parts[parts.length - 1];
}

function getInitials(fullName: string): string {
  const parts = (fullName || "M").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

function sanitizeAccentColor(color?: string): string {
  if (!color) return "#38bdf8";
  const trimmed = color.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)
    ? trimmed
    : "#38bdf8";
}

const MasterProfileCard: React.FC<MasterProfileCardProps> = ({
  id,
  name,
  title,
  rating,
  reviews,
  hourlyRate,
  roadmapMentoringPrice,
  expertise,
  experience,
  bio,
  avatar,
  cutoutImageUrl,
  studioPortraitUrl,
  coverBannerUrl,
  brandAccentColor,
  brandHeadline,
  isFavorite,
  preChatEnabled = true,
  verifiedSkills = [],
  slug,
  onEstablishLink,
  onBookRoadmap,
  onToggleFavorite,
}) => {
  const navigate = useNavigate();
  const [cutoutFailed, setCutoutFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const ratingNum = Number(rating) || 0;
  const accentColor = sanitizeAccentColor(brandAccentColor);
  const profilePath = slug ? `/mentors/${slug}` : `/mentors/${id}`;
  const shortName = getShortName(name);

  // Determine the exact visual media the mentor chose:
  // 1) Background-removed cutout photo (Brand Studio) -> editorial cutout stage
  // 2) Studio portrait (Brand Studio) -> framed studio portrait
  // 3) Mentor chosen avatar -> clean portrait showcase
  const hasCutout = Boolean(cutoutImageUrl && !cutoutFailed);
  const primaryPortraitSrc = useMemo(() => {
    if (studioPortraitUrl && !portraitFailed) return studioPortraitUrl;
    if (avatar && !portraitFailed) return avatar;
    return "";
  }, [studioPortraitUrl, avatar, portraitFailed]);

  const handleVerifiedSkillClick = (
    skillName: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    navigate(`/mentors/${id}/verified-skills/${encodeURIComponent(skillName)}`);
  };

  const visibleVerified = verifiedSkills.slice(0, 3);
  const hiddenVerifiedCount = Math.max(
    0,
    verifiedSkills.length - visibleVerified.length,
  );
  const fallbackSkills = expertise
    .filter(
      (sk) =>
        !visibleVerified.some(
          (v) => v.trim().toLowerCase() === sk.trim().toLowerCase(),
        ),
    )
    .slice(0, Math.max(0, 4 - visibleVerified.length));

  const cardBioText = (brandHeadline && brandHeadline.trim().length > 10)
    ? brandHeadline.trim()
    : bio;

  return (
    <article
      className={`ms-card ${hasCutout ? "ms-card--has-cutout" : ""}`}
      style={{ "--card-accent": accentColor } as React.CSSProperties}
      itemScope
      itemType="https://schema.org/Person"
    >
      {/* Editorial Portrait / Cutout Stage */}
      <div className="ms-card-stage">
        {coverBannerUrl && (
          <div
            className="ms-stage-cover"
            style={{ backgroundImage: `url(${coverBannerUrl})` }}
            aria-hidden="true"
          />
        )}
        <div className="ms-stage-backdrop" aria-hidden="true" />
        <div className="ms-stage-glow" aria-hidden="true" />

        {/* Top Floating Controls on Stage */}
        <div className="ms-stage-topbar">
          {verifiedSkills.length > 0 ? (
            <span
              className="ms-stage-badge ms-stage-badge--verified"
              title={`${verifiedSkills.length} kỹ năng đã được xác thực`}
            >
              <ShieldCheck size={13} aria-hidden="true" />
              <span>Đã xác thực</span>
            </span>
          ) : preChatEnabled ? (
            <span className="ms-stage-badge ms-stage-badge--open">
              <span className="ms-live-dot" aria-hidden="true" />
              <span>Đang mở lịch</span>
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            className={`ms-fav-btn ${isFavorite ? "is-active" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.();
            }}
            aria-label={
              isFavorite
                ? `Bỏ lưu mentor ${name} khỏi yêu thích`
                : `Lưu mentor ${name} vào yêu thích`
            }
            title={isFavorite ? "Bỏ yêu thích" : "Lưu vào yêu thích"}
          >
            <Heart size={15} fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Mentor Visual — Cutout or Studio Portrait / Chosen Avatar */}
        <Link
          to={profilePath}
          className="ms-stage-media-link"
          aria-label={`Khám phá hồ sơ và câu chuyện của Mentor ${name}`}
          tabIndex={-1}
        >
          {hasCutout ? (
            <img
              src={cutoutImageUrl}
              alt={`${name} – ${title}`}
              className="ms-stage-cutout"
              loading="lazy"
              itemProp="image"
              onError={() => setCutoutFailed(true)}
            />
          ) : primaryPortraitSrc ? (
            <div className="ms-stage-portrait-frame">
              <img
                src={primaryPortraitSrc}
                alt={`${name} – ${title}`}
                className="ms-stage-portrait"
                loading="lazy"
                itemProp="image"
                onError={() => setPortraitFailed(true)}
              />
            </div>
          ) : (
            <div className="ms-stage-monogram" aria-hidden="true">
              {getInitials(name)}
            </div>
          )}
        </Link>

        {/* Bottom Scrim + Charming Small Story Pill */}
        <div className="ms-stage-fade" aria-hidden="true" />

        <Link
          to={profilePath}
          className="ms-story-pill"
          title={`Đọc hành trình và câu chuyện của ${name}`}
        >
          <BookOpenText size={13} aria-hidden="true" />
          <span>Nghe câu chuyện của {shortName}</span>
          <ChevronRight size={13} className="ms-story-arrow" aria-hidden="true" />
        </Link>
      </div>

      {/* Card Body */}
      <div className="ms-card-body">
        <div className="ms-identity-block">
          <h2 className="ms-name" itemProp="name">
            <Link to={profilePath} className="ms-name-link" itemProp="url">
              {name}
            </Link>
          </h2>
          <p className="ms-role" itemProp="jobTitle">
            {title}
          </p>

          <div className="ms-meta-row">
            <span className="ms-rating-pill">
              <Star size={13} fill="currentColor" aria-hidden="true" />
              <strong>{ratingNum > 0 ? ratingNum.toFixed(1) : "Mới"}</strong>
              {reviews > 0 && <span className="ms-review-cnt">({reviews})</span>}
            </span>
            <span className="ms-meta-sep" aria-hidden="true">
              ·
            </span>
            <span className="ms-exp-pill">
              <Briefcase size={12} aria-hidden="true" />
              <span>{experience}</span>
            </span>
          </div>
        </div>

        {/* Concise Bio / Headline */}
        <p className="ms-bio" itemProp="description">
          {cardBioText}
        </p>

        {/* Skills — Verified Skills First (clickable to Certificate) */}
        <div className="ms-skills-wrap" aria-label="Kỹ năng chuyên môn">
          {visibleVerified.map((skill, idx) => (
            <button
              key={`v-${skill}-${idx}`}
              type="button"
              className="ms-skill-chip ms-skill-chip--verified"
              onClick={(e) => handleVerifiedSkillClick(skill, e)}
              title="Kỹ năng đã xác thực — Nhấn để xem chứng chỉ"
            >
              <ShieldCheck size={12} aria-hidden="true" />
              <span>{formatSkillDisplayName(skill)}</span>
            </button>
          ))}

          {fallbackSkills.map((skill, idx) => (
            <span
              key={`e-${skill}-${idx}`}
              className="ms-skill-chip"
              itemProp="knowsAbout"
            >
              {formatSkillDisplayName(skill)}
            </span>
          ))}

          {hiddenVerifiedCount > 0 && (
            <Link
              to={profilePath}
              className="ms-skill-chip ms-skill-chip--more"
              title={`Xem thêm ${hiddenVerifiedCount} kỹ năng đã xác thực`}
            >
              +{hiddenVerifiedCount}
            </Link>
          )}
        </div>

        {/* Clean Pricing Summary */}
        <div className="ms-pricing-box">
          <div className="ms-price-line">
            <span className="ms-price-label">Cố vấn 1:1 / giờ</span>
            <span className="ms-price-val">
              {hourlyRate.toLocaleString("vi-VN")} đ
            </span>
          </div>
          {roadmapMentoringPrice ? (
            <div className="ms-price-line">
              <span className="ms-price-label">Đồng hành lộ trình</span>
              <span className="ms-price-val ms-price-val--accent">
                {roadmapMentoringPrice.toLocaleString("vi-VN")} đ
              </span>
            </div>
          ) : null}
        </div>

        {/* Focused Action Buttons */}
        <div className="ms-action-row">
          <button
            type="button"
            className="ms-btn-primary"
            onClick={onEstablishLink}
          >
            <Calendar size={15} aria-hidden="true" />
            <span>Đặt lịch 1:1</span>
          </button>

          {roadmapMentoringPrice && onBookRoadmap ? (
            <button
              type="button"
              className="ms-btn-secondary"
              onClick={onBookRoadmap}
            >
              <Target size={15} aria-hidden="true" />
              <span>Đồng hành</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default MasterProfileCard;
