import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { ExternalLink, ScrollText, Sparkles, X } from "lucide-react";
import { useUserProgression } from "../../context/UserProgressionContext";
import QuestBoardPanel from "./QuestBoardPanel";
import "../../styles/UserProgressionHud.css";

export const QuestDrawerModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    isQuestDrawerOpen,
    closeQuestDrawer,
    drawerTab,
    setDrawerTab,
  } = useUserProgression();

  useEffect(() => {
    if (!isQuestDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeQuestDrawer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isQuestDrawerOpen, closeQuestDrawer]);

  if (!isQuestDrawerOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="sv-q-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng nhiệm vụ hàng ngày"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeQuestDrawer();
        }
      }}
    >
      <div className="sv-q-drawer">
        <div className="sv-q-drawer__header">
          <div className="sv-q-drawer__title-group">
            <ScrollText size={19} color="#22d3ee" />
            <h2 className="sv-q-drawer__title">Nhiệm Vụ & Thăng Cấp</h2>
          </div>
          <button
            type="button"
            className="sv-q-drawer__close"
            onClick={closeQuestDrawer}
            aria-label="Đóng bảng nhiệm vụ"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sv-q-drawer__body">
          <QuestBoardPanel
            controlledTab={drawerTab}
            onTabChange={setDrawerTab}
            compact
            showRoadmap
            onNavigateAway={closeQuestDrawer}
          />
        </div>

        <div className="sv-q-drawer__footer">
          <button
            type="button"
            className="sv-q-btn sv-q-btn--go"
            onClick={() => {
              closeQuestDrawer();
              navigate("/profile/user?tab=cosmetics");
            }}
          >
            <Sparkles size={14} />
            <span>Tủ hiệu ứng Hồ sơ</span>
          </button>
          <button
            type="button"
            className="sv-q-btn sv-q-btn--go"
            onClick={() => {
              closeQuestDrawer();
              navigate("/gamification");
            }}
          >
            <span>Trung tâm Trò chơi</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default QuestDrawerModal;
