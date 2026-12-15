import React, { useRef, useState, useEffect } from "react";
import { Award, Camera, Crown, Flame, Gem, ScrollText, Shield, Sparkles } from "lucide-react";
import { UserProfileResponse } from "../../../data/userDTOs";
import { UserSubscriptionResponse } from "../../../data/premiumDTOs";
import { UserProgression } from "../../../services/gamificationService";
import silverFrame from "../../../assets/premium/silver_avatar.png";
import goldenFrame from "../../../assets/premium/golden_avatar.png";
import diamondFrame from "../../../assets/premium/diamond_avatar.png";
import meowlDefault from "../../../assets/meowl-skin/meowl_default.png";
import LevelTag from "../../gamification/LevelTag";
import "./pilot-styles.css";
import "./ProfileTierThemes.css";
import "../../../styles/UserProgressionHud.css";

export type ProfileTierTheme = "standard" | "silver" | "gold" | "diamond";

interface PilotHeaderProps {
  user: UserProfileResponse | null;
  subscription?: UserSubscriptionResponse | null;
  tierTheme?: ProfileTierTheme;
  progression?: UserProgression | null;
  onEdit?: () => void;
  onOpenMissions?: () => void;
  onAvatarUpload?: (file: File) => void | Promise<void>;
}

const TIER_EMBLEM_META: Record<
  ProfileTierTheme,
  { label: string; frame: string | null }
> = {
  standard: { label: "Cơ bản", frame: null },
  silver: { label: "Hạng Bạc", frame: silverFrame },
  gold: { label: "Hạng Vàng", frame: goldenFrame },
  diamond: { label: "Hạng Kim Cương", frame: diamondFrame },
};

