import React from "react";
import {
  Check,
  Award,
  GraduationCap,
  Crown,
  Gem,
  Wallet,
  Star,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { PremiumPlan, UserSubscriptionResponse } from "../../data/premiumDTOs";
import { UserProfileResponse } from "../../data/userDTOs";
import { WalletResponse } from "../../data/walletDTOs";
import "./rank-styles.css";

interface RankCardProps {
  plan: PremiumPlan;
  isCurrentPlan: boolean;
  currentSub: UserSubscriptionResponse | null;
  onWalletPayment: (planName: string) => void;
  onRequireLogin?: () => void;
  onPlanPreview?: (planName: string) => void;
  processing: boolean;
  isAuthenticated: boolean;
  walletData: WalletResponse | null;
  userProfile: UserProfileResponse | null;
  frameImage: string | null;
  fallbackAvatarUrl?: string;
  showStudentVerifyCta?: boolean;
  onStudentVerify?: () => void;
  targetLabel?: string;
  graceWindowInfo?: {
    endsAt: number;
    remainingMs: number;
    isActive: boolean;
    currentPlan: PremiumPlan;
  } | null;
}

const RankCard: React.FC<RankCardProps> = ({
  plan,
  isCurrentPlan,
  currentSub,
  onWalletPayment,
  onRequireLogin,
  onPlanPreview,
  processing,
  isAuthenticated,
  walletData,
  userProfile,
  frameImage,
  fallbackAvatarUrl,
  showStudentVerifyCta,
  onStudentVerify,
  targetLabel,
  graceWindowInfo,
}) => {
  const getPlanUpgradeOrder = (planType: PremiumPlan["planType"]) => {
    switch (planType) {
      case "FREE_TIER":
        return 0;
      case "STUDENT_PACK":
        return 1;
      case "PREMIUM_BASIC":
        return 2;
      case "PREMIUM_PLUS":
        return 3;
      case "RECRUITER_PRO":
        return 100;
      default:
        return 0;
    }
  };

  const getRecruiterTierClass = (name: string) => {
    if (name.includes("enterprise")) return "hall-rank-recruiter-enterprise";
    return "hall-rank-recruiter-business";
  };

  const getRecruiterTierIcon = (name: string) => {
    if (name.includes("enterprise")) return Crown;
    return Star;
  };

  const getRecruiterBadge = (name: string) => {
    if (name.includes("enterprise")) return "Doanh nghiệp";
    if (name.includes("plus")) return "Nâng cao";
    return "Nhà tuyển dụng";
  };

  const getTierClass = (planType: string) => {
    switch (planType) {
      case "FREE_TIER":
        return "hall-rank-bronze";
      case "STUDENT_PACK":
        return "hall-rank-silver";
      case "PREMIUM_BASIC":
        return "hall-rank-gold";
      case "PREMIUM_PLUS":
        return "hall-rank-diamond";
      case "RECRUITER_PRO":
        return getRecruiterTierClass(plan.name);
      default:
        return "";
    }
  };

  const getTierIcon = (planType: string) => {
    switch (planType) {
      case "FREE_TIER":
        return Award;
      case "STUDENT_PACK":
        return GraduationCap;
      case "PREMIUM_BASIC":
        return Crown;
      case "PREMIUM_PLUS":
        return Gem;
      case "RECRUITER_PRO":
        return getRecruiterTierIcon(plan.name);
      default:
        return Award;
    }
  };

  const getTierBadge = (planType: string) => {
    switch (planType) {
      case "FREE_TIER":
        return "Tiêu chuẩn";
      case "STUDENT_PACK":
        return "Sinh viên";
      case "PREMIUM_BASIC":
        return "Nâng cao";
      case "PREMIUM_PLUS":
        return "Chuyên gia";
      case "RECRUITER_PRO":
        return getRecruiterBadge(plan.name);
      default:
        return plan.displayName || "Gói dịch vụ";
    }
  };

  const getOriginalName = (planType: string) => {
    switch (planType) {
      case "FREE_TIER":
        return "Miễn phí";
      case "STUDENT_PACK":
        return "Gói Sinh Viên";
      case "PREMIUM_BASIC":
        return "Kỹ Năng+";
      case "PREMIUM_PLUS":
        return "Cố Vấn Pro";
      case "RECRUITER_PRO":
        return plan.displayName;
      default:
        return plan.displayName;
    }
  };

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return num.toLocaleString("vi-VN");
  };

  const parseFeatures = (featuresString: string): string[] => {
    try {
      return JSON.parse(featuresString);
    } catch {
      return featuresString.split(",").map((f) => f.trim());
    }
  };

  const IconComponent = getTierIcon(plan.planType);
  const tierClass = getTierClass(plan.planType);
  const features = parseFeatures(plan.features);
  const isFreeTier = plan.planType === "FREE_TIER";
  const numericPrice = parseFloat(plan.price);
  const currentPlanPrice = parseFloat(
    graceWindowInfo?.currentPlan.price ?? "0",
  );
  const currentPlanOrder = getPlanUpgradeOrder(
    graceWindowInfo?.currentPlan.planType ?? "FREE_TIER",
  );
  const targetPlanOrder = getPlanUpgradeOrder(plan.planType);
  const isEligibleUpgradeTarget = Boolean(
    graceWindowInfo?.isActive &&
    !isCurrentPlan &&
    !isFreeTier &&
    (targetPlanOrder > currentPlanOrder ||
      (targetPlanOrder === currentPlanOrder &&
        numericPrice > currentPlanPrice)),
  );
  const isScheduledTarget = Boolean(
    !isCurrentPlan &&
    currentSub?.scheduledChangePlan?.id &&
    currentSub.scheduledChangePlan.id === plan.id,
  );

  const handleWalletAction = () => {
    if (!isAuthenticated) {
      if (onRequireLogin) {
        onRequireLogin();
        return;
      }
    }

    onWalletPayment(plan.name);
  };

  const avatarSrc = userProfile?.avatarMediaUrl || fallbackAvatarUrl;

  return (
    <article
      className={`hall-rank-card ${tierClass} ${isCurrentPlan ? "active" : ""}`}
    >
      {/* Top-right single corner pill */}
      {isCurrentPlan ? (
        <div className="hall-tag hall-tag-current">Đang sử dụng</div>
      ) : plan.planType === "PREMIUM_BASIC" ? (
        <div className="hall-tag hall-tag-popular">Phổ biến</div>
      ) : plan.planType === "STUDENT_PACK" ? (
        <div className="hall-tag hall-tag-student">Ưu đãi SV</div>
      ) : isEligibleUpgradeTarget ? (
        <div className="hall-tag hall-tag-discount">
          <Sparkles size={10} aria-hidden="true" />
          <span>Giảm trừ 72h</span>
        </div>
      ) : null}

      {/* Uniform Card Header */}
      <div className="hall-card-header">
        <div className="hall-avatar-mini">
          <div className="hall-aura" aria-hidden="true" />
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt="Avatar khung gói"
              className="hall-avatar-img"
            />
          ) : (
            <div className="hall-avatar-fallback">
              <IconComponent size={20} />
            </div>
          )}
          {frameImage && (
            <img
              src={frameImage}
              alt=""
              aria-hidden="true"
              className="hall-frame-img"
            />
          )}
        </div>

        <div className="hall-card-title-group">
          <span className="hall-rank-badge">{getTierBadge(plan.planType)}</span>
          <h2 className="hall-rank-name-original">
            {getOriginalName(plan.planType)}
          </h2>
        </div>
      </div>

      {/* Uniform 2-Line Description */}
      <p className="hall-description" title={plan.description}>
        {plan.description}
      </p>

      {/* Uniform Single-Row Price */}
      <div className="hall-price-row">
        <span className="hall-price-amount">
          {numericPrice === 0 ? "Miễn phí" : formatPrice(plan.price)}
        </span>
        {numericPrice > 0 && (
          <span className="hall-price-unit">
            ₫
            {plan.durationMonths > 120
              ? " / vĩnh viễn"
              : plan.durationMonths === 1
                ? " / tháng"
                : ` / ${plan.durationMonths} tháng`}
          </span>
        )}
      </div>

      {/* Divider + Features (flex: 1 keeps bottom CTAs perfectly aligned across all 4 cards) */}
      <div className="hall-features-divider" />
      <ul
        className="hall-features"
        aria-label={`Quyền lợi ${getOriginalName(plan.planType)}`}
      >
        {features.map((feature, idx) => (
          <li key={idx} className="hall-feature-item">
            <span className="hall-feature-icon-wrapper" aria-hidden="true">
              <Check size={12} className="hall-feature-icon" />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Uniform Bottom CTA Footer */}
      <div className="hall-cta-footer">
        {isFreeTier ? (
          <button type="button" className="hall-btn hall-btn--muted" disabled>
            {isCurrentPlan ? "Gói hiện tại" : "Mặc định miễn phí"}
          </button>
        ) : isCurrentPlan ? (
          <button
            type="button"
            className="hall-btn hall-btn--active-state"
            disabled
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>Gói đang sử dụng</span>
          </button>
        ) : showStudentVerifyCta ? (
          <div className="hall-student-cta-group">
            <button
              type="button"
              className="hall-btn hall-btn-student-verify"
              onClick={onStudentVerify}
              disabled={!onStudentVerify}
            >
              <GraduationCap size={15} aria-hidden="true" />
              <span>Xác thực sinh viên</span>
            </button>
            <button
              type="button"
              className="hall-sub-link"
              onClick={handleWalletAction}
              disabled={processing || isScheduledTarget}
            >
              Hoặc tiếp tục thanh toán ví
            </button>
          </div>
        ) : isAuthenticated && walletData ? (
          <button
            type="button"
            className="hall-btn hall-btn--primary"
            onClick={handleWalletAction}
            onMouseEnter={() => onPlanPreview?.(plan.name)}
            onFocus={() => onPlanPreview?.(plan.name)}
            disabled={processing || isScheduledTarget}
          >
            <Wallet size={15} aria-hidden="true" />
            <span>
              {isScheduledTarget
                ? "Đã lên lịch"
                : targetLabel || "Thanh toán ví"}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="hall-btn hall-btn--primary"
            onClick={handleWalletAction}
            disabled={processing || isScheduledTarget}
          >
            <span>
              {isScheduledTarget
                ? "Đã lên lịch"
                : !isAuthenticated
                  ? "Đăng nhập để nâng cấp"
                  : targetLabel || "Nâng cấp ngay"}
            </span>
          </button>
        )}
      </div>
    </article>
  );
};

export default RankCard;
