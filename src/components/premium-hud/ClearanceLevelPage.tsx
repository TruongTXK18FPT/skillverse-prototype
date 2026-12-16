import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Info,
  Receipt,
  RefreshCw,
  Rocket,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import RankCard from "./RankCard";
import ClearanceHeader from "./ClearanceHeader";
import { PremiumPlan, UserSubscriptionResponse } from "../../data/premiumDTOs";
import { UserProfileResponse } from "../../data/userDTOs";
import { WalletResponse } from "../../data/walletDTOs";
import "./rank-styles.css";

// Import background & avatar frames
import premiumBg from "../../assets/background/premium-bg.png";
import silverAvatar from "../../assets/premium/silver_avatar.png";
import goldenAvatar from "../../assets/premium/golden_avatar.png";
import diamondAvatar from "../../assets/premium/diamond_avatar.png";

interface ClearanceLevelPageProps {
  premiumPlans: PremiumPlan[];
  currentSub: UserSubscriptionResponse | null;
  activePlanId?: number | null;
  activePlanName?: string | null;
  processing: boolean;
  isAuthenticated: boolean;
  walletData: WalletResponse | null;
  userProfile: UserProfileResponse | null;
  fallbackAvatarUrl?: string;
  onWalletPayment: (planName: string) => void;
  onRequireLogin?: () => void;
  onPlanPreview?: (planName: string) => void;
  onViewInvoice?: (sub: UserSubscriptionResponse) => void;
  onEnableAutoRenew?: () => void;
  onCancelAutoRenew?: () => void;
  onCancelSubscription?: () => void;
  needsStudentVerification?: boolean;
  onStudentVerify?: () => void;
  targetLabel?: string;
}

const GRACE_WINDOW_HOURS = 72;

