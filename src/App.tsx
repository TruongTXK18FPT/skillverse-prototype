import { lazy, Suspense, useEffect, useMemo, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { MeowlSkinProvider } from "./context/MeowlSkinContext";
import { MeowlStateProvider } from "./context/MeowlStateContext";
import { UserProgressionProvider } from "./context/UserProgressionContext";
import { ConfirmDialogProvider } from "./context/ConfirmDialogContext";
import { ChatSettingsProvider } from "./context/ChatSettingsContext";
import { ToastProvider } from "./context/ToastContext";
import {
  AuthenticatedRoute,
  MentorRoute,
  AdminRoute,
  RecruiterRoute,
  PremiumAccessRoute,
  StudentOnlyRoute,
} from "./components/shared/ProtectedRoute";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import HomePage from "./pages/main/HomePage";
// import CoinWallet from './pages/main/CoinWallet'; // Replaced by MyWalletCosmic
import NotFoundPage from "./pages/notfound/NotFoundPage";
// Mentor pages - organized in /pages/mentor/
import { CourseManagementProvider } from "./context/mentor/CourseManagementContext";
import { MentorNoticeProvider } from "./context/mentor/MentorNoticeContext";
import "./styles/App.css";
import ScrollToTop from "./components/scroll/ScrollToTop";
import MeowlBubbleNotification from "./components/meowl/MeowlBubbleNotification";
import MeowlPetWrapper from "./components/meowl-pet/MeowlPetWrapper";
import QuestDrawerModal from "./components/gamification/QuestDrawerModal";
import LevelUpToastModal from "./components/gamification/LevelUpToastModal";
import MentorIdentityGuard from "./components/elevator/MentorIdentityGuard";
import { useDisableNumberInputWheel } from "./hooks/useDisableNumberInputWheel";
import { usePresenceHeartbeat } from "./hooks/usePresenceHeartbeat";
import GoogleOAuthRouteWrapper from "./components/auth/GoogleOAuthRouteWrapper";
import MeowlKuruLoader from "./components/kuru-loader/MeowlKuruLoader";

// Route-level code splitting (lazy chunks) - keeps initial JS small for LCP/FCP
const DashboardPage = lazy(() => import("./pages/navbar/DashboardPage"));
const CoursesPage = lazy(() => import("./pages/navbar/CoursesPage"));
const MentorshipPage = lazy(() => import("./pages/navbar/MentorshipPage"));
const CommunityHUD = lazy(() => import("./components/community-hud/CommunityHUD"));
const PostDetailPage = lazy(() => import("./pages/community/PostDetailPage"));
const CommunityDashboardPage = lazy(() => import("./pages/community/CommunityDashboardPage"));
const BroadcastForm = lazy(() => import("./components/community-hud/BroadcastForm"));
const JobsPage = lazy(() => import("./pages/navbar/JobsPage"));
const CareerChatPage = lazy(() => import("./pages/navbar/CareerChatPage"));
const CareerChatLanding = lazy(() => import("./pages/navbar/CareerChatLanding"));
const ExpertChatPage = lazy(() => import("./pages/navbar/ExpertChatPage"));
const Gamification = lazy(() => import("./pages/navbar/Gamification"));
const TacticalDossierPortfolio = lazy(() => import("./components/portfolio-hud/TacticalDossierPortfolio"));
const DossierCreatePortfolioPage = lazy(() => import("./components/portfolio-hud/DossierCreatePortfolioPage"));
const DataCompilerPreview = lazy(() => import("./components/portfolio-hud/DataCompilerPreview"));
const CVBuilderPage = lazy(() => import("./pages/portfolio/CVBuilderPage"));
const ElevatorLoginPage = lazy(() => import("./pages/auth/ElevatorLoginPage"));
const ElevatorPersonalRegisterPage = lazy(() => import("./pages/auth/ElevatorPersonalRegisterPage"));
const ElevatorBusinessRegisterPage = lazy(() => import("./pages/auth/ElevatorBusinessRegisterPage"));
const ElevatorMentorRegisterPage = lazy(() => import("./pages/auth/ElevatorMentorRegisterPage"));
const ChooseRolePage = lazy(() => import("./pages/auth/ChooseRolePage"));
const VerifyPage = lazy(() => import("./pages/auth/VerifyPage"));
const AlreadyAuthenticatedWarning = lazy(() => import("./pages/auth/AlreadyAuthenticatedWarning"));
const ElevatorForgotPasswordPage = lazy(() => import("./pages/auth/ElevatorForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage"));
const SetPasswordPage = lazy(() => import("./pages/settings/SetPasswordPage"));
const ChangePasswordPage = lazy(() => import("./pages/settings/ChangePasswordPage"));
const Transactional = lazy(() => import("./pages/payment/Transactional"));
const PremiumPageCosmic = lazy(() => import("./pages/payment/PremiumPageCosmic"));
const StudentVerificationPage = lazy(() => import("./pages/payment/StudentVerificationPage"));
const MyWalletCosmic = lazy(() => import("./pages/my-wallet/MyWalletCosmic"));
const UnauthorizedPage = lazy(() => import("./pages/UnauthorizedPage"));
const ReportUserPage = lazy(() =>
  import("./components/report").then((m) => ({ default: m.ReportUserPage })),
);
const MyReportsPage = lazy(() =>
  import("./components/report").then((m) => ({ default: m.MyReportsPage })),
);
const TermOfService = lazy(() => import("./pages/footer/TermOfService"));
const PrivacyPolicy = lazy(() => import("./pages/footer/Privacy&Policy"));
const HelpCenter = lazy(() => import("./pages/footer/HelpCenter"));
const BusinessPage = lazy(() => import("./pages/main/BusinessPage"));
const MentorDashboard = lazy(() => import("./pages/mentor/MentorDashboard"));
const MentorBrandPage = lazy(() => import("./pages/mentor/MentorBrandPage"));
const MentorBrandStudio = lazy(() => import("./pages/mentor/MentorBrandStudio"));
const SkillVerificationDetailPage = lazy(() => import("./pages/mentor/SkillVerificationDetailPage"));
const StudentSkillVerificationPage = lazy(() => import("./pages/student/StudentSkillVerificationPage"));
const AllBadgesPage = lazy(() => import("./pages/mentor/AllBadgesPage"));
const MentorGradingPage = lazy(() => import("./pages/mentor/MentorGradingPage"));
const MentorRoadmapWorkspacePage = lazy(() => import("./pages/mentor/MentorRoadmapWorkspacePage"));
const CourseCreationPage = lazy(() => import("./pages/mentor/course-builder/CourseCreationPage"));
const AdminPage = lazy(() => import("./pages/main/AdminPage"));
const AdminSecurityPage = lazy(() => import("./pages/admin/AdminSecurityPage"));
const AdminAiGradingDashboard = lazy(() => import("./pages/admin/AdminAiGradingDashboard"));
const AdminAiKnowledgeDashboard = lazy(() => import("./pages/admin/AdminAiKnowledgeDashboard"));
const AdminCoursePreviewPage = lazy(() => import("./pages/admin/AdminCoursePreviewPage"));
const AiRoadmapPage = lazy(() => import("./pages/roadmap/AiRoadmapPage"));
const RoadmapDetailPage = lazy(() => import("./pages/roadmap/RoadmapDetailPage"));
const StudentRoadmapWorkspacePage = lazy(() => import("./pages/roadmap/StudentRoadmapWorkspacePage"));
const StudyPlannerPage = lazy(() => import("./pages/study-planner/StudyPlannerPage"));
const GSJJourneyPage = lazy(() => import("./pages/journey/GSJJourneyPage"));
const JourneyCreatePage = lazy(() => import("./pages/journey/JourneyCreatePage"));
const CourseDetailPage = lazy(() => import("./pages/navbar/CourseDetailPage"));
const CourseLearningPage = lazy(() => import("./pages/navbar/CourseLearningPage"));
const AssignmentPage = lazy(() => import("./pages/navbar/AssignmentPage"));
const QuizAttemptPage = lazy(() => import("./pages/quiz/QuizAttemptPage"));
const ProfilePageCosmic = lazy(() => import("./pages/profile/ProfilePageCosmic"));
const MentorProfilePage = lazy(() => import("./pages/mentor/MentorProfilePage"));
const RecruiterProfilePage = lazy(() => import("./pages/business/RecruiterProfilePage"));
const RecruiterPublicProfilePage = lazy(() => import("./pages/business/RecruiterPublicProfilePage"));
const ProfileRouter = lazy(() => import("./components/shared/ProfileRouter"));
const LearningReportPage = lazy(() => import("./pages/user/LearningReportPage"));
const JobLabPage = lazy(() => import("./pages/user/JobLabPage"));
const ExploreMapPage = lazy(() => import("./pages/ExploreMapPage"));
const TeamMemberPortfolioPage = lazy(() => import("./pages/team/TeamMemberPortfolioPage"));
const NotificationPage = lazy(() => import("./pages/NotificationPage"));
const MessengerPage = lazy(() => import("./pages/navbar/MessengerPage"));
const UserBookingsPage = lazy(() => import("./pages/user/UserBookingsPage"));
const BookingDetailPage = lazy(() => import("./pages/booking/BookingDetailPage"));
const TicTacToeGame = lazy(() => import("./components/game/tic-tac-toe/TicTacToeGame"));
const MeowlAdventure = lazy(() => import("./components/game/meowl-adventure/MeowlAdventure"));
const ContractDetailPage = lazy(() => import("./components/contract/ContractDetailPage"));
const ContractForm = lazy(() => import("./components/contract/ContractForm"));
const ContractSignPage = lazy(() => import("./components/contract/ContractSignPage"));
const MyContractsPage = lazy(() => import("./pages/user/MyContractsPage"));
const ContractManagementPage = lazy(() => import("./pages/business/ContractManagementPage"));
const FateDetailPage = lazy(() => import("./components/jobs-odyssey/FateDetailPage"));
const GigDetailPage = lazy(() => import("./components/jobs-odyssey/GigDetailPage"));
const MeowlSkinShopPage = lazy(() => import("./pages/shop/MeowlSkinShopPage"));
const UserGuidePage = lazy(() => import("./pages/user-guide/UserGuidePage"));
const PlatformReviewsPage = lazy(() => import("./pages/reviews/PlatformReviewsPage"));
const Certificate = lazy(() => import("./components/certificate/Certificate"));

const CertificateVerifyPage = lazy(
  () => import("./components/certificate/CertificateVerifyPage"),
);

const RouteFallback = () => (
  <div
    className="loading-container"
    style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}
  >
    <MeowlKuruLoader size="small" text="Loading..." />
  </div>
);

