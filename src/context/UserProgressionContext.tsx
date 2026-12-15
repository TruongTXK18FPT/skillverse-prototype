import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import gamificationService, {
  EquipCosmeticsRequest,
  MissionBoardResponse,
  MissionClaimResponse,
  MissionPeriodType,
  UserCosmetics,
  UserProgression,
} from "../services/gamificationService";
import { showAppError, showAppSuccess } from "./ToastContext";
import { premiumService } from "../services/premiumService";
import { UserSubscriptionResponse } from "../data/premiumDTOs";

export type ProfileTierTheme = "standard" | "silver" | "gold" | "diamond";

const TIER_RANK: Record<ProfileTierTheme, number> = {
  standard: 0,
  silver: 1,
  gold: 2,
  diamond: 3,
};

const TIER_STORAGE_PREFIX = "sv_selected_profile_tier_";

export const resolveTierFromSubscription = (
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

interface UserProgressionContextValue {
  progression: UserProgression | null;
  missionBoard: MissionBoardResponse | null;
  loading: boolean;
  claimingId: number | "ALL" | null;
  savingCosmetics: boolean;
  isEligibleLearner: boolean;
  realTierTheme: ProfileTierTheme;
  activeTierTheme: ProfileTierTheme;
  isTierUnlocked: (tier: ProfileTierTheme) => boolean;
  selectTierTheme: (tier: ProfileTierTheme) => boolean;
  isQuestDrawerOpen: boolean;
  drawerTab: MissionPeriodType;
  levelSurgeKey: number;
  lastXpDelta: number;
  levelUpCelebration: MissionClaimResponse | null;
  setDrawerTab: (tab: MissionPeriodType) => void;
  openQuestDrawer: (initialTab?: MissionPeriodType) => void;
  closeQuestDrawer: () => void;
  refreshProgression: (silent?: boolean) => Promise<void>;
  claimMission: (userMissionId: number) => Promise<MissionClaimResponse | null>;
  claimAllMissions: () => Promise<MissionClaimResponse | null>;
  equipCosmetics: (payload: EquipCosmeticsRequest) => Promise<UserCosmetics | null>;
  dismissLevelUpCelebration: () => void;
}

const UserProgressionContext = createContext<UserProgressionContextValue | undefined>(undefined);

export const UserProgressionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [missionBoard, setMissionBoard] = useState<MissionBoardResponse | null>(null);
  const [progression, setProgression] = useState<UserProgression | null>(null);
  const [loading, setLoading] = useState(false);
  const [claimingId, setClaimingId] = useState<number | "ALL" | null>(null);
  const [savingCosmetics, setSavingCosmetics] = useState(false);

  const [isQuestDrawerOpen, setIsQuestDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<MissionPeriodType>("DAILY");

  const [levelSurgeKey, setLevelSurgeKey] = useState(0);
  const [lastXpDelta, setLastXpDelta] = useState(0);
  const [levelUpCelebration, setLevelUpCelebration] = useState<MissionClaimResponse | null>(null);
  const [realTierTheme, setRealTierTheme] = useState<ProfileTierTheme>("standard");
  const [selectedTierTheme, setSelectedTierTheme] = useState<ProfileTierTheme | null>(null);

  const prevXpRef = useRef<number | null>(null);
  const prevLevelRef = useRef<number | null>(null);

  const isEligibleLearner = useMemo(() => {
    if (!isAuthenticated || !user) return false;
    const primaryRole = user.primaryRole?.toUpperCase();
    const roles = (user.roles || []).map((r) => r.toUpperCase());

    // Primary role takes precedence: sub-admin roles (*_ADMIN or secondary ADMIN)
    // are helper roles and must NOT strip learner/user features (level, frames, missions).
    if (primaryRole === "USER" || primaryRole === "LEARNER") {
      return true;
    }
    if (
      primaryRole === "MENTOR" ||
      primaryRole === "RECRUITER" ||
      primaryRole === "ADMIN"
    ) {
      return false;
    }

    // Fallback when primaryRole is absent on stored user payload
    const hasLearner = roles.includes("USER") || roles.includes("LEARNER");
    const isNonLearnerPrimary =
      roles.includes("MENTOR") ||
      roles.includes("RECRUITER") ||
      (roles.includes("ADMIN") && !hasLearner);
    return hasLearner && !isNonLearnerPrimary;
  }, [isAuthenticated, user]);

  const applyProgressionUpdate = useCallback((nextProg: UserProgression) => {
    if (prevXpRef.current !== null && nextProg.totalXp > prevXpRef.current) {
      setLastXpDelta(nextProg.totalXp - prevXpRef.current);
      setLevelSurgeKey((k) => k + 1);
    } else if (prevLevelRef.current !== null && nextProg.currentLevel > prevLevelRef.current) {
      setLevelSurgeKey((k) => k + 1);
    }
    prevXpRef.current = nextProg.totalXp;
    prevLevelRef.current = nextProg.currentLevel;
    setProgression(nextProg);
  }, []);

  const refreshProgression = useCallback(
    async (silent = false) => {
      if (!isEligibleLearner) {
        setMissionBoard(null);
        setProgression(null);
        prevXpRef.current = null;
        prevLevelRef.current = null;
        return;
      }

      if (!silent) {
        setLoading(true);
      }
      try {
        const [board, sub] = await Promise.all([
          gamificationService.getMissions("ALL"),
          premiumService.getCurrentSubscription().catch(() => null),
        ]);
        setMissionBoard(board);
        if (board?.progression) {
          applyProgressionUpdate(board.progression);
        }
        const resolvedRealTier = resolveTierFromSubscription(sub);
        setRealTierTheme(resolvedRealTier);

        if (user?.id) {
          const saved = localStorage.getItem(
            `${TIER_STORAGE_PREFIX}${user.id}`,
          ) as ProfileTierTheme | null;
          if (saved && saved in TIER_RANK && TIER_RANK[saved] <= TIER_RANK[resolvedRealTier]) {
            setSelectedTierTheme(saved);
          } else {
            setSelectedTierTheme(resolvedRealTier);
          }
        }
      } catch (err) {
        console.debug("Could not fetch user progression/missions:", err);
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [isEligibleLearner, applyProgressionUpdate, user?.id],
  );

  useEffect(() => {
    if (authLoading) return;
    if (isEligibleLearner) {
      refreshProgression(false);
    } else {
      setMissionBoard(null);
      setProgression(null);
      setIsQuestDrawerOpen(false);
      setRealTierTheme("standard");
      setSelectedTierTheme(null);
      prevXpRef.current = null;
      prevLevelRef.current = null;
    }
  }, [authLoading, isEligibleLearner, user?.id, refreshProgression]);

  useEffect(() => {
    if (!isEligibleLearner) return;
    const handleExternalUpdate = () => {
      refreshProgression(true);
    };
    window.addEventListener("gamification:updated", handleExternalUpdate);
    window.addEventListener("wallet:updated", handleExternalUpdate);
    return () => {
      window.removeEventListener("gamification:updated", handleExternalUpdate);
      window.removeEventListener("wallet:updated", handleExternalUpdate);
    };
  }, [isEligibleLearner, refreshProgression]);

  const openQuestDrawer = useCallback(
    (initialTab: MissionPeriodType = "DAILY") => {
      setDrawerTab(initialTab);
      setIsQuestDrawerOpen(true);
      refreshProgression(true);
    },
    [refreshProgression],
  );

  const closeQuestDrawer = useCallback(() => {
    setIsQuestDrawerOpen(false);
  }, []);

  const handleClaimResult = useCallback(
    async (result: MissionClaimResponse) => {
      if (result.xpAwarded > 0) {
        setLastXpDelta(result.xpAwarded);
        setLevelSurgeKey((k) => k + 1);
      }
      if (result.progression) {
        prevXpRef.current = result.progression.totalXp;
        prevLevelRef.current = result.progression.currentLevel;
        setProgression(result.progression);
      }
      if (result.leveledUp) {
        setLevelUpCelebration(result);
      } else if (result.claimedCount > 0) {
        showAppSuccess(
          "Nhận thưởng thành công",
          `+${result.xpAwarded} XP • +${result.coinsAwarded} Xu`,
        );
      }
      await refreshProgression(true);
      window.dispatchEvent(new Event("wallet:updated"));
    },
    [refreshProgression],
  );

  const claimMission = useCallback(
    async (userMissionId: number) => {
      setClaimingId(userMissionId);
      try {
        const res = await gamificationService.claimMission(userMissionId);
        await handleClaimResult(res);
        return res;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || "Không thể nhận thưởng lúc này.";
        showAppError("Lỗi nhận thưởng", msg);
        return null;
      } finally {
        setClaimingId(null);
      }
    },
    [handleClaimResult],
  );

  const claimAllMissions = useCallback(async () => {
    setClaimingId("ALL");
    try {
      const res = await gamificationService.claimAllMissions();
      await handleClaimResult(res);
      return res;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Không thể nhận thưởng lúc này.";
      showAppError("Lỗi nhận thưởng", msg);
      return null;
    } finally {
      setClaimingId(null);
    }
  }, [handleClaimResult]);

  const equipCosmetics = useCallback(
    async (payload: EquipCosmeticsRequest) => {
      setSavingCosmetics(true);
      try {
        const updated = await gamificationService.equipCosmetics(payload);
        setProgression((prev) => (prev ? { ...prev, cosmetics: updated } : prev));
        setMissionBoard((prev) =>
          prev ? { ...prev, progression: { ...prev.progression, cosmetics: updated } } : prev,
        );
        showAppSuccess("Đã cập nhật hiệu ứng", "Hiệu ứng hồ sơ của bạn đã được áp dụng.");
        return updated;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || "Không thể trang bị hiệu ứng.";
        showAppError("Chưa thể trang bị", msg);
        return null;
      } finally {
        setSavingCosmetics(false);
      }
    },
    [],
  );

  const isTierUnlocked = useCallback(
    (tier: ProfileTierTheme) => TIER_RANK[tier] <= TIER_RANK[realTierTheme],
    [realTierTheme],
  );

  const activeTierTheme: ProfileTierTheme = useMemo(() => {
    if (selectedTierTheme && TIER_RANK[selectedTierTheme] <= TIER_RANK[realTierTheme]) {
      return selectedTierTheme;
    }
    return realTierTheme;
  }, [selectedTierTheme, realTierTheme]);

  const selectTierTheme = useCallback(
    (tier: ProfileTierTheme): boolean => {
      if (TIER_RANK[tier] > TIER_RANK[realTierTheme]) {
        showAppError("Chưa mở khóa", "Vui lòng nâng cấp gói cao hơn để sử dụng khung & giao diện này.");
        return false;
      }
      setSelectedTierTheme(tier);
      if (user?.id) {
        localStorage.setItem(`${TIER_STORAGE_PREFIX}${user.id}`, tier);
      }
      return true;
    },
    [realTierTheme, user?.id],
  );

  const dismissLevelUpCelebration = useCallback(() => {
    setLevelUpCelebration(null);
  }, []);

  const value = useMemo(
    () => ({
      progression,
      missionBoard,
      loading,
      claimingId,
      savingCosmetics,
      isEligibleLearner,
      realTierTheme,
      activeTierTheme,
      isTierUnlocked,
      selectTierTheme,
      isQuestDrawerOpen,
      drawerTab,
      levelSurgeKey,
      lastXpDelta,
      levelUpCelebration,
      setDrawerTab,
      openQuestDrawer,
      closeQuestDrawer,
      refreshProgression,
      claimMission,
      claimAllMissions,
      equipCosmetics,
      dismissLevelUpCelebration,
    }),
    [
      progression,
      missionBoard,
      loading,
      claimingId,
      savingCosmetics,
      isEligibleLearner,
      realTierTheme,
      activeTierTheme,
      isTierUnlocked,
      selectTierTheme,
      isQuestDrawerOpen,
      drawerTab,
      levelSurgeKey,
      lastXpDelta,
      levelUpCelebration,
      openQuestDrawer,
      closeQuestDrawer,
      refreshProgression,
      claimMission,
      claimAllMissions,
      equipCosmetics,
      dismissLevelUpCelebration,
    ],
  );

  return (
    <UserProgressionContext.Provider value={value}>
      {children}
    </UserProgressionContext.Provider>
  );
};

export const useUserProgression = () => {
  const ctx = useContext(UserProgressionContext);
  if (!ctx) {
    throw new Error("useUserProgression must be used within UserProgressionProvider");
  }
  return ctx;
};