const formatCountdown = (remainingMs: number) => {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

/**
 * Isolated 1-second timer so ONLY the countdown text ticks —
 * prevents re-rendering the pricing grid and cards every second.
 */
const GraceCountdown: React.FC<{ endsAt: number }> = ({ endsAt }) => {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, endsAt - Date.now()),
  );

  useEffect(() => {
    if (endsAt <= Date.now()) return;
    const id = window.setInterval(() => {
      const next = Math.max(0, endsAt - Date.now());
      setRemainingMs(next);
      if (next <= 0) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  return <strong>{formatCountdown(remainingMs)}</strong>;
};

const getPlanFriendlyName = (plan?: PremiumPlan | null) => {
  if (!plan) return "";
  switch (plan.planType) {
    case "FREE_TIER":
      return "Miễn phí";
    case "STUDENT_PACK":
      return "Gói Sinh Viên";
    case "PREMIUM_BASIC":
      return "Kỹ Năng+";
    case "PREMIUM_PLUS":
      return "Cố Vấn Pro";
    default:
      return plan.displayName || plan.name;
  }
};

const ClearanceLevelPage: React.FC<ClearanceLevelPageProps> = ({
  premiumPlans,
  currentSub,
  activePlanId,
  activePlanName,
  processing,
  isAuthenticated,
  walletData,
  userProfile,
  fallbackAvatarUrl,
  onWalletPayment,
  onRequireLogin,
  onPlanPreview,
  onViewInvoice,
  onEnableAutoRenew,
  onCancelAutoRenew,
  onCancelSubscription,
  needsStudentVerification,
  onStudentVerify,
  targetLabel = "Nâng cấp",
}) => {
  const getTierFrame = (planType: string, planName?: string) => {
    switch (planType) {
      case "STUDENT_PACK":
        return silverAvatar;
      case "PREMIUM_BASIC":
        return goldenAvatar;
      case "PREMIUM_PLUS":
        return diamondAvatar;
      case "RECRUITER_PRO":
        if (planName?.includes("enterprise")) return diamondAvatar;
        if (planName?.includes("business") || planName?.includes("plus"))
          return goldenAvatar;
        return silverAvatar;
      default:
        return null;
    }
  };

  const isCurrentPlan = (plan: PremiumPlan) => {
    if (activePlanId != null) {
      return plan.id === activePlanId;
    }

    if (activePlanName) {
      return (
        plan.displayName === activePlanName || plan.name === activePlanName
      );
    }

    return false;
  };

  const graceWindowInfo = useMemo(() => {
    const currentPlan = currentSub?.plan;
    if (
      !currentSub?.startDate ||
      !currentPlan ||
      currentPlan.planType === "FREE_TIER"
    ) {
      return null;
    }

    const graceEndsAt =
      new Date(currentSub.startDate).getTime() +
      GRACE_WINDOW_HOURS * 60 * 60 * 1000;
    const remainingMs = Math.max(0, graceEndsAt - Date.now());

    return {
      endsAt: graceEndsAt,
      remainingMs,
      isActive: remainingMs > 0,
      currentPlan,
    };
  }, [currentSub]);

  const hasActivePaidSub = Boolean(
    currentSub &&
    currentSub.isActive &&
    currentSub.plan &&
    currentSub.plan.planType !== "FREE_TIER",
  );

  const scheduledChangePlan = currentSub?.scheduledChangePlan;
  const scheduledChangeDateLabel = currentSub?.scheduledChangeEffectiveDate
    ? new Date(currentSub.scheduledChangeEffectiveDate).toLocaleDateString(
        "vi-VN",
      )
    : null;
  const effectiveAutoRenew = scheduledChangePlan
    ? Boolean(currentSub?.scheduledChangeAutoRenew)
    : Boolean(currentSub?.autoRenew);

  const gridCountClass =
    premiumPlans.length === 3
      ? "hall-rank-grid--3"
      : premiumPlans.length <= 2
        ? "hall-rank-grid--2"
        : "";

  return (
    <section
      className="hall-container"
      style={
        {
          "--premium-bg-image": `url(${premiumBg})`,
        } as React.CSSProperties
      }
    >
      <div className="hall-content">
        <ClearanceHeader />

        <div className={`hall-rank-grid ${gridCountClass}`}>
          {premiumPlans.map((plan) => {
            const planIsCurrent = isCurrentPlan(plan);

            return (
              <RankCard
                key={plan.id}
                plan={plan}
                isCurrentPlan={planIsCurrent}
                currentSub={currentSub}
                onWalletPayment={onWalletPayment}
                onRequireLogin={onRequireLogin}
                onPlanPreview={onPlanPreview}
                processing={processing}
                isAuthenticated={isAuthenticated}
                walletData={walletData}
                userProfile={userProfile}
                frameImage={getTierFrame(plan.planType, plan.name)}
                fallbackAvatarUrl={fallbackAvatarUrl}
                showStudentVerifyCta={Boolean(
                  !planIsCurrent &&
                  plan.planType === "STUDENT_PACK" &&
                  needsStudentVerification,
                )}
                onStudentVerify={onStudentVerify}
                targetLabel={targetLabel}
                graceWindowInfo={graceWindowInfo}
              />
            );
          })}
        </div>

        {/* Active Subscription Panel — cleanly placed below the 4 pricing cards */}
        {hasActivePaidSub && currentSub && (
          <div
            className="hall-active-panel"
            role="region"
            aria-label="Quản lý gói hiện tại"
          >
            <div className="hall-active-panel__left">
              <div className="hall-active-panel__icon" aria-hidden="true">
                <ShieldCheck size={22} />
              </div>

              <div className="hall-active-panel__meta">
                <div className="hall-active-panel__heading-row">
                  <span className="hall-active-panel__eyebrow">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    Gói đang kích hoạt
                  </span>
                  <h3 className="hall-active-panel__name">
                    {getPlanFriendlyName(currentSub.plan)}
                  </h3>
                </div>

                <div className="hall-active-panel__chips">
                  {graceWindowInfo?.isActive && (
                    <span
                      className="hall-active-bar__chip hall-active-bar__chip--grace"
                      title="72h được tính từ lúc mua gói hiện tại. Nâng cấp trong thời gian này sẽ được giảm trừ tự động."
                    >
                      <Rocket size={13} aria-hidden="true" />
                      <span>
                        Ưu đãi nâng cấp giảm trừ: còn{" "}
                        <GraceCountdown endsAt={graceWindowInfo.endsAt} />
                      </span>
                    </span>
                  )}

                  {graceWindowInfo && !graceWindowInfo.isActive && (
                    <span className="hall-active-bar__chip hall-active-bar__chip--muted">
                      <Info size={13} aria-hidden="true" />
                      <span>Đã qua 72h ưu đãi giảm trừ khi nâng gói</span>
                    </span>
                  )}

                  {scheduledChangePlan && scheduledChangeDateLabel && (
                    <span className="hall-active-bar__chip hall-active-bar__chip--scheduled">
                      <Clock size={13} aria-hidden="true" />
                      <span>
                        Dự kiến chuyển sang{" "}
                        <strong>
                          {getPlanFriendlyName(scheduledChangePlan)}
                        </strong>{" "}
                        từ {scheduledChangeDateLabel}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="hall-active-panel__actions">
              {onViewInvoice && (
                <button
                  type="button"
                  onClick={() => onViewInvoice(currentSub)}
                  className="hall-util-btn"
                >
                  <Receipt size={14} aria-hidden="true" />
                  <span>Xem hóa đơn</span>
                </button>
              )}

              {effectiveAutoRenew && onCancelAutoRenew && (
                <button
                  type="button"
                  onClick={onCancelAutoRenew}
                  className="hall-util-btn hall-util-btn--ok"
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Tự gia hạn: Bật</span>
                </button>
              )}

              {!effectiveAutoRenew && onEnableAutoRenew && (
                <button
                  type="button"
                  onClick={onEnableAutoRenew}
                  className="hall-util-btn"
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Tự gia hạn: Tắt</span>
                </button>
              )}

              {onCancelSubscription && (
                <button
                  type="button"
                  onClick={onCancelSubscription}
                  className="hall-util-btn hall-util-btn--danger"
                >
                  <XCircle size={14} aria-hidden="true" />
                  <span>Hủy gói</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ClearanceLevelPage;
