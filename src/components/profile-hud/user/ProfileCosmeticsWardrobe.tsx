import React, { useState } from "react";
import { Check, Lock, RotateCcw, Sparkles } from "lucide-react";
import {
  CosmeticCategory,
  CosmeticEffectItem,
} from "../../../services/gamificationService";
import { useUserProgression } from "../../../context/UserProgressionContext";
import meowlDefault from "../../../assets/meowl-skin/meowl_default.png";
import "./pilot-styles.css";
import "./FuturisticProfileVault.css";
import "../../../styles/UserProgressionHud.css";

const CATEGORY_META: { key: CosmeticCategory; label: string }[] = [
  { key: "FRAME", label: "Khung Avatar" },
  { key: "BANNER", label: "Hiệu ứng Nền" },
  { key: "NAME", label: "Hiệu ứng Tên" },
  { key: "AURA", label: "Hào quang" },
];

export const ProfileCosmeticsWardrobe: React.FC = () => {
  const { progression, savingCosmetics, equipCosmetics } = useUserProgression();
  const [selectedCategory, setSelectedCategory] = useState<CosmeticCategory>("FRAME");

  if (!progression?.cosmetics) {
    return (
      <div className="pilot-section">
        <h2 className="pilot-section-title">Tủ hiệu ứng công nghệ theo Level</h2>
        <p style={{ color: "var(--pilot-text-dim)", margin: 0 }}>
          Đang đồng bộ danh sách hiệu ứng mở khóa theo cấp độ...
        </p>
      </div>
    );
  }

  const { cosmetics, currentLevel } = progression;
  const items = cosmetics.catalog.filter((item) => item.category === selectedCategory);

  const handleEquip = async (item: CosmeticEffectItem | null) => {
    const nextPayload = {
      frameCode: cosmetics.equippedFrameCode,
      bannerEffectCode: cosmetics.equippedBannerEffectCode,
      nameEffectCode: cosmetics.equippedNameEffectCode,
      auraCode: cosmetics.equippedAuraCode,
    };

    const nextCode = item ? item.code : null;
    if (selectedCategory === "FRAME") nextPayload.frameCode = nextCode;
    if (selectedCategory === "BANNER") nextPayload.bannerEffectCode = nextCode;
    if (selectedCategory === "NAME") nextPayload.nameEffectCode = nextCode;
    if (selectedCategory === "AURA") nextPayload.auraCode = nextCode;

    await equipCosmetics(nextPayload);
  };

  const currentEquippedInCategory =
    selectedCategory === "FRAME"
      ? cosmetics.equippedFrameCode
      : selectedCategory === "BANNER"
        ? cosmetics.equippedBannerEffectCode
        : selectedCategory === "NAME"
          ? cosmetics.equippedNameEffectCode
          : cosmetics.equippedAuraCode;

  const renderLiveEffectPreview = (item: CosmeticEffectItem) => {
    if (item.category === "FRAME") {
      return (
        <div className="sv-ward-preview">
          <div className="sv-ward-mini-avatar-wrap">
            <img src={meowlDefault} alt="Xem trước khung" className="sv-ward-mini-avatar" />
            <div className={`sv-fx-frame-ring sv-fx-frame-${item.code}`} aria-hidden="true" />
          </div>
        </div>
      );
    }

    if (item.category === "BANNER") {
      return (
        <div className="sv-ward-preview">
          <div className={`sv-ward-mini-banner sv-fx-banner-${item.code}`}>
            <span>HEADER PREVIEW</span>
          </div>
        </div>
      );
    }

    if (item.category === "NAME") {
      return (
        <div className="sv-ward-preview">
          <span className={`sv-ward-mini-name sv-fx-name-${item.code}`}>
            SKILLVERSE PILOT
          </span>
        </div>
      );
    }

    return (
      <div className="sv-ward-preview">
        <div className="sv-ward-mini-avatar-wrap">
          <div className={`sv-fx-aura-layer sv-fx-aura-${item.code}`} aria-hidden="true" />
          <img src={meowlDefault} alt="Xem trước hào quang" className="sv-ward-mini-avatar" />
        </div>
      </div>
    );
  };

  return (
    <div className="pilot-section">
      <div className="pilot-panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          <h2 className="pilot-section-title" style={{ marginBottom: 0 }}>
            Hiệu ứng hồ sơ công nghệ • Hiện tại LV.{currentLevel}
          </h2>
          {currentEquippedInCategory && (
            <button
              type="button"
              className="sv-q-btn sv-q-btn--go"
              disabled={savingCosmetics}
              onClick={() => handleEquip(null)}
            >
              <RotateCcw size={13} />
              <span>Dùng mặc định</span>
            </button>
          )}
        </div>

        <div className="sv-q-tabs" style={{ marginBottom: "1rem" }}>
          {CATEGORY_META.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`sv-q-tab-btn ${
                selectedCategory === cat.key ? "sv-q-tab-btn--active" : ""
              }`}
              onClick={() => setSelectedCategory(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="pilot-cosmetic-grid">
          {items.map((item) => {
            const isEquipped = item.equipped;
            const isUnlocked = item.unlocked;

            return (
              <div
                key={item.code}
                className={`pilot-cosmetic-card ${
                  isEquipped ? "pilot-cosmetic-card--equipped" : ""
                } ${!isUnlocked ? "pilot-cosmetic-card--locked" : ""}`}
              >
                {renderLiveEffectPreview(item)}

                <div className="pilot-cosmetic-card__head">
                  <span className={`pilot-cosmetic-rarity rarity-${item.rarity.toLowerCase()}`}>
                    {item.rarity}
                  </span>
                  <span className="pilot-cosmetic-req">LV.{item.requiredLevel}</span>
                </div>

                <h3 className="pilot-cosmetic-card__name">{item.name}</h3>

                <div style={{ marginTop: "auto", paddingTop: "0.65rem" }}>
                  {isEquipped ? (
                    <button
                      type="button"
                      className="sv-q-btn sv-q-btn--claimed"
                      style={{ width: "100%" }}
                      disabled={savingCosmetics}
                      onClick={() => handleEquip(null)}
                    >
                      <Check size={14} />
                      <span>Đang trang bị (Bấm để gỡ)</span>
                    </button>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      className="sv-q-btn sv-q-btn--claim"
                      style={{ width: "100%" }}
                      disabled={savingCosmetics}
                      onClick={() => handleEquip(item)}
                    >
                      <Sparkles size={14} />
                      <span>{savingCosmetics ? "Đang lưu..." : "Trang bị ngay"}</span>
                    </button>
                  ) : (
                    <div className="pilot-cosmetic-locked-pill">
                      <Lock size={13} />
                      <span>Mở khóa ở Level {item.requiredLevel}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProfileCosmeticsWardrobe;
