import React, { useState, useEffect, useCallback, useRef } from "react";
import ReactDOM from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Award,
  Crown,
  FileText,
  Gem,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import Cropper, { Area } from "react-easy-crop";
import { useAuth } from "../../context/AuthContext";
import { useMeowlSkin, MeowlSkinType } from "../../context/MeowlSkinContext";
import { useUserProgression } from "../../context/UserProgressionContext";
import userService from "../../services/userService";
import { validateImage } from "../../services/fileUploadService";
import { UserProfileResponse } from "../../data/userDTOs";
import { premiumService } from "../../services/premiumService";
import { UserSubscriptionResponse } from "../../data/premiumDTOs";
import getCroppedImg from "../../utils/cropImage";
import StudentReviews from "../../components/student/StudentReviews";
import PilotHeader, { ProfileTierTheme } from "../../components/profile-hud/user/PilotHeader";
import PilotIdentityForm from "../../components/profile-hud/user/PilotIdentityForm";
import CompanionPod from "../../components/profile-hud/user/CompanionPod";
import PilotSkinSelector from "../../components/profile-hud/user/PilotSkinSelector";
import ProfileCosmeticsWardrobe from "../../components/profile-hud/user/ProfileCosmeticsWardrobe";
import QuestBoardPanel from "../../components/gamification/QuestBoardPanel";
import GoogleUserOnboardingBanner from "../../components/auth/GoogleUserOnboardingBanner";
import MeowlGuide from "../../components/meowl/MeowlGuide";
import MeowlKuruLoader from "../../components/kuru-loader/MeowlKuruLoader";
import "../../components/profile-hud/user/pilot-styles.css";
import "../../components/profile-hud/user/ProfileTierThemes.css";
import "../../styles/ProfileSecuritySection.css";
import "../../styles/UserProgressionHud.css";

type ProfileTabKey = "overview" | "missions" | "cosmetics" | "account";

const VALID_TABS: ProfileTabKey[] = ["overview", "missions", "cosmetics", "account"];

const TIER_SHOWCASE_ITEMS: Array<{
  key: ProfileTierTheme;
  name: string;
  planLabel: string;
  tagline: string;
  orbColor: string;
}> = [
  {
    key: "standard",
    name: "Cơ bản",
    planLabel: "Mặc định",
    tagline: "Cyan công nghệ",
    orbColor: "#22d3ee",
  },
  {
    key: "silver",
    name: "Hạng Bạc",
    planLabel: "Student Pack",
    tagline: "Thép bạch kim",
    orbColor: "#e2e8f0",
  },
  {
    key: "gold",
    name: "Hạng Vàng",
    planLabel: "Premium Basic",
    tagline: "Ánh kim hoàng gia",
    orbColor: "#fbbf24",
  },
  {
    key: "diamond",
    name: "Hạng Kim Cương",
    planLabel: "Premium Plus",
    tagline: "Pha lê đa sắc",
    orbColor: "#67e8f9",
  },
];

const resolveProfileTier = (
  subscription?: UserSubscriptionResponse | null,
): ProfileTierTheme => {
  if (!subscription || !subscription.isActive || !subscription.plan?.planType) {
    return "standard";
  }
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
};