const PilotHeader: React.FC<PilotHeaderProps> = ({
  user,
  subscription,
  tierTheme,
  progression,
  onEdit,
  onOpenMissions,
  onAvatarUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarSrc, setAvatarSrc] = useState<string>(
    user?.avatarMediaUrl || meowlDefault,
  );

  useEffect(() => {
    setAvatarSrc(user?.avatarMediaUrl || meowlDefault);
  }, [user?.avatarMediaUrl]);

  if (!user) return null;

  const equippedFrame = progression?.cosmetics?.equippedFrameCode || null;
  const equippedBanner = progression?.cosmetics?.equippedBannerEffectCode || null;
  const equippedName = progression?.cosmetics?.equippedNameEffectCode || null;
  const equippedAura = progression?.cosmetics?.equippedAuraCode || null;

  const resolvedTier: ProfileTierTheme = (() => {
    if (tierTheme) return tierTheme;
    if (!subscription || !subscription.isActive || !subscription.plan) return "standard";
    switch (subscription.plan.planType) {
      case "STUDENT_PACK":
        return "silver";
      case "PREMIUM_BASIC":
        return "gold";
      case "PREMIUM_PLUS":
        return "diamond";
      default:
        return "standard";
    }
  })();

  const tierMeta = TIER_EMBLEM_META[resolvedTier];
  const premiumFrameUrl = !equippedFrame ? tierMeta.frame : null;

  const renderTierIcon = () => {
    if (resolvedTier === "diamond") return <Gem size={12} />;
    if (resolvedTier === "gold") return <Crown size={12} />;
    if (resolvedTier === "silver") return <Award size={12} />;
    return <Shield size={12} />;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && onAvatarUpload) {
      onAvatarUpload(selectedFile);
    }
    e.target.value = "";
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={`pilot-header ${
        equippedBanner ? `sv-fx-banner-${equippedBanner}` : ""
      }`.trim()}
    >
      <div className="pilot-avatar-container">
        {equippedAura && (
          <div
            className={`sv-fx-aura-layer sv-fx-aura-${equippedAura}`}
            aria-hidden="true"
          />
        )}

        <img
          src={avatarSrc}
          alt={user.fullName || "Ảnh đại diện học viên"}
          className="pilot-avatar"
          onError={() => {
            if (avatarSrc !== meowlDefault) {
              setAvatarSrc(meowlDefault);
            }
          }}
        />

        {equippedFrame ? (
          <div
            className={`sv-fx-frame-ring sv-fx-frame-${equippedFrame}`}
            aria-hidden="true"
          />
        ) : (
          premiumFrameUrl && (
            <img
              src={premiumFrameUrl}
              alt="Khung thành viên Premium"
              className="pilot-avatar-frame-overlay"
            />
          )
        )}

        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="pilot-avatar-upload-btn"
          onClick={handleUploadClick}
          title="Đổi ảnh đại diện"
          aria-label="Đổi ảnh đại diện"
        >
          <Camera size={18} />
        </button>
      </div>

      <div className="pilot-info">
        <div className="pilot-name-row">
          <h1
            className={`pilot-name ${
              equippedName ? `sv-fx-name-${equippedName}` : ""
            }`.trim()}
          >
            {user.fullName || "Học viên SkillVerse"}
          </h1>
          <span className={`sv-tier-emblem sv-tier-emblem--${resolvedTier}`}>
            {renderTierIcon()}
            <span>{tierMeta.label}</span>
          </span>
          {progression && (
            <LevelTag
              level={progression.currentLevel}
              tier={progression.rankTier}
              size="md"
            />
          )}
        </div>

        {progression ? (
          <div className="pilot-progression-box">
            <div className="pilot-progression-meta">
              <span className="pilot-rank-label">
                <Sparkles size={13} />
                {progression.rankTitle}
              </span>
              <span className="pilot-xp-readout">
                {progression.currentLevelXp.toLocaleString()} /{" "}
                {progression.xpForNextLevel.toLocaleString()} XP
              </span>
            </div>
            <div className="sv-q-xp-bar">
              <div
                className="sv-q-xp-bar__fill"
                style={{ width: `${Math.min(100, progression.progressPercent)}%` }}
              />
            </div>
            <div className="pilot-stats-bar">
              <div className="pilot-stat">
                <span className="pilot-stat-label">Tổng XP</span>
                <span className="pilot-stat-value">
                  {progression.totalXp.toLocaleString()}
                </span>
              </div>
              <div className="pilot-stat">
                <span className="pilot-stat-label">Chuỗi học</span>
                <span className="pilot-stat-value" style={{ color: "#fbbf24", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Flame size={14} />
                  {progression.streakDays} ngày
                </span>
              </div>
              <div className="pilot-stat">
                <span className="pilot-stat-label">Nhiệm vụ ngày</span>
                <span className="pilot-stat-value" style={{ color: "#22d3ee" }}>
                  {progression.dailyCompletedCount}/{progression.dailyTotalCount}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="pilot-stats-bar">
            <div className="pilot-stat">
              <span className="pilot-stat-label">Trạng thái</span>
              <span
                className="pilot-stat-value"
                style={{ color: user.isActive === false ? "#f59e0b" : "#22c55e" }}
              >
                {user.isActive === false ? "CHƯA KÍCH HOẠT" : "ĐANG HOẠT ĐỘNG"}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pilot-header-actions">
        {onOpenMissions && progression && (
          <button
            type="button"
            className={`sv-q-btn ${
              progression.claimableMissionsCount > 0
                ? "sv-q-btn--claim"
                : "sv-q-btn--go"
            }`}
            onClick={onOpenMissions}
          >
            <ScrollText size={15} />
            <span>
              {progression.claimableMissionsCount > 0
                ? `Nhận thưởng (${progression.claimableMissionsCount})`
                : "Nhiệm vụ ngày"}
            </span>
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            className="pilot-btn pilot-btn-secondary"
            onClick={onEdit}
          >
            Chỉnh sửa hồ sơ
          </button>
        )}
      </div>
    </div>
  );
};

export default PilotHeader;
