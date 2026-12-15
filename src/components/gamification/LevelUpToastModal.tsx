import React from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Trophy } from "lucide-react";
import { useUserProgression } from "../../context/UserProgressionContext";
import LevelTag from "./LevelTag";
import "../../styles/UserProgressionHud.css";

export const LevelUpToastModal: React.FC = () => {
  const navigate = useNavigate();
  const { levelUpCelebration, dismissLevelUpCelebration } = useUserProgression();

  if (!levelUpCelebration) return null;

  const {
    previousLevel,
    newLevel,
    xpAwarded,
    coinsAwarded,
    newlyUnlockedEffects,
    progression,
  } = levelUpCelebration;

  return ReactDOM.createPortal(
    <div
      className="sv-lvl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Chúc mừng thăng cấp"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          dismissLevelUpCelebration();
        }
      }}
    >
      <div className="sv-lvl-modal">
        <div className="sv-lvl-modal__eyebrow">THĂNG CẤP THÀNH CÔNG</div>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <Trophy size={38} color="#fbbf24" />
        </div>

        <div className="sv-lvl-modal__transition">
          <LevelTag level={previousLevel} size="md" animateOnGain={false} />
          <ArrowRight size={18} color="#94a3b8" />
          <LevelTag
            level={newLevel}
            tier={progression?.rankTier}
            size="lg"
            animateOnGain={false}
          />
        </div>

        <p style={{ margin: "6px 0 0", fontWeight: 700, color: "#e2e8f0" }}>
          Danh hiệu hiện tại: {progression?.rankTitle}
        </p>
        <p style={{ margin: "6px 0 0", fontSize: "0.82rem", color: "#94a3b8" }}>
          Phần thưởng vừa nhận: +{xpAwarded} XP • +{coinsAwarded} Xu
        </p>

        {newlyUnlockedEffects.length > 0 && (
          <div className="sv-lvl-modal__unlocks">
            <div
              style={{
                fontSize: "0.74rem",
                fontWeight: 800,
                color: "#22d3ee",
                textTransform: "uppercase",
                marginBottom: 6,
                letterSpacing: "0.05em",
              }}
            >
              Quyền lợi hiệu ứng vừa mở khóa:
            </div>
            {newlyUnlockedEffects.map((item) => (
              <div key={item.code} className="sv-lvl-modal__unlock-item">
                <Sparkles size={14} color="#fbbf24" />
                <div>
                  <strong>{item.name}</strong>
                  <div style={{ fontSize: "0.74rem", color: "#94a3b8" }}>
                    {item.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="sv-lvl-modal__actions">
          <button
            type="button"
            className="sv-q-btn sv-q-btn--go"
            onClick={dismissLevelUpCelebration}
          >
            Đóng
          </button>
          {newlyUnlockedEffects.length > 0 && (
            <button
              type="button"
              className="sv-q-btn sv-q-btn--claim"
              onClick={() => {
                dismissLevelUpCelebration();
                navigate("/profile/user?tab=cosmetics");
              }}
            >
              <Sparkles size={14} />
              <span>Trang bị ngay</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default LevelUpToastModal;
