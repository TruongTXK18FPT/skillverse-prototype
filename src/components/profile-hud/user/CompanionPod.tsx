import React from "react";
import { Crown, Lock, Power, Radio } from "lucide-react";
import { useNavigate } from "react-router-dom";
import idleSprite from "../../../assets/meowl-pet/spritesheet/idle.png";
import "./FuturisticProfileVault.css";
import "../../../styles/UserProgressionHud.css";

interface CompanionPodProps {
  isPetActive?: boolean;
  onTogglePet?: () => void;
  isPremium?: boolean;
  onUpgrade?: () => void;
}

const CompanionPod: React.FC<CompanionPodProps> = ({
  isPetActive = false,
  onTogglePet,
  isPremium = false,
  onUpgrade,
}) => {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    if (onUpgrade) {
      onUpgrade();
    } else {
      navigate("/premium");
    }
  };

  return (
    <div className="sv-pod-card">
      <div className="sv-pod-header">
        <h2 className="sv-pod-title">
          <Radio size={15} color="#22d3ee" />
          <span>KHOANG ĐỒNG HÀNH MEOWL</span>
        </h2>

        <span
          className={`sv-pod-status ${
            isPremium && isPetActive ? "sv-pod-status--online" : ""
          }`}
        >
          {isPremium && isPetActive ? "TRỰC TUYẾN" : "TẠM NGẮT"}
        </span>
      </div>

      <div className="sv-pod-stage">
        <div className="sv-vault-beam" aria-hidden="true" />
        <div className="sv-vault-ring" aria-hidden="true" />

        <div
          className={`sv-pod-avatar-wrap ${
            isPremium && isPetActive
              ? "sv-pod-avatar-wrap--active"
              : "sv-pod-avatar-wrap--offline"
          }`}
        >
          <div
            role="img"
            aria-label="Chú mèo pixel đồng hành Meowl"
            className="sv-pod-pixel-pet"
            style={{ backgroundImage: `url(${idleSprite})` }}
          />
        </div>
      </div>

      <div className="sv-pod-footer">
        {isPremium ? (
          <>
            <p className="sv-pod-hint">
              {isPetActive
                ? "Meowl đang hoạt động nổi trên màn hình học tập cùng bạn."
                : "Bật thú cưng để Meowl đồng hành di chuyển trên giao diện."}
            </p>
            <button
              type="button"
              className={`sv-q-btn ${isPetActive ? "sv-q-btn--go" : "sv-q-btn--claim"}`}
              style={{ width: "100%" }}
              onClick={onTogglePet}
            >
              <Power size={14} />
              <span>{isPetActive ? "Tắt thú cưng nổi" : "Kích hoạt thú cưng"}</span>
            </button>
          </>
        ) : (
          <>
            <p className="sv-pod-hint">
              Tính năng thú cưng đồng hành nổi dành riêng cho thành viên Premium.
            </p>
            <button
              type="button"
              className="sv-q-btn sv-q-btn--claim"
              style={{ width: "100%" }}
              onClick={handleUpgrade}
            >
              <Crown size={14} />
              <span>Nâng cấp Premium để mở khóa</span>
              <Lock size={12} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CompanionPod;