type GtagFn = (command: string, eventName: string, params?: Record<string, unknown>) => void;

const AppContents = () => {
  const location = useLocation();
  usePresenceHeartbeat();

  // Stable random positions: computed once, never re-randomized on re-render (avoids layout/paint jank)
  const dustParticles = useMemo(
    () =>
      Array.from({ length: 40 }, () => ({
        left: `${Math.random() * 95}%`,
        top: `${Math.random() * 95}%`,
        animationDelay: `${Math.random() * 10}s`,
        animationDuration: `${20 + Math.random() * 15}s`,
      })),
    [],
  );

  // Google Analytics (existing gtag in index.html): send page_view on SPA navigations.
  // The initial page_view is already sent by gtag('config'), so skip the first render.
  const isFirstPageView = useRef(true);
  useEffect(() => {
    if (isFirstPageView.current) {
      isFirstPageView.current = false;
      return;
    }
    const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
    gtag?.("event", "page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);
  // Determine if header is hidden
  const isHeaderHidden =
    fullScreenRoutes.has(location.pathname) ||
    isCertificateRoute(location.pathname) ||
    isCourseLearningRoute(location.pathname) ||
    isAssignmentRoute(location.pathname) ||
    isQuizAttemptRoute(location.pathname) ||
    isRoadmapWorkspaceRoute(location.pathname);

  return (
    <div
      className={`app-container ${isHeaderHidden ? "app-container--no-header-offset" : ""}`}
    >
      <MentorIdentityGuard />
      <ScrollToTop />
      <HeaderVisibilityWrapper />
      <div className="app__galaxy-bg">
        <div className="cosmic-dust">
          {dustParticles.map((style, i) => (
            <div key={i} className="dust-particle" style={style} />
          ))}
        </div>
        <main>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<Navigate to="/" replace />} />
              <Route path="/team/:slug" element={<TeamMemberPortfolioPage />} />
              <Route path="/user-guide" element={<UserGuidePage />} />
              <Route path="/reviews" element={<PlatformReviewsPage />} />
              <Route
                path="/notifications"
                element={
                  <AuthenticatedRoute>
                    <NotificationPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <AuthenticatedRoute>
                    <MessengerPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <StudentOnlyRoute>
                    <UserBookingsPage />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/bookings/:bookingId"
                element={
                  <AuthenticatedRoute>
                    <BookingDetailPage />
                  </AuthenticatedRoute>
                }
              />
              <Route path="/explore" element={<ExploreMapPage />} />
              <Route
                path="/dashboard"
                element={
                  <StudentOnlyRoute>
                    <DashboardPage />
                  </StudentOnlyRoute>
                }
              />
              <Route path="/courses" element={<CoursesPage />} />
              <Route
                path="/roadmap"
                element={
                  <StudentOnlyRoute>
                    <AiRoadmapPage />
                  </StudentOnlyRoute>
                }
              />
              <Route path="/journey" element={<GSJJourneyPage />} />
              <Route path="/journey/create" element={
                <AuthenticatedRoute>
                  <JourneyCreatePage />
                </AuthenticatedRoute>
              } />
              <Route
                path="/roadmap/:id"
                element={
                  <StudentOnlyRoute>
                    <RoadmapDetailPage />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/roadmap/:id/workspace"
                element={
                  <StudentOnlyRoute>
                    <StudentRoadmapWorkspacePage />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/study-planner"
                element={
                  <StudentOnlyRoute>
                    <StudyPlannerPage />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/learning-report"
                element={
                  <StudentOnlyRoute>
                    <LearningReportPage />
                  </StudentOnlyRoute>
                }
              />
              <Route path="/mentorship" element={<MentorshipPage />} />
              <Route path="/mentors/:slug" element={<MentorBrandPage />} />
              <Route
                path="/mentors/:mentorId/verified-skills/:skillName"
                element={<SkillVerificationDetailPage />}
              />
              <Route
                path="/students/:userId/verified-skills/:skillName"
                element={<SkillVerificationDetailPage />}
              />
              <Route
                path="/my-skill-verification"
                element={
                  <StudentOnlyRoute>
                    <StudentSkillVerificationPage />
                  </StudentOnlyRoute>
                }
              />
              <Route path="/community" element={<CommunityHUD />} />
              <Route path="/community/:id" element={<PostDetailPage />} />
              <Route path="/community/create" element={
                <AuthenticatedRoute>
                  <BroadcastForm />
                </AuthenticatedRoute>
              } />
              <Route
                path="/community/manage"
                element={
                  <AuthenticatedRoute>
                    <CommunityDashboardPage />
                  </AuthenticatedRoute>
                }
              />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:jobId" element={<FateDetailPage />} />
              <Route
                path="/short-term-jobs/:jobId/view"
                element={<GigDetailPage />}
              />
              <Route
                path="/chatbot"
                element={
                  <StudentOnlyRoute>
                    <CareerChatLanding />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/chatbot/general"
                element={
                  <StudentOnlyRoute>
                    <CareerChatPage />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/chatbot/expert"
                element={
                  <StudentOnlyRoute>
                    <ExpertChatPage />
                  </StudentOnlyRoute>
                }
              />
              <Route path="/gamification" element={<Gamification />} />
              <Route
                path="/gamification/tic-tac-toe"
                element={<TicTacToeGame />}
              />
              <Route
                path="/gamification/meowl-adventure"
                element={<MeowlAdventure />}
              />
              <Route
                path="/portfolio"
                element={<TacticalDossierPortfolio />}
              />
              <Route
                path="/portfolio/create"
                element={
                  <AuthenticatedRoute>
                    <DossierCreatePortfolioPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/portfolio/:slug"
                element={<TacticalDossierPortfolio />}
              />
              <Route
                path="/cv"
                element={
                  <StudentOnlyRoute>
                    <DataCompilerPreview />
                  </StudentOnlyRoute>
                }
              />{" "}
              {/* ACTIVE - Mothership Theme */}
              <Route
                path="/cv/builder"
                element={
                  <AuthenticatedRoute>
                    <CVBuilderPage />
                  </AuthenticatedRoute>
                }
              />{" "}
              {/* CV Builder - Manual Edit */}
              <Route
                path="/certificate/:id"
                element={
                  <StudentOnlyRoute>
                    <Certificate />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/certificate/verify/:serial"
                element={<CertificateVerifyPage />}
              />
              <Route path="/login" element={<GoogleOAuthRouteWrapper>
                <ElevatorLoginPage />
              </GoogleOAuthRouteWrapper>} />
              <Route
                path="/auth-warning"
                element={<AlreadyAuthenticatedWarning />}
              />
              <Route path="/choose-role" element={<ChooseRolePage />} />
              <Route
                path="/register"
                element={<GoogleOAuthRouteWrapper>
                  <ElevatorPersonalRegisterPage />
                </GoogleOAuthRouteWrapper>}
              />
              <Route
                path="/register/business"
                element={<GoogleOAuthRouteWrapper>
                  <ElevatorBusinessRegisterPage />
                </GoogleOAuthRouteWrapper>}
              />
              <Route
                path="/register/mentor"
                element={<GoogleOAuthRouteWrapper>
                  <ElevatorMentorRegisterPage />
                </GoogleOAuthRouteWrapper>}
              />
              <Route path="/verify-otp" element={<VerifyPage />} />
              <Route
                path="/forgot-password"
                element={<ElevatorForgotPasswordPage />}
              />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/set-password" element={
                <AuthenticatedRoute>
                  <SetPasswordPage />
                </AuthenticatedRoute>
              } />
              <Route path="/change-password" element={
                <AuthenticatedRoute>
                  <ChangePasswordPage />
                </AuthenticatedRoute>
              } />
              {/* Profile Routes by Role */}
              <Route
                path="/profile"
                element={
                  <AuthenticatedRoute>
                    <ProfileRouter />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/profile/user"
                element={
                  <StudentOnlyRoute>
                    <ProfilePageCosmic />
                  </StudentOnlyRoute>
                }
              />
              <Route
                path="/profile/mentor"
                element={
                  <AuthenticatedRoute>
                    <MentorProfilePage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/profile/business"
                element={
                  <AuthenticatedRoute>
                    <RecruiterProfilePage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/profile/business/:id"
                element={<RecruiterPublicProfilePage />}
              />
              <Route path="/payment/transactional" element={
                <AuthenticatedRoute>
                  <Transactional />
                </AuthenticatedRoute>
              } />
              <Route
                path="/premium"
                element={
                  <PremiumAccessRoute>
                    <PremiumPageCosmic />
                  </PremiumAccessRoute>
                }
              />
              <Route
                path="/student-verification"
                element={
                  <AuthenticatedRoute>
                    <StudentVerificationPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/wallet"
                element={
                  <AuthenticatedRoute>
                    <MyWalletCosmic />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/my-wallet"
                element={
                  <AuthenticatedRoute>
                    <MyWalletCosmic />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/courses/:courseSlug/:coursePublicId"
                element={<CourseDetailPage />}
              />
              <Route path="/courses/:id" element={<CourseDetailPage />} />
              <Route path="/course/:id/preview" element={<CourseDetailPage />} />
              <Route
                path="/course-learning/:courseSlug/:coursePublicId"
                element={
                  <AuthenticatedRoute>
                    <CourseLearningPage />
                  </AuthenticatedRoute>
                }
              />
              <Route path="/course-learning" element={
                <AuthenticatedRoute>
                  <CourseLearningPage />
                </AuthenticatedRoute>
              } />
              <Route
                path="/assignment/:assignmentId"
                element={
                  <AuthenticatedRoute>
                    <AssignmentPage />
                  </AuthenticatedRoute>
                }
              />
              <Route path="/quiz/:quizId/attempt" element={
                <AuthenticatedRoute>
                  <QuizAttemptPage />
                </AuthenticatedRoute>
              } />
              {/* Add the missing footer routes */}
              {/* Add these missing footer routes */}
              <Route path="/help-center" element={<HelpCenter />} />
              <Route path="/terms-of-service" element={<TermOfService />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              {/* User My Applications - Using JobLab for better UX */}
              <Route
                path="/my-applications"
                element={
                  <StudentOnlyRoute>
                    <JobLabPage />
                  </StudentOnlyRoute>
                }
              />
              {/* Job Lab - Career Hub (alias) */}
              <Route
                path="/job-lab"
                element={
                  <StudentOnlyRoute>
                    <JobLabPage />
                  </StudentOnlyRoute>
                }
              />
              {/* Contract Routes — flattened directly (no nested <Routes> wrapper) */}
              <Route
                path="/business/contracts/:id/edit"
                element={
                  <AuthenticatedRoute>
                    <ContractForm />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/business/contracts/create"
                element={
                  <AuthenticatedRoute>
                    <ContractForm />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/business/contracts/:id"
                element={
                  <AuthenticatedRoute>
                    <ContractDetailPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/business/contracts"
                element={
                  <AuthenticatedRoute>
                    <ContractManagementPage />
                  </AuthenticatedRoute>
                }
              />
              <Route
                path="/my-contracts"
                element={
                  <AuthenticatedRoute>
                    <MyContractsPage />
                  </AuthenticatedRoute>
                }
              />
              <Route path="/contracts/:id/sign" element={
                <AuthenticatedRoute>
                  <ContractSignPage />
                </AuthenticatedRoute>
              } />
              <Route path="/contracts/:id" element={
                <AuthenticatedRoute>
                  <ContractDetailPage />
                </AuthenticatedRoute>
              } />
              {/* Violation Report Routes */}
              <Route path="/report-violation" element={
                <AuthenticatedRoute>
                  <ReportUserPage />
                </AuthenticatedRoute>
              } />
              <Route
                path="/my-reports"
                element={
                  <AuthenticatedRoute>
                    <MyReportsPage />
                  </AuthenticatedRoute>
                }
              />
              {/* Protected Routes */}
              <Route
                path="/business"
                element={
                  <RecruiterRoute>
                    <BusinessPage />
                  </RecruiterRoute>
                }
              />
              <Route
                path="/business/premium"
                element={
                  <RecruiterRoute>
                    <PremiumPageCosmic />
                  </RecruiterRoute>
                }
              />
              <Route
                path="/mentor"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <MentorDashboard />
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/mentor/brand-studio"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <MentorBrandStudio />
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              {/* Course Builder Routes */}
              <Route
                path="/mentor/courses/create"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <CourseManagementProvider>
                        <CourseCreationPage />
                      </CourseManagementProvider>
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/mentor/courses/:courseId/edit"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <CourseManagementProvider>
                        <CourseCreationPage />
                      </CourseManagementProvider>
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/mentor/badges"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <AllBadgesPage />
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/mentor/assignments/:assignmentId/grade"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <MentorGradingPage />
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/mentor/roadmap-workspace/:bookingId"
                element={
                  <MentorRoute>
                    <MentorNoticeProvider>
                      <MentorRoadmapWorkspacePage />
                    </MentorNoticeProvider>
                  </MentorRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/ai-grading"
                element={
                  <AdminRoute>
                    <AdminAiGradingDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/ai-knowledge"
                element={
                  <AdminRoute>
                    <AdminAiKnowledgeDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/courses/:courseId/preview"
                element={
                  <AdminRoute>
                    <AdminCoursePreviewPage />
                  </AdminRoute>
                }
              />
              <Route path="/admin-security" element={
                <AuthenticatedRoute>
                  <AdminSecurityPage />
                </AuthenticatedRoute>
              } />
              {/* Unauthorized Access */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              {/* Meowl Skin Shop */}
              <Route
                path="/meowl-shop"
                element={
                  <StudentOnlyRoute>
                    <MeowlSkinShopPage />
                  </StudentOnlyRoute>
                }
              />
              {/* Catch-all route for 404 errors - must be last */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <FooterVisibilityWrapper />
        <MeowlBubbleWrapper />
        <MeowlPetWrapper />
        <QuestDrawerModal />
        <LevelUpToastModal />
      </div>
    </div>
  );
};

const App = () => {
  useDisableNumberInputWheel();

  return (
    <LanguageProvider>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <UserProgressionProvider>
              <MeowlSkinProvider>
                <MeowlStateProvider>
                  <ConfirmDialogProvider>
                    <ChatSettingsProvider>
                      <Router>
                        <AppContents />
                      </Router>
                    </ChatSettingsProvider>
                  </ConfirmDialogProvider>
                </MeowlStateProvider>
              </MeowlSkinProvider>
            </UserProgressionProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
};

// Routes that need full-screen layout (no header/footer)
const fullScreenRoutes = new Set<string>([
  "/login",
  "/register",
  "/register/business",
  "/register/mentor",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/course-learning",
  "/cv",
  "/admin-security",
]);

// Routes that only hide footer (keep header visible)
const hideFooterOnlyRoutes = new Set<string>([
  "/dashboard",
  "/mentorship",
  "/choose-role",
  "/chatbot",
  "/chatbot/general",
  "/chatbot/expert",
  "/roadmap",
  "/course-learning",
  "/notifications",
  "/messages",
  "/premium",
  "/student-verification",
  "/mentor",
  "/business",
  "/jobs",
  "/portfolio/create",
  "/my-applications",
  "/my-contracts",
  "/business/contracts",
  "/contracts",
  "/contracts/sign",
  "/profile/user",
  "/profile/mentor",
  "/profile/business",
  "/set-password",
  "/bookings",
  "/user/bookings",
  "/journey/create",
  "/journey",
  "/portfolio",
  "/my-bookings",
  "/my-skill-verification",
  "/learning-report",
]);

// Check if path matches quiz attempt pattern
const isQuizAttemptRoute = (pathname: string) => {
  return /^\/quiz\/\d+\/attempt$/.test(pathname);
};

// Check if path is any contract route
const isContractRoute = (pathname: string) => {
  return (
    pathname.startsWith("/contracts/") ||
    pathname.startsWith("/business/contracts/") ||
    pathname === "/my-contracts"
  );
};

// Check if path matches booking detail routes
const isBookingRoute = (pathname: string) => {
  return /^\/bookings\/\d+$/.test(pathname) || pathname === "/user/bookings";
};

// Check if path matches assignment page pattern
const isAssignmentRoute = (pathname: string) => {
  return /^\/assignment\/\d+$/.test(pathname);
};

const isCertificateRoute = (pathname: string) => {
  return (
    /^\/certificate\/\d+$/.test(pathname) ||
    /^\/verify\/certificate\/[^/]+$/.test(pathname) ||
    /^\/certificate\/verify\/[^/]+$/.test(pathname)
  );
};

// Check if path matches roadmap detail pattern
const isRoadmapDetailRoute = (pathname: string) => {
  return pathname.startsWith("/roadmap/") && pathname !== "/roadmap";
};

// Check if path is roadmap workspace
const isRoadmapWorkspaceRoute = (pathname: string) => {
  return pathname.startsWith("/roadmap/") && pathname.endsWith("/workspace");
};

const isCourseLearningRoute = (pathname: string) => {
  return (
    pathname === "/course-learning" || pathname.startsWith("/course-learning/")
  );
};

const isCourseDetailRoute = (pathname: string) => {
  return (
    /^\/courses\/[^/]+(?:\/[^/]+)?$/.test(pathname) ||
    /^\/course\/[^/]+\/preview$/.test(pathname)
  );
};

// Check if path is any admin route
const isAdminRoute = (pathname: string) => {
  return pathname === "/admin" || pathname.startsWith("/admin/");
};

// Check if path is any mentor management route
const isMentorRoute = (pathname: string) => {
  return pathname === "/mentor" || pathname.startsWith("/mentor/");
};

// Check if path is public mentor personal brand page (/mentors/:slug)
const isMentorBrandRoute = (pathname: string) => {
  return /^\/mentors\/[^/]+$/.test(pathname);
};

// Check if path is job detail route
const isJobDetailRoute = (pathname: string) => {
  return (
    /^\/jobs\/\d+$/.test(pathname) ||
    /^\/short-term-jobs\/\d+\/view$/.test(pathname)
  );
};

// Hide Header on specific routes
const HeaderVisibilityWrapper = () => {
  const location = useLocation();
  const isHidden =
    fullScreenRoutes.has(location.pathname) ||
    isCertificateRoute(location.pathname) ||
    isCourseLearningRoute(location.pathname) ||
    isAssignmentRoute(location.pathname) ||
    isQuizAttemptRoute(location.pathname) ||
    isRoadmapWorkspaceRoute(location.pathname);

  if (isHidden) return null;
  return <Header />;
};

const isCommunityRoute = (pathname: string) => {
  return pathname === "/community" || pathname.startsWith("/community/");
};

// Hide Footer on specific routes
const FooterVisibilityWrapper = () => {
  const location = useLocation();
  const isHidden =
    fullScreenRoutes.has(location.pathname) ||
    hideFooterOnlyRoutes.has(location.pathname) ||
    isCommunityRoute(location.pathname) ||
    isCourseLearningRoute(location.pathname) ||
    isAdminRoute(location.pathname) ||
    isMentorRoute(location.pathname) ||
    isMentorBrandRoute(location.pathname) ||
    isCertificateRoute(location.pathname) ||
    isAssignmentRoute(location.pathname) ||
    isQuizAttemptRoute(location.pathname) ||
    isRoadmapDetailRoute(location.pathname) ||
    isRoadmapWorkspaceRoute(location.pathname) ||
    isJobDetailRoute(location.pathname) ||
    isBookingRoute(location.pathname) ||
    isContractRoute(location.pathname) ||
    isCourseDetailRoute(location.pathname);
  if (isHidden) {
    return null;
  }
  return <Footer />;
};

// Routes where Meowl Bubble should NOT appear
const hideMeowlBubbleRoutes = new Set<string>([
  "/login",
  "/register",
  "/register/business",
  "/register/mentor",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/chatbot/general",
  "/chatbot/expert",
  "/admin",
  "/admin-security",
]);

// Meowl Bubble Notification Wrapper
const MeowlBubbleWrapper = () => {
  const location = useLocation();
  const shouldHide =
    hideMeowlBubbleRoutes.has(location.pathname) ||
    isQuizAttemptRoute(location.pathname) ||
    isAssignmentRoute(location.pathname) ||
    isCertificateRoute(location.pathname);
  return <MeowlBubbleNotification disabled={shouldHide} />;
};

export default App;
