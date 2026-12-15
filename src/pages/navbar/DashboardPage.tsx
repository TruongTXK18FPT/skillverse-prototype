import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Brain, Lock, Map, Route, PlayCircle, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import LoginRequiredModal from "../../components/auth/LoginRequiredModal";
import MothershipDashboard from "../../components/dashboard-hud/MothershipDashboard";
import MeowlGuide from "../../components/meowl/MeowlGuide";
import { getMyEnrollments } from "../../services/enrollmentService";
import { getCourse } from "../../services/courseService";
import { getCourseLearningStatus } from "../../services/courseLearningService";
import { getGroupByCourse, joinGroup } from "../../services/groupChatService";
import {
  FeatureLimitInfo,
  UserCycleStats,
  getMyUsage,
  getCycleStats,
} from "../../services/usageLimitService";
import { getMyFavoriteMentors } from "../../services/mentorProfileService";
import aiRoadmapService from "../../services/aiRoadmapService";
import { RoadmapSessionSummary } from "../../types/Roadmap";
import { premiumService } from "../../services/premiumService";
import { taskBoardService } from "../../services/taskBoardService";
import { getWallet } from "../../services/gamificationService";
import journeyService from "../../services/journeyService";
import {
  JourneySummaryResponse,
  JourneyStatus,
  DOMAIN_OPTIONS,
} from "../../types/Journey";
import { parseRoadmapTaskLink } from "../study-planner/utils/taskSemantics";
import { showAppError } from "../../context/ToastContext";
import { useScrollToListTopOnPagination } from "../../hooks/useScrollToListTopOnPagination";
import "../../styles/DashboardJourneyPrompt.css";

const POST_LOGIN_JOURNEY_PROMPT_KEY = "showPostLoginJourneyPrompt";
const JOURNEY_PROMPT_AUTO_CLOSE_SECONDS = 15;
const JOURNEY_PROMPT_ITEMS_PER_PAGE = 3;

