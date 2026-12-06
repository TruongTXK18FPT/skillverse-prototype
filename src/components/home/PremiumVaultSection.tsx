import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Check, Sparkles, LockOpen } from "lucide-react";
import { premiumService } from "../../services/premiumService";
import { PremiumPlan } from "../../data/premiumDTOs";
import { useAuth } from "../../context/AuthContext";
import premiumLogo from "../../assets/award/premium.png";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./PremiumVaultSection.css";

type DoorState = "closed" | "opening" | "open";

const DOOR_ANIMATION_MS = 620;
const STUDENT_PLAN_TYPES_IN_ORDER: PremiumPlan["planType"][] = [
  "STUDENT_PACK",
  "PREMIUM_BASIC",
  "PREMIUM_PLUS",
];

const PremiumVaultSection = () => {
  const { user, isAuthenticated } = useAuth();
  const [premiumPlans, setPremiumPlans] = useState<PremiumPlan[]>([]);
  const [loadingPremiumPlans, setLoadingPremiumPlans] = useState(false);
  const [doorState, setDoorState] = useState<DoorState>("closed");

  const roleNames = useMemo(
    () => (user?.roles || []).map((role) => String(role).toUpperCase()),
    [user?.roles],
  );

  const isBusinessViewer =
    isAuthenticated &&
    (roleNames.includes("RECRUITER") || roleNames.includes("BUSINESS"));

  const isStudentOrGuestViewer =
    !isAuthenticated ||
    roleNames.includes("USER") ||
    roleNames.includes("LEARNER");

  const canViewVault = isBusinessViewer || isStudentOrGuestViewer;

  const openVault = () => {
    if (doorState !== "closed") {
      return;
    }

    setDoorState("opening");
    window.setTimeout(() => {
      setDoorState("open");
    }, DOOR_ANIMATION_MS);
  };

  const filteredPremiumPlans = useMemo(() => {
    if (!canViewVault) {
      return [];
    }

    const activePlans = premiumPlans.filter(
      (plan) => plan.isActive && plan.planType !== "FREE_TIER",
    );

    if (isBusinessViewer) {
      return activePlans
        .filter((plan) => {
          const targetRole = String(plan.targetRole || "").toUpperCase();
          return (
            plan.planType === "RECRUITER_PRO" ||
            targetRole === "RECRUITER" ||
            targetRole === "BUSINESS"
          );
        })
        .slice(0, 3);
    }

    if (isStudentOrGuestViewer) {
      const personalPlans = activePlans.filter((plan) => {
        const targetRole = String(plan.targetRole || "").toUpperCase();
        return (
          plan.planType !== "RECRUITER_PRO" &&
          targetRole !== "RECRUITER" &&
          targetRole !== "BUSINESS"
        );
      });

      const orderedPersonalPlans = STUDENT_PLAN_TYPES_IN_ORDER.map((planType) =>
        personalPlans.find((plan) => plan.planType === planType),
      ).filter((plan): plan is PremiumPlan => Boolean(plan));

      const remainingPersonalPlans = personalPlans.filter(
        (plan) => !orderedPersonalPlans.some((ordered) => ordered.id === plan.id),
      );

      return [...orderedPersonalPlans, ...remainingPersonalPlans].slice(0, 3);
    }

    return [];
  }, [
    premiumPlans,
    isBusinessViewer,
    isStudentOrGuestViewer,
    canViewVault,
  ]);

  const parsePlanFeatures = (features: string): string[] => {
    if (!features) return [];

    try {
      const parsed = JSON.parse(features);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean).slice(0, 4);
      }
    } catch {
      // Fallback string splitting for plain text feature lists
    }

    return features
      .replace(/[\]"]+/g, "")
      .split(/\n|,|;/)
      .map((item) => item.trim().replace(/^[-*\s]+/, ""))
      .filter(Boolean)
      .slice(0, 4);
  };

  const formatPlanPrice = (price: string) => {
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice)) {
      return price;
    }
    return `${numericPrice.toLocaleString("vi-VN")} đ`;
  };

  useEffect(() => {
    if (!canViewVault) {
      setPremiumPlans([]);
      setLoadingPremiumPlans(false);
      return;
    }

    let isCancelled = false;

    const fetchPremiumPlans = async () => {
      try {
        setLoadingPremiumPlans(true);
        const plans = await premiumService.getPremiumPlans(false);
        if (!isCancelled) {
          setPremiumPlans(plans);
        }
      } catch (error) {
        console.error("Failed to fetch premium plans for premium vault", error);
      } finally {
        if (!isCancelled) {
          setLoadingPremiumPlans(false);
        }
      }
    };

    fetchPremiumPlans();

    return () => {
      isCancelled = true;
    };
  }, [canViewVault]);

  if (!canViewVault) {
    return null;
  }

  return (
    <section
      className={`premium-vault-section premium-vault--${doorState}`}
      id="bang-gia-premium"
      aria-labelledby="premium-vault-heading"
    >
      <div className="premium-vault-ambient" aria-hidden="true"></div>

      {/* Section Top Heading Outside Vault Frame */}
      <div className="section-container premium-vault-outer-intro">
        <SectionHeaderHUD
          id="premium-vault-heading"
          indexLabel="06"
          eyebrow="ĐẶC QUYỀN HỘI VIÊN AI"
          titlePrefix="Mở Khóa Sức Mạnh"
          titleHighlight="SkillVerse Premium"
          imageIconSrc={premiumLogo}
          imageIconAlt="Biểu tượng SkillVerse Premium"
          imageFrameless={true}
        />
      </div>

      {/* Harmonized Cosmic Vault Stage */}
      <div className="section-container premium-vault-stage-box">
        <div className="premium-vault-doors" aria-hidden="true">
          <div className="premium-vault-door premium-vault-door--left">
            <span className="premium-vault-door-label">
              MOTHERSHIP VAULT • CLEARANCE READY
            </span>
          </div>
          <div className="premium-vault-door premium-vault-door--right"></div>
        </div>

        <div
          className="premium-vault-lock-layer"
          aria-hidden={doorState === "open"}
        >
          <div className="premium-vault-teaser-card">
            <p className="premium-vault-tease">
              HÀNH TRÌNH BỨT TỐC SỰ NGHIỆP BẮT ĐẦU TẠI ĐÂY
            </p>
            <p className="premium-vault-tease-sub">
              Chạm để mở khóa bảng giá đặc quyền SkillVerse Premium
            </p>
            <div className="premium-vault-teaser-meter" aria-hidden="true">
              <span></span>
            </div>
          </div>

          <button
            type="button"
            className="premium-vault-lock-button"
            onClick={openVault}
            disabled={doorState !== "closed"}
            aria-label="Mở khóa bảng giá SkillVerse Premium"
          >
            <span className="premium-vault-lock-ring"></span>
            <LockOpen size={24} className="premium-vault-unlock-icon" />
          </button>
        </div>

        <div className="premium-vault-content">
          <div className="premium-vault-header">
            <p className="premium-vault-manifesto">
              <Sparkles className="premium-vault-heading-icon" size={20} />
              <span>
                Chọn gói đồng hành phù hợp nhất với tốc độ phát triển của bạn
              </span>
            </p>
          </div>

          <div className="premium-vault-grid">
            {loadingPremiumPlans && (
              <div className="premium-vault-state">
                Đang đồng bộ dữ liệu bảng giá SkillVerse Premium...
              </div>
            )}

            {!loadingPremiumPlans && filteredPremiumPlans.length === 0 && (
              <div className="premium-vault-state">
                Hiện chưa có gói phù hợp cho vai trò này.
              </div>
            )}

            {!loadingPremiumPlans &&
              filteredPremiumPlans.map((plan, idx) => {
                const isPopular =
                  plan.planType === "PREMIUM_BASIC" ||
                  (filteredPremiumPlans.length === 3 && idx === 1);

                return (
                  <article
                    className={`premium-vault-card ${isPopular ? "is-popular" : ""}`}
                    key={plan.id}
                  >
                    {isPopular && (
                      <span className="premium-vault-popular-ribbon">
                        ĐƯỢC CHỌN NHIỀU NHẤT
                      </span>
                    )}

                    <div className="premium-vault-card-top">
                      <div>
                        <p className="premium-vault-plan-type">
                          {plan.planType.replace(/_/g, " ")}
                        </p>
                        <h3 className="premium-vault-plan-name">
                          {plan.displayName}
                        </h3>
                      </div>
                      <Sparkles size={20} className="premium-vault-plan-icon" />
                    </div>

                    <div className="premium-vault-price-block">
                      <p className="premium-vault-plan-price">
                        {formatPlanPrice(plan.price)}
                      </p>
                      <p className="premium-vault-plan-duration">
                        Chu kỳ {plan.durationMonths} tháng truy cập trọn vẹn
                      </p>
                    </div>

                    <ul className="premium-vault-features">
                      {parsePlanFeatures(plan.features).map((feature, fIdx) => (
                        <li key={`${plan.id}-${fIdx}`}>
                          <Check size={15} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      className={`premium-vault-cta ${isPopular ? "popular-cta" : ""}`}
                      to="/premium"
                    >
                      <span>Kích Hoạt Gói Này</span>
                      <ChevronRight size={16} />
                    </Link>
                  </article>
                );
              })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PremiumVaultSection;
