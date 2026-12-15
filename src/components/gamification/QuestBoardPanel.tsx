import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Coins,
  Gift,
  GraduationCap,
  MessageSquare,
  PenTool,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import {
  MissionPeriodType,
  UserMission,
} from "../../services/gamificationService";
import { useUserProgression } from "../../context/UserProgressionContext";
import LevelTag from "./LevelTag";
import "../../styles/UserProgressionHud.css";

interface QuestBoardPanelProps {
  initialTab?: MissionPeriodType;
  controlledTab?: MissionPeriodType;
  onTabChange?: (tab: MissionPeriodType) => void;
  compact?: boolean;
  showRoadmap?: boolean;
  onNavigateAway?: () => void;
}

const getMissionIcon = (actionType: string) => {
  switch (actionType) {
    case "DAILY_CHECK_IN":
      return <CalendarCheck size={17} />;
    case "COURSE_ENROLLED":
    case "LESSON_COMPLETED":
    case "COURSE_COMPLETED":
      return <BookOpen size={17} />;
    case "MENTOR_BOOKING_CREATED":
    case "MENTOR_SESSION_COMPLETED":
      return <GraduationCap size={17} />;
    case "MENTOR_REVIEW_CREATED":
    case "PLATFORM_REVIEW_CREATED":
      return <Star size={17} />;
    case "BLOG_PUBLISHED":
      return <PenTool size={17} />;
    case "BLOG_COMMENTED":
      return <MessageSquare size={17} />;
    case "DAILY_QUEST_META":
      return <Gift size={17} />;
    default:
      return <Target size={17} />;
  }
};

const formatCountdown = (isoTarget?: string): string => {
  if (!isoTarget) return "--:--:--";
  const targetMs = new Date(isoTarget).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (days > 0) {
    return `${days} ngày ${pad(hours)}:${pad(minutes)}`;
  }
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

export const QuestBoardPanel: React.FC<QuestBoardPanelProps> = ({
  initialTab = "DAILY",
  controlledTab,
  onTabChange,
  compact = false,
  showRoadmap = true,
  onNavigateAway,
}) => {
  const navigate = useNavigate();
  const {
    progression,
    missionBoard,
    loading,
    claimingId,
    claimMission,
    claimAllMissions,
  } = useUserProgression();

  const [internalTab, setInternalTab] = useState<MissionPeriodType>(initialTab);
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: MissionPeriodType) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const [countdownText, setCountdownText] = useState<string>("--:--:--");

  useEffect(() => {
    const resetTarget =
      activeTab === "DAILY"
        ? missionBoard?.dailyResetAt
        : activeTab === "MONTHLY"
          ? missionBoard?.monthlyResetAt
          : undefined;

    if (!resetTarget) {
      setCountdownText("Vĩnh viễn");
      return;
    }

    const update = () => setCountdownText(formatCountdown(resetTarget));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [activeTab, missionBoard?.dailyResetAt, missionBoard?.monthlyResetAt]);

  const dailyList = missionBoard?.dailyMissions ?? [];
  const monthlyList = missionBoard?.monthlyMissions ?? [];
  const milestoneList = missionBoard?.milestoneMissions ?? [];

  const currentList: UserMission[] = useMemo(() => {
    if (activeTab === "DAILY") return dailyList;
    if (activeTab === "MONTHLY") return monthlyList;
    return milestoneList;
  }, [activeTab, dailyList, monthlyList, milestoneList]);

  const hasClaimable = (list: UserMission[]) =>
    list.some((m) => m.status === "COMPLETED");

  const handleGoAction = (url: string | null) => {
    if (!url) return;
    onNavigateAway?.();
    navigate(url);
  };

  if (loading && !missionBoard) {
    return (
      <div className="sv-q-board">
        <div className="sv-q-hud-strip">
          <span className="sv-q-rank-title">Đang đồng bộ bảng nhiệm vụ...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="sv-q-board">
      {/* Top XP & Level Strip */}
      {progression && (
        <div className="sv-q-hud-strip">
          <div className="sv-q-hud-strip__left">
            <div className="sv-q-hud-strip__top">
              <LevelTag
                level={progression.currentLevel}
                tier={progression.rankTier}
                size={compact ? "sm" : "md"}
              />
              <span className="sv-q-rank-title">{progression.rankTitle}</span>
            </div>
            <div className="sv-q-xp-bar">
              <div
                className="sv-q-xp-bar__fill"
                style={{ width: `${Math.min(100, progression.progressPercent)}%` }}
              />
            </div>
            <div className="sv-q-xp-meta">
              <span>
                {progression.currentLevelXp.toLocaleString()} /{" "}
                {progression.xpForNextLevel.toLocaleString()} XP
              </span>
              <span>Tổng: {progression.totalXp.toLocaleString()} XP</span>
            </div>
          </div>

          <div className="sv-q-hud-strip__actions">
            {activeTab !== "ONE_TIME" && (
              <span className="sv-q-reset-chip" title="Thời gian làm mới nhiệm vụ">
                <Clock size={13} />
                <span>{countdownText}</span>
              </span>
            )}
            {progression.claimableMissionsCount > 0 && (
              <button
                type="button"
                className="sv-q-btn sv-q-btn--claim"
                onClick={() => claimAllMissions()}
                disabled={claimingId !== null}
              >
                <Gift size={14} />
                <span>
                  {claimingId === "ALL"
                    ? "Đang nhận..."
                    : `Nhận tất cả (${progression.claimableMissionsCount})`}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className={`sv-q-layout ${compact ? "sv-q-layout--compact" : ""}`}>
        <div className="sv-q-main">
          {/* Period Tabs */}
          <div className="sv-q-tabs" role="tablist" aria-label="Phân loại nhiệm vụ">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "DAILY"}
              className={`sv-q-tab-btn ${activeTab === "DAILY" ? "sv-q-tab-btn--active" : ""}`}
              onClick={() => setActiveTab("DAILY")}
            >
              <span>Hàng ngày</span>
              <span className="sv-q-tab-count">
                {dailyList.filter((m) => m.status !== "IN_PROGRESS").length}/{dailyList.length}
              </span>
              {hasClaimable(dailyList) && <span className="sv-q-tab-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "MONTHLY"}
              className={`sv-q-tab-btn ${activeTab === "MONTHLY" ? "sv-q-tab-btn--active" : ""}`}
              onClick={() => setActiveTab("MONTHLY")}
            >
              <span>Hàng tháng</span>
              <span className="sv-q-tab-count">
                {monthlyList.filter((m) => m.status !== "IN_PROGRESS").length}/{monthlyList.length}
              </span>
              {hasClaimable(monthlyList) && <span className="sv-q-tab-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "ONE_TIME"}
              className={`sv-q-tab-btn ${activeTab === "ONE_TIME" ? "sv-q-tab-btn--active" : ""}`}
              onClick={() => setActiveTab("ONE_TIME")}
            >
              <span>Cột mốc</span>
              <span className="sv-q-tab-count">
                {milestoneList.filter((m) => m.status !== "IN_PROGRESS").length}/{milestoneList.length}
              </span>
              {hasClaimable(milestoneList) && <span className="sv-q-tab-dot" aria-hidden="true" />}
            </button>
          </div>

          {/* Missions List */}
          <div className="sv-q-list">
            {currentList.length === 0 ? (
              <div className="sv-q-item">
                <span className="sv-q-item__desc">Chưa có nhiệm vụ nào trong mục này.</span>
              </div>
            ) : (
              currentList.map((mission) => {
                const isCompleted = mission.status === "COMPLETED";
                const isClaimed = mission.status === "CLAIMED";
                const isClaimingThis = claimingId === mission.userMissionId;

                return (
                  <div
                    key={mission.userMissionId}
                    className={`sv-q-item ${
                      isCompleted
                        ? "sv-q-item--completed"
                        : isClaimed
                          ? "sv-q-item--claimed"
                          : ""
                    }`}
                  >
                    <div className="sv-q-item__icon">{getMissionIcon(mission.actionType)}</div>

                    <div className="sv-q-item__body">
                      <div className="sv-q-item__head">
                        <span className={`sv-q-period-tag sv-q-period-tag--${mission.periodType}`}>
                          {mission.periodType === "DAILY"
                            ? "NGÀY"
                            : mission.periodType === "MONTHLY"
                              ? "THÁNG"
                              : "CỘT MỐC"}
                        </span>
                        <h4 className="sv-q-item__title">{mission.title}</h4>
                        <div className="sv-q-rewards">
                          <span className="sv-q-reward-chip sv-q-reward-chip--xp">
                            <Zap size={11} />+{mission.xpReward} XP
                          </span>
                          {mission.coinReward > 0 && (
                            <span className="sv-q-reward-chip sv-q-reward-chip--coin">
                              <Coins size={11} />+{mission.coinReward} Xu
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="sv-q-item__desc">{mission.description}</p>

                      <div className="sv-q-item__progress-row">
                        <div className="sv-q-item__bar-wrap">
                          <div className="sv-q-xp-bar sv-q-xp-bar--compact">
                            <div
                              className={`sv-q-xp-bar__fill ${
                                isClaimed
                                  ? "sv-q-xp-bar__fill--emerald"
                                  : isCompleted
                                    ? "sv-q-xp-bar__fill--amber"
                                    : ""
                              }`}
                              style={{ width: `${Math.min(100, mission.progressPercent)}%` }}
                            />
                          </div>
                        </div>
                        <span className="sv-q-item__ratio">
                          {mission.currentProgress}/{mission.targetCount} ({Math.round(mission.progressPercent)}%)
                        </span>
                      </div>
                    </div>

                    <div className="sv-q-item__action">
                      {isCompleted ? (
                        <button
                          type="button"
                          className="sv-q-btn sv-q-btn--claim"
                          disabled={claimingId !== null}
                          onClick={() => claimMission(mission.userMissionId)}
                        >
                          <Sparkles size={13} />
                          <span>{isClaimingThis ? "..." : "Nhận thưởng"}</span>
                        </button>
                      ) : isClaimed ? (
                        <span className="sv-q-btn sv-q-btn--claimed">
                          <Check size={13} />
                          <span>Đã nhận</span>
                        </span>
                      ) : mission.actionUrl ? (
                        <button
                          type="button"
                          className="sv-q-btn sv-q-btn--go"
                          onClick={() => handleGoAction(mission.actionUrl)}
                        >
                          <span>Làm ngay</span>
                          <ArrowUpRight size={13} />
                        </button>
                      ) : (
                        <span className="sv-q-btn sv-q-btn--go" style={{ opacity: 0.65, cursor: "default" }}>
                          <ShieldCheck size={13} />
                          <span>Đang tiến hành</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Level Cosmetic Unlocks Roadmap */}
        {showRoadmap && progression?.cosmetics?.catalog?.length ? (
          <div className="sv-q-roadmap">
            <h4 className="sv-q-roadmap__title">
              <Trophy size={14} />
              <span>Mốc Level & Hiệu ứng mở khóa</span>
            </h4>
            <div className="sv-q-roadmap__grid">
              {progression.cosmetics.catalog.slice(0, compact ? 4 : 8).map((item) => (
                <div
                  key={item.code}
                  className={`sv-q-roadmap__card ${
                    item.unlocked ? "sv-q-roadmap__card--unlocked" : ""
                  }`}
                >
                  <span className="sv-q-roadmap__lvl">
                    LV.{item.requiredLevel} • {item.unlocked ? "ĐÃ MỞ" : "CHƯA MỞ"}
                  </span>
                  <span className="sv-q-roadmap__name">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default QuestBoardPanel;