const DashboardPage = () => {
  const { translations } = useLanguage();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [favoriteMentors, setFavoriteMentors] = useState<any[]>([]);
  const [roadmaps, setRoadmaps] = useState<RoadmapSessionSummary[]>([]);
  const [featureUsage, setFeatureUsage] = useState<FeatureLimitInfo[]>([]);
  const [featureUsageError, setFeatureUsageError] = useState<string | null>(null);
  const [featureUsageLoading, setFeatureUsageLoading] = useState(false);
  const [cycleStats, setCycleStats] = useState<UserCycleStats | null>(null);
  const [hasPremium, setHasPremium] = useState(false);
  const [taskSummary, setTaskSummary] = useState<{
    criticalOverdue: number; // >30 days overdue
    overdue: number; // 1-30 days overdue
    pending: number; // not yet due
    upcomingTasks: Array<{
      taskId?: string;
      title: string;
      deadline: string;
      daysOverdue: number;
      estimatedMinutes?: number;
      roadmapSessionId?: number;
      nodeId?: string;
    }>;
  }>({ criticalOverdue: 0, overdue: 0, pending: 0, upcomingTasks: [] });
  const [userLevel, setUserLevel] = useState(1);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalHours: 0,
    completedProjects: 0,
    certificates: 0,
  });
  const [showJourneyPrompt, setShowJourneyPrompt] = useState(false);
  const [journeyPromptLoading, setJourneyPromptLoading] = useState(false);
  const [journeyPromptError, setJourneyPromptError] = useState<string | null>(
    null,
  );
  const [journeyPromptJourneys, setJourneyPromptJourneys] = useState<
    JourneySummaryResponse[]
  >([]);
  const [journeyPromptCloseCountdown, setJourneyPromptCloseCountdown] =
    useState(JOURNEY_PROMPT_AUTO_CLOSE_SECONDS);
  const [journeyPromptSearchTerm, setJourneyPromptSearchTerm] = useState("");
  const [journeyPromptCurrentPage, setJourneyPromptCurrentPage] = useState(1);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { withPaginationScroll } = useScrollToListTopOnPagination();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setShowLoginModal(true);
    }
  }, [authLoading, isAuthenticated]);

  const clearJourneyPromptFlag = () => {
    sessionStorage.removeItem(POST_LOGIN_JOURNEY_PROMPT_KEY);
  };

  const closeJourneyPrompt = () => {
    clearJourneyPromptFlag();
    setJourneyPromptSearchTerm("");
    setJourneyPromptCurrentPage(1);
    setShowJourneyPrompt(false);
  };

  const handleOpenJourneyFromPrompt = (journeyId: number) => {
    clearJourneyPromptFlag();
    setShowJourneyPrompt(false);
    navigate("/journey", {
      state: { autoOpenJourneyId: journeyId, fromPostLogin: true },
    });
  };

  const handleGoToJourneyList = () => {
    clearJourneyPromptFlag();
    setShowJourneyPrompt(false);
    navigate("/journey");
  };

  const handleStartFirstJourney = () => {
    clearJourneyPromptFlag();
    setShowJourneyPrompt(false);
    navigate("/journey/create");
  };

  const getDomainLabel = (domain: string): string => {
    const matched = DOMAIN_OPTIONS.find((item) => item.value === domain);
    return matched?.label || domain;
  };

  const getJourneyStatusLabel = (status: JourneyStatus): string => {
    const labels: Record<JourneyStatus, string> = {
      [JourneyStatus.NOT_STARTED]: "Chưa bắt đầu",
      [JourneyStatus.ASSESSMENT_PENDING]: "Chờ đánh giá",
      [JourneyStatus.TEST_IN_PROGRESS]: "Đang làm quiz",
      [JourneyStatus.TEST_COMPLETED]: "Đã làm quiz",
      [JourneyStatus.EVALUATION_PENDING]: "Đang đánh giá",
      [JourneyStatus.ROADMAP_GENERATING]: "Đang tạo roadmap",
      [JourneyStatus.ROADMAP_READY]: "Roadmap sẵn sàng",
      [JourneyStatus.STUDY_PLANS_READY]: "Kế hoạch sẵn sàng",
      [JourneyStatus.IN_PROGRESS]: "Đang học",
      [JourneyStatus.PAUSED]: "Tạm dừng",
      [JourneyStatus.COMPLETED]: "Hoàn thành",
      [JourneyStatus.CANCELLED]: "Đã hủy",
    };
    return labels[status] ?? status;
  };

  const getJourneyStatusClass = (status: JourneyStatus): string => {
    if (status === JourneyStatus.COMPLETED) return "is-completed";
    if (status === JourneyStatus.PAUSED) return "is-paused";
    if (status === JourneyStatus.CANCELLED) return "is-cancelled";
    return "is-active";
  };

  const journeyPromptCount = journeyPromptJourneys.length;
  const journeyPromptActiveCount = journeyPromptJourneys.filter((journey) =>
    [
      JourneyStatus.ASSESSMENT_PENDING,
      JourneyStatus.TEST_IN_PROGRESS,
      JourneyStatus.TEST_COMPLETED,
      JourneyStatus.EVALUATION_PENDING,
      JourneyStatus.ROADMAP_GENERATING,
      JourneyStatus.ROADMAP_READY,
      JourneyStatus.STUDY_PLANS_READY,
      JourneyStatus.IN_PROGRESS,
    ].includes(journey.status),
  ).length;
  const journeyPromptCompletedCount = journeyPromptJourneys.filter(
    (journey) => journey.status === JourneyStatus.COMPLETED,
  ).length;
  const journeyPromptAverageProgress =
    journeyPromptCount > 0
      ? Math.round(
          journeyPromptJourneys.reduce(
            (total, journey) => total + (journey.progressPercentage ?? 0),
            0,
          ) / journeyPromptCount,
        )
      : 0;

  const filteredJourneyPromptJourneys = useMemo(() => {
    const normalizedSearch = journeyPromptSearchTerm.trim().toLowerCase();

    if (normalizedSearch.length === 0) {
      return journeyPromptJourneys;
    }

    return journeyPromptJourneys.filter((journey) =>
      [
        journey.domain,
        journey.jobRole,
        journey.subCategory,
        journey.goal,
        journey.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [journeyPromptJourneys, journeyPromptSearchTerm]);

  useEffect(() => {
    setJourneyPromptCurrentPage(1);
  }, [journeyPromptJourneys.length, journeyPromptSearchTerm]);

  const journeyPromptTotalPages = Math.max(
    1,
    Math.ceil(
      filteredJourneyPromptJourneys.length / JOURNEY_PROMPT_ITEMS_PER_PAGE,
    ),
  );

  useEffect(() => {
    if (journeyPromptCurrentPage > journeyPromptTotalPages) {
      setJourneyPromptCurrentPage(journeyPromptTotalPages);
    }
  }, [journeyPromptCurrentPage, journeyPromptTotalPages]);

  const paginatedJourneyPromptJourneys = useMemo(() => {
    const start =
      (journeyPromptCurrentPage - 1) * JOURNEY_PROMPT_ITEMS_PER_PAGE;
    return filteredJourneyPromptJourneys.slice(
      start,
      start + JOURNEY_PROMPT_ITEMS_PER_PAGE,
    );
  }, [journeyPromptCurrentPage, filteredJourneyPromptJourneys]);

  const journeyPromptShowingStart =
    filteredJourneyPromptJourneys.length === 0
      ? 0
      : (journeyPromptCurrentPage - 1) * JOURNEY_PROMPT_ITEMS_PER_PAGE + 1;
  const journeyPromptShowingEnd =
    filteredJourneyPromptJourneys.length === 0
      ? 0
      : Math.min(
          journeyPromptCurrentPage * JOURNEY_PROMPT_ITEMS_PER_PAGE,
          filteredJourneyPromptJourneys.length,
        );

  useEffect(() => {
    if (authLoading || !isAuthenticated || !user?.id) return;

    const shouldShowPrompt =
      sessionStorage.getItem(POST_LOGIN_JOURNEY_PROMPT_KEY) === "1";
    if (!shouldShowPrompt) return;

    let isCancelled = false;
    setShowJourneyPrompt(true);
    setJourneyPromptLoading(true);
    setJourneyPromptError(null);

    const loadJourneysForPrompt = async () => {
      try {
        const journeyPage = await journeyService.getUserJourneys(0, 6);
        if (isCancelled) return;
        setJourneyPromptJourneys(journeyPage.content);
      } catch (error) {
        if (isCancelled) return;
        console.error("Failed to load journeys for post-login prompt:", error);
        setJourneyPromptJourneys([]);
        setJourneyPromptError("Không thể tải danh sách hành trình lúc này.");
      } finally {
        if (!isCancelled) {
          setJourneyPromptLoading(false);
        }
      }
    };

    void loadJourneysForPrompt();

    return () => {
      isCancelled = true;
    };
  }, [authLoading, isAuthenticated, user?.id]);

  useEffect(() => {
    if (!showJourneyPrompt) return;

    setJourneyPromptCloseCountdown(JOURNEY_PROMPT_AUTO_CLOSE_SECONDS);

    const autoHideTimer = window.setTimeout(() => {
      clearJourneyPromptFlag();
      setShowJourneyPrompt(false);
    }, JOURNEY_PROMPT_AUTO_CLOSE_SECONDS * 1000);

    const countdownTimer = window.setInterval(() => {
      setJourneyPromptCloseCountdown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => {
      window.clearTimeout(autoHideTimer);
      window.clearInterval(countdownTimer);
    };
  }, [showJourneyPrompt]);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.id) {
        setFeatureUsageLoading(true);
        setFeatureUsageError(null);

        try {
          const usagePromise = getMyUsage()
            .then((data) => ({ data, error: null as string | null }))
            .catch((error) => {
              console.error("Error fetching usage limits", error);
              const err = error as {
                response?: {
                  data?: {
                    message?: string;
                  };
                };
              };
              const serverMessage =
                err.response?.data?.message &&
                typeof err.response.data.message === "string"
                  ? err.response.data.message
                  : null;
              return {
                data: [] as FeatureLimitInfo[],
                error: serverMessage || "Không thể tải giới hạn sử dụng lúc này.",
              };
            });

          // Fetch limits, stats, premium status, task board, and wallet in parallel with enrollments
          const [
            enrollments,
            usageResult,
            cStats,
            favorites,
            userRoadmaps,
            premiumStatus,
            taskBoard,
            wallet,
          ] = await Promise.all([
            getMyEnrollments(),
            usagePromise,
            getCycleStats().catch((error) => {
              console.error("Error fetching cycle stats", error);
              return null;
            }),
            getMyFavoriteMentors().catch((error) => {
              console.error("Error fetching favorite mentors", error);
              return [];
            }),
            aiRoadmapService.getUserRoadmaps().catch((error) => {
              console.error("Error fetching user roadmaps", error);
              return [];
            }),
            premiumService.checkPremiumStatus().catch((error) => {
              console.error("Error checking premium status", error);
              return false;
            }),
            taskBoardService.getBoard().catch((error) => {
              console.error("Error fetching task board", error);
              return [];
            }),
            getWallet().catch((error) => {
              console.error("Error fetching wallet", error);
              return null;
            }),
          ]);

          setFeatureUsage(usageResult.data);
          setFeatureUsageError(usageResult.error);
          setCycleStats(cStats);
          setFavoriteMentors(favorites);
          setRoadmaps(userRoadmaps);
          setHasPremium(premiumStatus);

          // Calculate user level from XP using canonical backend curve: xpRequired(L) = 100 + (L - 1) * 50
          if (wallet && typeof wallet.totalXp === "number") {
            let lvl = 1;
            let remainingXp = Math.max(0, wallet.totalXp);
            while (remainingXp >= 100 + (lvl - 1) * 50) {
              remainingXp -= 100 + (lvl - 1) * 50;
              lvl++;
            }
            setUserLevel(lvl);
          }

          // Count and categorize tasks
          const now = new Date();
          let criticalOverdue = 0;
          let overdueCount = 0;
          let pendingCount = 0;
          const allTasks: Array<{
            taskId?: string;
            title: string;
            deadline: string;
            daysOverdue: number;
            estimatedMinutes?: number;
            roadmapSessionId?: number;
            nodeId?: string;
          }> = [];

          taskBoard.forEach((column) => {
            // Don't count tasks in "Done" columns
            const isDoneColumn =
              column.name.toLowerCase().includes("done") ||
              column.name.toLowerCase().includes("hoàn thành") ||
              column.name.toLowerCase().includes("xong");
            if (!isDoneColumn) {
              column.tasks.forEach((task) => {
                const roadmapLink = parseRoadmapTaskLink(task.userNotes);
                if (task.deadline) {
                  const deadline = new Date(task.deadline);
                  const diffTime = now.getTime() - deadline.getTime();
                  const daysOverdue = Math.floor(
                    diffTime / (1000 * 60 * 60 * 24),
                  );

                  if (daysOverdue > 0) {
                    // Task is overdue
                    if (daysOverdue > 30) {
                      criticalOverdue++;
                    } else {
                      overdueCount++;
                    }
                    allTasks.push({
                      taskId: String(task.id),
                      title: task.title,
                      deadline: task.deadline,
                      daysOverdue,
                      estimatedMinutes: Math.floor(Math.random() * 90) + 30, // 30-120 minutes (random for now)
                      roadmapSessionId: roadmapLink?.roadmapSessionId,
                      nodeId: roadmapLink?.nodeId,
                    });
                  } else {
                    pendingCount++;
                  }
                } else {
                  // No deadline = pending
                  pendingCount++;
                }
              });
            }
          });

          // Sort by days overdue (farthest deadline first = most overdue) and take top 10
          const sortedTasks = allTasks
            .sort((a, b) => b.daysOverdue - a.daysOverdue)
            .slice(0, 10);

          setTaskSummary({
            criticalOverdue,
            overdue: overdueCount,
            pending: pendingCount,
            upcomingTasks: sortedTasks,
          });

          // Fetch details for each course to get title, thumbnail, etc.
          const coursesPromises = enrollments.content.map(
            async (enrollment) => {
              const [progressData, groupData] = await Promise.all([
                getCourseLearningStatus(enrollment.courseId).catch(() => null),
                getGroupByCourse(enrollment.courseId, user.id).catch(() => null),
              ]);

              const fallbackThumbnail =
                "https://images.pexels.com/photos/11035471/pexels-photo-11035471.jpeg?auto=compress&cs=tinysrgb&w=200";
              const progressPercent =
                progressData?.percent ?? enrollment.progressPercent ?? 0;
              const totalLessons = progressData?.totalLessonCount || 0;
              const completedLessons = progressData?.completedLessonCount || 0;

              let courseData: any = null;
              try {
                courseData = await getCourse(enrollment.courseId);
              } catch (error) {
                console.warn(
                  `Course detail unavailable for enrolled course ${enrollment.courseId}. Rendering fallback card.`,
                  error,
                );
              }

              if (!courseData) {
                const fallbackNextLesson =
                  progressPercent >= 100
                    ? "Course Completed"
                    : progressPercent > 0
                      ? "Continue Learning"
                      : "Start Learning";

                return {
                  id: enrollment.courseId,
                  title:
                    enrollment.courseTitle?.trim() ||
                    `Khóa học #${enrollment.courseId}`,
                  progress: progressPercent,
                  totalLessons,
                  completedLessons,
                  instructor: "Đang cập nhật",
                  thumbnail: fallbackThumbnail,
                  lastAccessed: enrollment.enrolledAt || "Recently",
                  nextLesson: fallbackNextLesson,
                  estimatedTime: "N/A",
                  rawDuration: 0,
                  group: groupData,
                };
              }

              // Determine next lesson or item name when course detail is available.
              let nextLessonLabel = "Continue Learning";
              if (progressData) {
                if (progressData.percent === 100) {
                  nextLessonLabel = "Course Completed";
                } else {
                  const allItems: any[] = [];
                  courseData.modules?.forEach((module: any) => {
                    module.lessons?.forEach((lesson: any) =>
                      allItems.push({ ...lesson, type: "lesson" }),
                    );
                  });

                  const firstUncompleted = allItems.find(
                    (item) => !progressData.completedLessonIds.includes(item.id),
                  );

                  if (firstUncompleted?.title) {
                    nextLessonLabel = firstUncompleted.title;
                  }
                }
              }

              return {
                id: courseData.id,
                title: courseData.title,
                progress: progressPercent,
                totalLessons,
                completedLessons,
                instructor: courseData.author?.fullName || "Unknown Instructor",
                thumbnail: courseData.thumbnailUrl || fallbackThumbnail,
                lastAccessed: enrollment.enrolledAt || "Recently",
                nextLesson: nextLessonLabel,
                estimatedTime: courseData.estimatedDurationHours
                  ? `${courseData.estimatedDurationHours} hours`
                  : "N/A",
                rawDuration: courseData.estimatedDurationHours
                  ? courseData.estimatedDurationHours * 60
                  : 0,
                group: groupData,
              };
            },
          );

          const courses = await Promise.all(coursesPromises);
          setEnrolledCourses(courses);

          // Calculate stats
          // Duration is usually in minutes, convert to hours
          const totalMinutes = courses.reduce(
            (acc, curr) => acc + (curr.rawDuration || 0),
            0,
          );
          const calculatedTotalHours = Math.round(totalMinutes / 60);

          setStats((prev) => ({
            ...prev,
            totalCourses: courses.length,
            totalHours: cStats?.totalHoursStudied ?? calculatedTotalHours,
            completedProjects: cStats?.completedProjectsCount ?? 0,
            certificates: cStats?.certificatesCount ?? 0,
          }));
        } catch (error) {
          console.error("Error fetching dashboard data", error);
        } finally {
          setFeatureUsageLoading(false);
        }
      }
    };

    fetchData();
  }, [user]);

  const handleJoinGroup = async (groupId: number, isMember: boolean) => {
    if (!user) return;
    try {
      if (!isMember) {
        await joinGroup(groupId, user.id);
        // Update local state to reflect membership
        setEnrolledCourses((prev) =>
          prev.map((c) => {
            if (c.group && c.group.id === groupId) {
              return { ...c, group: { ...c.group, isMember: true } };
            }
            return c;
          }),
        );
      }
      navigate("/messages", {
        state: { openChatWith: groupId, type: "GROUP" },
      });
    } catch (e) {
      console.error("Failed to join/open group", e);
      showAppError(
        "Không thể vào nhóm",
        "Không thể tham gia nhóm. Vui lòng thử lại.",
      );
    }
  };

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="dashboard-page" style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LoginRequiredModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          title="Đăng nhập để vào Dashboard"
          message="Bạn cần đăng nhập để xem tiến độ, roadmap và dữ liệu học tập cá nhân"
          feature="Dashboard"
        />

        <div style={{
          background: "rgba(15, 23, 42, 0.86)",
          border: "1px solid rgba(56, 189, 248, 0.45)",
          borderRadius: "20px",
          padding: "40px",
          maxWidth: "560px",
          width: "calc(100% - 32px)",
          textAlign: "center",
          boxShadow: "0 18px 55px rgba(6, 182, 212, 0.2)"
        }}>
          <Lock size={52} style={{ color: "#22d3ee", marginBottom: "16px" }} />
          <h2 style={{ color: "#e2e8f0", marginBottom: "12px" }}>Yêu cầu đăng nhập</h2>
          <p style={{ color: "rgba(226, 232, 240, 0.85)", lineHeight: 1.7, marginBottom: "24px" }}>
            Dashboard là không gian cá nhân hóa theo tài khoản của bạn.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                border: "1px solid rgba(148, 163, 184, 0.5)",
                background: "transparent",
                color: "#cbd5e1",
                borderRadius: "10px",
                padding: "10px 16px",
                cursor: "pointer"
              }}
            >
              Về trang chủ
            </button>
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              style={{
                border: "none",
                background: "linear-gradient(135deg, #22d3ee, #2563eb)",
                color: "#0f172a",
                fontWeight: 700,
                borderRadius: "10px",
                padding: "10px 16px",
                cursor: "pointer"
              }}
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <MothershipDashboard
        userName={user?.fullName || user?.email}
        userRoles={user?.roles || []}
        userLevel={userLevel}
        hasPremium={hasPremium}
        taskSummary={taskSummary}
        translations={translations}
        enrolledCourses={enrolledCourses}
        favoriteMentors={favoriteMentors}
        roadmaps={roadmaps}
        userStats={stats}
        cycleStats={cycleStats}
        featureUsage={featureUsage}
        featureUsageLoading={featureUsageLoading}
        featureUsageError={featureUsageError}
        onJoinGroup={handleJoinGroup}
      />

      {showJourneyPrompt && (
        <div className="dashboard-journey-prompt__overlay">
          <section className="dashboard-journey-prompt__panel">
            <button
              type="button"
              className="dashboard-journey-prompt__close"
              onClick={closeJourneyPrompt}
              aria-label="Đóng bảng gợi ý"
            >
              <X size={18} />
            </button>

            <header className="dashboard-journey-prompt__header">
              <div className="dashboard-journey-prompt__countdown">
                <span>Tự đóng sau</span>
                <strong>{journeyPromptCloseCountdown}s</strong>
              </div>
              <h2>
                {journeyPromptJourneys.length > 0
                  ? "Tiếp tục hành trình của bạn"
                  : "Chào mừng đến Journey AI"}
              </h2>
              <p>
                {journeyPromptJourneys.length > 0
                  ? "Chọn một hành trình để tiếp tục ngay từ bước đang làm."
                  : "Bạn chưa có journey. Đây là luồng tiêu chuẩn để bắt đầu đúng ngay từ lần đầu."}
              </p>
            </header>

            <div className="dashboard-journey-prompt__meowl-notify" aria-hidden="true"></div>

            {!journeyPromptLoading && !journeyPromptError && (
              <div className="dashboard-journey-prompt__summary">
                <article className="dashboard-journey-prompt__summary-card">
                  <strong>{journeyPromptCount}</strong>
                  <span>Journey</span>
                </article>
                <article className="dashboard-journey-prompt__summary-card">
                  <strong>{journeyPromptActiveCount}</strong>
                  <span>Đang hoạt động</span>
                </article>
                <article className="dashboard-journey-prompt__summary-card">
                  <strong>
                    {journeyPromptCount > 0
                      ? `${journeyPromptAverageProgress}%`
                      : `${journeyPromptCompletedCount}`}
                  </strong>
                  <span>
                    {journeyPromptCount > 0
                      ? "Tiến độ TB"
                      : "Hoàn thành"}
                  </span>
                </article>
              </div>
            )}

            {journeyPromptLoading && (
              <div className="dashboard-journey-prompt__loading">
                Đang tải dữ liệu hành trình...
              </div>
            )}

            {!journeyPromptLoading && journeyPromptError && (
              <div className="dashboard-journey-prompt__error">
                {journeyPromptError}
              </div>
            )}

            {!journeyPromptLoading && journeyPromptJourneys.length > 0 && (
              <>
                <div className="dashboard-journey-prompt__tools">
                  <div className="dashboard-journey-prompt__search">
                    <label htmlFor="dashboard-journey-prompt-search">
                      Tìm kiếm journey
                    </label>
                    <input
                      id="dashboard-journey-prompt-search"
                      type="search"
                      value={journeyPromptSearchTerm}
                      onChange={(event) =>
                        setJourneyPromptSearchTerm(event.target.value)
                      }
                      placeholder="Domain, vai trò, mục tiêu..."
                    />
                  </div>
                  <div className="dashboard-journey-prompt__tools-summary">
                    {filteredJourneyPromptJourneys.length === 0
                      ? "Không có journey phù hợp."
                      : `Hiển thị ${journeyPromptShowingStart}-${journeyPromptShowingEnd} / ${filteredJourneyPromptJourneys.length}`}
                  </div>
                </div>

                {filteredJourneyPromptJourneys.length > 0 ? (
                  <>
                    <div className="dashboard-journey-prompt__list">
                      {paginatedJourneyPromptJourneys.map((journey) => (
                        <button
                          key={journey.id}
                          type="button"
                          className="dashboard-journey-prompt__item"
                          onClick={() => handleOpenJourneyFromPrompt(journey.id)}
                        >
                          <div className="dashboard-journey-prompt__item-main">
                            <h3>{getDomainLabel(journey.domain)}</h3>
                            <p>{journey.jobRole || journey.subCategory || journey.goal}</p>
                            <div className="dashboard-journey-prompt__item-progress-track">
                              <div
                                className="dashboard-journey-prompt__item-progress-fill"
                                style={{ width: `${journey.progressPercentage ?? 0}%` }}
                              />
                            </div>
                          </div>
                          <div className="dashboard-journey-prompt__item-meta">
                            <span className={getJourneyStatusClass(journey.status)}>
                              {getJourneyStatusLabel(journey.status)}
                            </span>
                            <strong>{journey.progressPercentage ?? 0}%</strong>
                          </div>
                          <span className="dashboard-journey-prompt__item-open">
                            Tiếp tục
                            <ArrowRight size={14} />
                          </span>
                        </button>
                      ))}
                    </div>

                    {filteredJourneyPromptJourneys.length >
                      JOURNEY_PROMPT_ITEMS_PER_PAGE && (
                      <div className="dashboard-journey-prompt__pagination">
                        <button
                          type="button"
                          className="dashboard-journey-prompt__pagination-btn"
                          onClick={withPaginationScroll(() =>
                            setJourneyPromptCurrentPage((prev) =>
                              Math.max(prev - 1, 1),
                            )
                          )}
                          disabled={journeyPromptCurrentPage === 1}
                        >
                          Trang trước
                        </button>
                        <span className="dashboard-journey-prompt__pagination-indicator">
                          Trang {journeyPromptCurrentPage}/{journeyPromptTotalPages}
                        </span>
                        <button
                          type="button"
                          className="dashboard-journey-prompt__pagination-btn"
                          onClick={withPaginationScroll(() =>
                            setJourneyPromptCurrentPage((prev) =>
                              Math.min(prev + 1, journeyPromptTotalPages),
                            )
                          )}
                          disabled={journeyPromptCurrentPage === journeyPromptTotalPages}
                        >
                          Trang sau
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="dashboard-journey-prompt__empty">
                    Không tìm thấy journey phù hợp với từ khóa hiện tại.
                  </div>
                )}
              </>
            )}

            {!journeyPromptLoading && journeyPromptJourneys.length === 0 && (
              <div className="dashboard-journey-prompt__onboarding">
                <div className="dashboard-journey-prompt__features">
                  <article>
                    <span className="dashboard-journey-prompt__feature-step">01</span>
                    <Map size={18} />
                    <div>
                      <h3>Đánh giá năng lực đầu vào</h3>
                      <p>Quiz theo ngành và vai trò để xác định level chính xác.</p>
                    </div>
                  </article>
                  <article>
                    <span className="dashboard-journey-prompt__feature-step">02</span>
                    <Brain size={18} />
                    <div>
                      <h3>AI phân tích điểm mạnh/yếu</h3>
                      <p>Kết quả dễ đọc, có khuyến nghị cụ thể theo kỹ năng.</p>
                    </div>
                  </article>
                  <article>
                    <span className="dashboard-journey-prompt__feature-step">03</span>
                    <Route size={18} />
                    <div>
                      <h3>Roadmap học cá nhân hóa</h3>
                      <p>Tạo lộ trình ngay sau đánh giá để học theo bước rõ ràng.</p>
                    </div>
                  </article>
                </div>

                <div className="dashboard-journey-prompt__first-step">
                  <PlayCircle size={18} />
                  <span>
                    Bước đầu tiên cần làm: <strong>Tạo hành trình mới</strong> và hoàn thành bài quiz đầu vào.
                  </span>
                </div>
              </div>
            )}

            <footer className="dashboard-journey-prompt__actions">
              {journeyPromptJourneys.length > 0 ? (
                <>
                  <button
                    type="button"
                    className="dashboard-journey-prompt__btn dashboard-journey-prompt__btn--primary"
                    onClick={handleGoToJourneyList}
                  >
                    Xem tất cả journey
                  </button>
                  <button
                    type="button"
                    className="dashboard-journey-prompt__btn dashboard-journey-prompt__btn--ghost"
                    onClick={closeJourneyPrompt}
                  >
                    Để sau
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="dashboard-journey-prompt__btn dashboard-journey-prompt__btn--primary"
                    onClick={handleStartFirstJourney}
                  >
                    Bắt đầu journey đầu tiên
                  </button>
                  <button
                    type="button"
                    className="dashboard-journey-prompt__btn dashboard-journey-prompt__btn--ghost"
                    onClick={handleGoToJourneyList}
                  >
                    Xem trang Journey
                  </button>
                </>
              )}
            </footer>
          </section>
        </div>
      )}

      {/* Meowl Guide Assistant */}
      <MeowlGuide />
    </div>
  );
};

export default DashboardPage;