const ProfilePageCosmic: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading, updateUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    currentSkin,
    setSkin,
    skins,
    togglePet,
    isPetActive,
    isPremium,
  } = useMeowlSkin();

  const {
    progression,
    refreshProgression,
    realTierTheme,
    activeTierTheme,
    isTierUnlocked,
    selectTierTheme,
  } = useUserProgression();

  const initialTabParam = searchParams.get("tab") as ProfileTabKey | null;
  const [activeTab, setActiveTab] = useState<ProfileTabKey>(
    initialTabParam && VALID_TABS.includes(initialTabParam)
      ? initialTabParam
      : "overview",
  );

  useEffect(() => {
    const param = searchParams.get("tab") as ProfileTabKey | null;
    if (param && VALID_TABS.includes(param) && param !== activeTab) {
      setActiveTab(param);
    }
  }, [searchParams, activeTab]);

  const handleSelectTab = (tab: ProfileTabKey) => {
    setActiveTab(tab);
    setSearchParams(tab === "overview" ? {} : { tab }, { replace: true });
    if (tab === "missions" || tab === "cosmetics") {
      refreshProgression(true);
    }
  };

  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [subscription, setSubscription] =
    useState<UserSubscriptionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [avatarEditorOpen, setAvatarEditorOpen] = useState(false);
  const [avatarTempUrl, setAvatarTempUrl] = useState<string | null>(null);
  const [avatarCrop, setAvatarCrop] = useState({ x: 0, y: 0 });
  const [avatarZoom, setAvatarZoom] = useState(1);
  const [avatarCroppedAreaPixels, setAvatarCroppedAreaPixels] =
    useState<Area | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const [editData, setEditData] = useState({
    fullName: "",
    phone: "",
    address: "",
    bio: "",
  });

  const successTimerRef = useRef<number | null>(null);

  const showTransientSuccess = useCallback((message: string) => {
    setSuccess(message);
    if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = window.setTimeout(() => setSuccess(""), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [profileData, subData] = await Promise.all([
        userService.getMyProfile(),
        premiumService.getCurrentSubscription().catch(() => null),
      ]);
      setProfile(profileData);
      setSubscription(subData);
      setEditData({
        fullName: profileData.fullName || "",
        phone: profileData.phone || "",
        address: profileData.address || "",
        bio: profileData.bio || "",
      });
    } catch (err) {
      console.error("Error loading profile:", err);
      setError("Không thể tải thông tin hồ sơ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  const userId = user?.id;

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (userId) {
      loadProfile();
    }
  }, [authLoading, isAuthenticated, userId, navigate, loadProfile]);

  const handleOpenEdit = () => {
    if (profile) {
      setEditData({
        fullName: profile.fullName || "",
        phone: profile.phone || "",
        address: profile.address || "",
        bio: profile.bio || "",
      });
    }
    setActiveTab("overview");
    setSearchParams({}, { replace: true });
    setEditing(true);
  };

  const handleCancelEdit = () => {
    if (profile) {
      setEditData({
        fullName: profile.fullName || "",
        phone: profile.phone || "",
        address: profile.address || "",
        bio: profile.bio || "",
      });
    }
    setEditing(false);
  };

  const handleSave = async () => {
    if (!user?.id) return;
    try {
      setSaving(true);
      setError("");
      const payload = {
        fullName: editData.fullName.trim(),
        phone: editData.phone.trim(),
        address: editData.address.trim(),
        bio: editData.bio.trim(),
      };
      const updatedProfile = await userService.updateUserProfile(user.id, payload);
      setProfile(updatedProfile);
      setEditData({
        fullName: updatedProfile.fullName || "",
        phone: updatedProfile.phone || "",
        address: updatedProfile.address || "",
        bio: updatedProfile.bio || "",
      });
      if (updatedProfile.fullName) {
        updateUser({ fullName: updatedProfile.fullName });
      }
      setEditing(false);
      showTransientSuccess("Cập nhật hồ sơ thành công.");
    } catch (err) {
      console.error("Error updating profile:", err);
      setError((err as Error).message || "Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    const validation = validateImage(file);
    if (!validation.valid) {
      setError(validation.error || "Ảnh tải lên không hợp lệ.");
      return;
    }

    if (avatarTempUrl) {
      URL.revokeObjectURL(avatarTempUrl);
    }

    setError("");
    setAvatarTempUrl(URL.createObjectURL(file));
    setAvatarCrop({ x: 0, y: 0 });
    setAvatarZoom(1);
    setAvatarCroppedAreaPixels(null);
    setAvatarEditorOpen(true);
  };

  const resetAvatarEditor = useCallback(() => {
    setAvatarEditorOpen(false);
    setAvatarCrop({ x: 0, y: 0 });
    setAvatarZoom(1);
    setAvatarCroppedAreaPixels(null);

    if (avatarTempUrl) {
      URL.revokeObjectURL(avatarTempUrl);
    }
    setAvatarTempUrl(null);
  }, [avatarTempUrl]);

  useEffect(() => {
    if (!avatarEditorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !avatarUploading) {
        resetAvatarEditor();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [avatarEditorOpen, avatarUploading, resetAvatarEditor]);

  const handleAvatarCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setAvatarCroppedAreaPixels(croppedAreaPixels);
    },
    [],
  );

  const handleAvatarCropCancel = () => {
    if (avatarUploading) return;
    resetAvatarEditor();
  };

  const handleAvatarCropConfirm = async () => {
    if (!user?.id || !avatarTempUrl || !avatarCroppedAreaPixels) {
      setError("Không thể xử lý ảnh đại diện. Vui lòng thử lại.");
      return;
    }

    try {
      setAvatarUploading(true);
      setError("");
      const croppedAvatar = await getCroppedImg(
        avatarTempUrl,
        avatarCroppedAreaPixels,
      );

      if (!croppedAvatar) {
        throw new Error("Không thể cắt ảnh đại diện.");
      }

      const response = await userService.uploadUserAvatar(croppedAvatar, user.id);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              avatarMediaUrl: response.avatarUrl,
            }
          : prev,
      );
      updateUser({
        avatarMediaUrl: response.avatarUrl,
        avatarUrl: response.avatarUrl,
      });

      resetAvatarEditor();
      showTransientSuccess("Cập nhật ảnh đại diện thành công.");
    } catch (err) {
      console.error("Error uploading avatar:", err);
      setError((err as Error).message || "Tải ảnh đại diện thất bại.");
    } finally {
      setAvatarUploading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (avatarTempUrl) {
        URL.revokeObjectURL(avatarTempUrl);
      }
    };
  }, [avatarTempUrl]);

  const handleInputChange = (field: string, value: string) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSkinSelect = (skinId: string) => {
    setSkin(skinId as MeowlSkinType);
  };

  const shouldShowGooglePasswordCta =
    user?.authProvider === "GOOGLE" &&
    !user?.googleLinked &&
    Array.isArray(user?.roles) &&
    user.roles.includes("USER");

  if (loading) {
    return (
      <div
        className="pilot-container"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <MeowlKuruLoader size="medium" text="Đang tải hồ sơ cá nhân..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className="pilot-container"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <p style={{ color: "#fca5a5", margin: 0 }}>
          {error || "Không thể tải hồ sơ cá nhân."}
        </p>
        <button type="button" className="pilot-btn" onClick={loadProfile}>
          <RefreshCw size={15} />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  const effectiveTier: ProfileTierTheme =
    realTierTheme !== "standard" ? activeTierTheme : resolveProfileTier(subscription);

  return (
    <div className="pilot-container" data-tier={effectiveTier}>
      <GoogleUserOnboardingBanner />

      <PilotHeader
        user={profile}
        subscription={subscription}
        tierTheme={effectiveTier}
        progression={progression}
        onEdit={editing ? undefined : handleOpenEdit}
        onOpenMissions={() => handleSelectTab("missions")}
        onAvatarUpload={handleAvatarUpload}
      />

      {/* Avatar Crop Modal */}
      {avatarEditorOpen &&
        avatarTempUrl &&
        ReactDOM.createPortal(
          <div
            className="pilot-avatar-crop-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pilot-avatar-crop-title"
          >
            <div className="pilot-avatar-crop-modal">
              <div className="pilot-avatar-crop-modal__header">
                <h3 id="pilot-avatar-crop-title">Chỉnh ảnh đại diện</h3>
                <p>Kéo hoặc thu phóng để căn chỉnh khuôn mặt vào khung tròn.</p>
              </div>

              <div className="pilot-avatar-crop-stage">
                <Cropper
                  image={avatarTempUrl}
                  crop={avatarCrop}
                  zoom={avatarZoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  objectFit="horizontal-cover"
                  onCropChange={setAvatarCrop}
                  onZoomChange={setAvatarZoom}
                  onCropComplete={handleAvatarCropComplete}
                />
              </div>

              <div className="pilot-avatar-crop-controls">
                <div className="pilot-avatar-crop-control">
                  <div className="pilot-avatar-crop-control__head">
                    <span>Di chuyển ngang</span>
                    <span>{Math.round(avatarCrop.x)}px</span>
                  </div>
                  <input
                    type="range"
                    min={-200}
                    max={200}
                    step={1}
                    value={avatarCrop.x}
                    onChange={(e) =>
                      setAvatarCrop((prev) => ({
                        ...prev,
                        x: Number(e.target.value),
                      }))
                    }
                    disabled={avatarUploading}
                  />
                </div>

                <div className="pilot-avatar-crop-control">
                  <div className="pilot-avatar-crop-control__head">
                    <span>Thu phóng</span>
                    <span>{Math.round(avatarZoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={avatarZoom}
                    onChange={(e) => setAvatarZoom(Number(e.target.value))}
                    disabled={avatarUploading}
                  />
                </div>
              </div>

              <div className="pilot-avatar-crop-modal__actions">
                <button
                  type="button"
                  className="pilot-btn pilot-btn-secondary"
                  onClick={handleAvatarCropCancel}
                  disabled={avatarUploading}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="pilot-btn"
                  onClick={handleAvatarCropConfirm}
                  disabled={avatarUploading}
                >
                  {avatarUploading ? "Đang lưu..." : "Lưu ảnh đại diện"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Alerts */}
      {success && (
        <div
          role="status"
          style={{
            maxWidth: "1200px",
            margin: "0 auto 1rem",
            padding: "0.85rem 1.25rem",
            background: "rgba(16, 185, 129, 0.14)",
            border: "1px solid #10b981",
            borderRadius: "4px",
            color: "#34d399",
          }}
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            maxWidth: "1200px",
            margin: "0 auto 1rem",
            padding: "0.85rem 1.25rem",
            background: "rgba(239, 68, 68, 0.14)",
            border: "1px solid #ef4444",
            borderRadius: "4px",
            color: "#fca5a5",
          }}
        >
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="pilot-tabs-bar" aria-label="Điều hướng hồ sơ">
        <button
          type="button"
          className={`pilot-tab-btn ${activeTab === "overview" ? "pilot-tab-btn--active" : ""}`}
          onClick={() => handleSelectTab("overview")}
        >
          <UserIcon size={15} />
          <span>Hồ sơ cá nhân</span>
        </button>

        <button
          type="button"
          className={`pilot-tab-btn ${activeTab === "missions" ? "pilot-tab-btn--active" : ""}`}
          onClick={() => handleSelectTab("missions")}
        >
          <ScrollText size={15} />
          <span>Nhiệm vụ & Level</span>
          {progression && progression.claimableMissionsCount > 0 && (
            <span className="pilot-tab-badge">
              {progression.claimableMissionsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className={`pilot-tab-btn ${activeTab === "cosmetics" ? "pilot-tab-btn--active" : ""}`}
          onClick={() => handleSelectTab("cosmetics")}
        >
          <Sparkles size={15} />
          <span>Hiệu ứng & Tủ đồ</span>
        </button>

        <button
          type="button"
          className={`pilot-tab-btn ${activeTab === "account" ? "pilot-tab-btn--active" : ""}`}
          onClick={() => handleSelectTab("account")}
        >
          <Shield size={15} />
          <span>Đánh giá & Bảo mật</span>
        </button>
      </nav>

      {/* TAB 1: OVERVIEW & IDENTITY */}
      {activeTab === "overview" && (
        <div className="pilot-section">
          <div className="pilot-main-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {editing ? (
                <PilotIdentityForm
                  data={editData}
                  onChange={handleInputChange}
                  onSave={handleSave}
                  onCancel={handleCancelEdit}
                  loading={saving}
                />
              ) : (
                <div className="pilot-panel pilot-dossier-panel">
                  <div className="pilot-dossier-head">
                    <div>
                      <span className="pilot-dossier-eyebrow">HỒ SƠ ĐỊNH DANH</span>
                      <h2 className="pilot-section-title" style={{ marginBottom: 0 }}>
                        Thông tin cá nhân
                      </h2>
                    </div>
                  </div>

                  <div className="pilot-identity-grid">
                    <div className="pilot-data-cell">
                      <span className="pilot-label">
                        <UserIcon size={12} /> Họ và tên
                      </span>
                      <div className="pilot-data-value">
                        {profile.fullName || "Chưa cập nhật"}
                      </div>
                    </div>
                    <div className="pilot-data-cell">
                      <span className="pilot-label">
                        <Phone size={12} /> Số điện thoại
                      </span>
                      <div className="pilot-data-value">
                        {profile.phone || "Chưa cập nhật"}
                      </div>
                    </div>
                    <div className="pilot-data-cell">
                      <span className="pilot-label">
                        <MapPin size={12} /> Địa chỉ
                      </span>
                      <div className="pilot-data-value">
                        {profile.address || "Chưa cập nhật"}
                      </div>
                    </div>
                    <div className="pilot-data-cell">
                      <span className="pilot-label">
                        <Mail size={12} /> Email
                      </span>
                      <div className="pilot-data-value">
                        {user?.email || "Chưa cập nhật"}
                      </div>
                    </div>
                    <div className="pilot-data-cell" style={{ gridColumn: "1 / -1" }}>
                      <span className="pilot-label">
                        <FileText size={12} /> Giới thiệu bản thân
                      </span>
                      <div className="pilot-data-bio">
                        {profile.bio || "Bạn chưa thêm phần giới thiệu bản thân."}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {progression?.nextReward && (
                <div className="pilot-panel" style={{ borderLeft: "3px solid #f59e0b" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.75rem",
                    }}
                  >
                    <div>
                      <span className="pilot-label" style={{ color: "#fbbf24" }}>
                        Mốc hiệu ứng kế tiếp • Level {progression.nextReward.requiredLevel}
                      </span>
                      <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#f8fafc", marginTop: "0.25rem" }}>
                        {progression.nextReward.name}
                      </div>
                      <p style={{ margin: "0.25rem 0 0", fontSize: "0.84rem", color: "#94a3b8" }}>
                        {progression.nextReward.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="sv-q-btn sv-q-btn--go"
                      onClick={() => handleSelectTab("missions")}
                    >
                      <ScrollText size={14} />
                      <span>Làm nhiệm vụ tăng cấp</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <CompanionPod
              isPetActive={isPetActive}
              onTogglePet={togglePet}
              isPremium={isPremium}
              onUpgrade={() => navigate("/premium")}
            />
          </div>
        </div>
      )}

      {/* TAB 2: MISSIONS & LEVEL */}
      {activeTab === "missions" && (
        <div className="pilot-section">
          <div className="pilot-panel">
            <h2 className="pilot-section-title">Nhiệm vụ & Tiến trình thăng cấp</h2>
            <QuestBoardPanel showRoadmap />
          </div>
        </div>
      )}

      {/* TAB 3: COSMETICS & MEOWL SKINS */}
      {activeTab === "cosmetics" && (
        <>
          <div className="pilot-section">
            <div className="pilot-panel sv-tier-showcase">
              <div className="pilot-dossier-head" style={{ marginBottom: "0.4rem" }}>
                <div>
                  <span className="pilot-dossier-eyebrow">GIAO DIỆN & KHUNG THEO GÓI</span>
                  <h2 className="pilot-section-title" style={{ marginBottom: 0 }}>
                    Chủ đề Hạng Bạc • Vàng • Kim Cương
                  </h2>
                </div>
                {realTierTheme !== "diamond" && (
                  <button
                    type="button"
                    className="sv-q-btn sv-q-btn--claim"
                    onClick={() => navigate("/premium")}
                  >
                    <Crown size={13} />
                    <span>Nâng cấp mở khóa</span>
                  </button>
                )}
              </div>

              <div className="sv-tier-showcase__grid">
                {TIER_SHOWCASE_ITEMS.map((item) => {
                  const unlocked = isTierUnlocked(item.key);
                  const isActive = item.key === effectiveTier;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={!unlocked}
                      className={`sv-tier-option sv-tier-option--${item.key} ${
                        isActive ? "sv-tier-option--active" : ""
                      } ${!unlocked ? "sv-tier-option--locked" : ""}`}
                      onClick={() => {
                        if (unlocked) {
                          selectTierTheme(item.key);
                        }
                      }}
                    >
                      <div className={`sv-tier-option__visual sv-tier-option__visual--${item.key}`}>
                        <span
                          className="sv-tier-option__orb"
                          style={{ color: item.orbColor }}
                        >
                          {item.key === "diamond" && <Gem size={15} />}
                          {item.key === "gold" && <Crown size={15} />}
                          {item.key === "silver" && <Award size={15} />}
                          {item.key === "standard" && <Shield size={15} />}
                        </span>
                        <span className={`sv-tier-emblem sv-tier-emblem--${item.key}`}>
                          {item.planLabel}
                        </span>
                      </div>
                      <div className="sv-tier-option__head">
                        <span className="sv-tier-option__name">{item.name}</span>
                        {isActive ? (
                          <span style={{ fontSize: "0.7rem", color: "#34d399", fontWeight: 800 }}>
                            Đang dùng
                          </span>
                        ) : unlocked ? (
                          <span style={{ fontSize: "0.7rem", color: "#38bdf8", fontWeight: 700 }}>
                            Đã mở
                          </span>
                        ) : (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: "0.7rem",
                              color: "#94a3b8",
                              fontWeight: 700,
                            }}
                          >
                            <Lock size={11} />
                            Khóa
                          </span>
                        )}
                      </div>
                      <span className="sv-tier-option__tag">{item.tagline}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <ProfileCosmeticsWardrobe />
          <PilotSkinSelector
            currentSkin={currentSkin}
            skins={skins}
            onSelectSkin={handleSkinSelect}
          />
        </>
      )}

      {/* TAB 4: REVIEWS & ACCOUNT SECURITY */}
      {activeTab === "account" && (
        <>
          <div className="pilot-section">
            <div className="pilot-panel">
              <StudentReviews />
            </div>
          </div>

          <div className="pilot-section">
            <div className="pilot-panel">
              <h2 className="pilot-section-title">Bảo mật tài khoản</h2>
              <div className="security-actions">
                {shouldShowGooglePasswordCta && (
                  <div
                    className="security-action-card"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "1rem",
                      padding: "1.25rem",
                      background: "rgba(239, 68, 68, 0.08)",
                      border: "1px solid rgba(239, 68, 68, 0.4)",
                      borderRadius: "6px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                      <Shield size={24} color="#ef4444" />
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1rem", color: "#f8fafc" }}>
                          Tạo mật khẩu dự phòng (Tài khoản Google)
                        </h3>
                        <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#94a3b8" }}>
                          Cho phép đăng nhập bằng email & mật khẩu khi cần thiết.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pilot-btn"
                      onClick={() => navigate("/set-password")}
                    >
                      Tạo mật khẩu ngay
                    </button>
                  </div>
                )}

                {(user?.authProvider === "LOCAL" || user?.googleLinked) && (
                  <div
                    className="security-action-card"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "1rem",
                      padding: "1.25rem",
                      background: "rgba(34, 211, 238, 0.06)",
                      border: "1px solid rgba(34, 211, 238, 0.3)",
                      borderRadius: "6px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                      <Lock size={24} color="#22d3ee" />
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1rem", color: "#f8fafc" }}>
                          Đổi mật khẩu
                        </h3>
                        <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#94a3b8" }}>
                          Cập nhật mật khẩu định kỳ để bảo vệ tài khoản học tập.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pilot-btn pilot-btn-secondary"
                      onClick={() => navigate("/change-password")}
                    >
                      Đổi mật khẩu
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <MeowlGuide currentPage="profile" />
    </div>
  );
};

export default ProfilePageCosmic;
