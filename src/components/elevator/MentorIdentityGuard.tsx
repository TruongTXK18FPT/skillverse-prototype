import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyMentorProfile } from "../../services/mentorProfileService";
import MissingCccdModal from "./MissingCccdModal";
import MentorBrandOnboardingModal from "./MentorBrandOnboardingModal";

const BRAND_REMIND_KEY = "sv_mentor_brand_onboarding_dismissed";

const MentorIdentityGuard: React.FC = () => {
  const { user, isAuthenticated, logout, updateUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const checkedUserIdRef = useRef<number | null>(null);
  const [dismissedThisSession, setDismissedThisSession] = useState<boolean>(
    () => sessionStorage.getItem(BRAND_REMIND_KEY) === "1",
  );

  // Don't show onboarding/verification modals on auth routes
  const publicRoutes = ["/login", "/register", "/verify-otp"];
  const isPublicRoute = publicRoutes.some((route) =>
    location.pathname.startsWith(route),
  );

  const isMentor = Boolean(
    user &&
      (Array.isArray(user.roles)
        ? user.roles.includes("MENTOR")
        : user.roles === "MENTOR" || user.primaryRole === "MENTOR"),
  );

  // Reset guard tracking when user switches or logs out
  useEffect(() => {
    if (!user?.id) {
      checkedUserIdRef.current = null;
      sessionStorage.removeItem(BRAND_REMIND_KEY);
      setDismissedThisSession(false);
    }
  }, [user?.id]);

  // Only fetch MentorProfile if session is missing identityVerified or brandSetupCompleted
  useEffect(() => {
    if (!isAuthenticated || !user || !isMentor || isPublicRoute) {
      return;
    }
    const missingFlags =
      typeof user.identityVerified !== "boolean" ||
      typeof user.brandSetupCompleted !== "boolean";
    if (!missingFlags || checkedUserIdRef.current === user.id) {
      return;
    }

    checkedUserIdRef.current = user.id;
    let cancelled = false;

    getMyMentorProfile()
      .then((profile) => {
        if (cancelled) return;
        const verified = Boolean(profile.identityVerified);
        const brandDone = Boolean(profile.brandSetupCompleted);
        if (
          user.identityVerified !== verified ||
          user.brandSetupCompleted !== brandDone
        ) {
          updateUser({
            identityVerified: verified,
            brandSetupCompleted: brandDone,
          });
        }
      })
      .catch(() => {
        // Keep current auth state on transient error
      });

    return () => {
      cancelled = true;
    };
  }, [
    isAuthenticated,
    user,
    isMentor,
    isPublicRoute,
    updateUser,
  ]);

  if (!isAuthenticated || !user || isPublicRoute || !isMentor) {
    return null;
  }

  const needsIdentityVerification = user.identityVerified === false;
  const isAlreadyInBrandStudio = location.pathname.startsWith(
    "/mentor/brand-studio",
  );

  // Step 2 after CCCD approved: prompt Mentor to build their Personal Brand Landing Page
  const needsBrandOnboarding =
    user.identityVerified === true &&
    user.brandSetupCompleted === false &&
    !isAlreadyInBrandStudio &&
    !dismissedThisSession;

  const handleCccdSuccess = async () => {
    try {
      const profile = await getMyMentorProfile();
      updateUser({
        identityVerified: Boolean(profile.identityVerified),
        brandSetupCompleted: Boolean(profile.brandSetupCompleted),
      });
    } catch {
      // Fallback: keep current state
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(BRAND_REMIND_KEY);
    logout();
  };

  const handleStartBrandSetup = () => {
    setDismissedThisSession(true);
    sessionStorage.setItem(BRAND_REMIND_KEY, "1");
    navigate("/mentor/brand-studio");
  };

  const handleRemindLater = () => {
    setDismissedThisSession(true);
    sessionStorage.setItem(BRAND_REMIND_KEY, "1");
  };

  return (
    <>
      <MissingCccdModal
        isOpen={needsIdentityVerification}
        onSuccess={handleCccdSuccess}
        onLogout={handleLogout}
      />

      <MentorBrandOnboardingModal
        isOpen={needsBrandOnboarding}
        mentorName={user.fullName}
        onStartSetup={handleStartBrandSetup}
        onRemindLater={handleRemindLater}
      />
    </>
  );
};

export default MentorIdentityGuard;
