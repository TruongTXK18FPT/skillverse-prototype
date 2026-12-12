import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Lock,
  Moon,
  Sun,
  Sunset,
  Target,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import walletService from "../../services/walletService";
import { getAvailability } from "../../services/availabilityService";
import {
  createBookingWithWallet,
  getMentorActiveBookings,
} from "../../services/bookingService";
import { usePaymentToast } from "../../utils/useToast";
import Toast from "../shared/Toast";
import journeyService from "../../services/journeyService";
import { JourneySummaryResponse } from "../../types/Journey";
import { mentorEligibilityService } from "../../services/mentorEligibilityService";
import type { MentorTeachingEligibilityResponse } from "../../types/mentorEligibility";
import {
  getEligibilityDisplayInfo,
  getMissingSkillsText,
} from "../../utils/mentorEligibilityHelper";
import "./BookingModal.css";

interface JourneyContext {
  journeyId?: number;
  nodeId?: string;
  nodeSkillId?: number;
  bookingType:
    | "GENERAL"
    | "NODE_MENTORING"
    | "JOURNEY_MENTORING"
    | "ROADMAP_MENTORING";
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentorId: string;
  mentorName: string;
  mentorAvatar?: string;
  mentorTitle?: string;
  hourlyRate: number; // VND
  roadmapMentoringPrice?: number; // VND
  journeyContext?: JourneyContext;
}

interface BookableSlot {
  id: string;
  startTime: Date;
  endTime: Date;
  /** Original VN timezone string from backend — used for reliable timezone-safe serialization */
  startTimeRaw: string;
  endTimeRaw: string;
}

function getStartOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}

function getInitials(name: string): string {
  const parts = (name || "M").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

function extractBookingErrorMessage(
  error: any,
  context: {
    isRoadmapMentoring: boolean;
    hasActiveMentorBooking?: boolean;
  },
): { title: string; message: string } {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const rawMessage =
    (typeof data === "string" ? data : data?.message || data?.error || "") ||
    error?.message ||
    "";

  const trimmed = String(rawMessage).trim();
  const isGenericUnexpected =
    !trimmed ||
    /unexpected error/i.test(trimmed) ||
    /internal server error/i.test(trimmed) ||
    /request failed with status code/i.test(trimmed);

  if (!isGenericUnexpected) {
    // Map specific conflict/validation errors with clear headings
    if (
      /đã có.*booking|đã có lịch đồng hành|already.*booking/i.test(trimmed)
    ) {
      return {
        title: "Lộ trình đã có Mentor đồng hành",
        message: trimmed,
      };
    }
    if (/trùng giờ|overlap|conflict/i.test(trimmed)) {
      return {
        title: "Khung giờ bị trùng lịch",
        message: trimmed,
      };
    }
    if (/không đủ|số dư|insufficient/i.test(trimmed)) {
      return {
        title: "Số dư ví không đủ",
        message: trimmed,
      };
    }
    return {
      title: "Không thể hoàn tất đặt lịch",
      message: trimmed,
    };
  }

  if (context.isRoadmapMentoring && context.hasActiveMentorBooking) {
    return {
      title: "Lộ trình đã có Mentor đồng hành",
      message:
        "Lộ trình này hiện đã có lịch đồng hành đang hoạt động. Bạn không thể đặt thêm Mentor khác cho cùng lộ trình này.",
    };
  }

  if (status === 409) {
    return {
      title: "Lịch đặt bị xung đột",
      message: context.isRoadmapMentoring
        ? "Lộ trình này đã có lịch đồng hành đang hoạt động hoặc mentor chưa mở gói đồng hành."
        : "Khung giờ này đã có người đặt hoặc trùng với lịch hẹn khác của bạn. Vui lòng chọn khung giờ khác.",
    };
  }

  if (status === 400) {
    return {
      title: "Thông tin đặt lịch chưa hợp lệ",
      message:
        "Vui lòng kiểm tra lại hành trình, khung giờ hoặc tải lại trang để cập nhật học phí mới nhất của Mentor.",
    };
  }

  if (status === 401 || status === 403) {
    return {
      title: "Phiên đăng nhập không hợp lệ",
      message:
        "Tài khoản của bạn không có quyền thực hiện thao tác này hoặc phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    };
  }

  return {
    title: "Không thể hoàn tất đặt lịch",
    message: context.isRoadmapMentoring
      ? "Không thể tạo gói đồng hành cho lộ trình này (có thể lộ trình đã có lịch đồng hành đang hoạt động hoặc chưa đủ điều kiện). Vui lòng kiểm tra lại và thử lại."
      : "Hệ thống chưa thể xác nhận khung giờ này lúc này. Vui lòng kiểm tra lại lịch trống hoặc số dư ví và thử lại.",
  };
}

const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  mentorId,
  mentorName,
  mentorAvatar,
  mentorTitle,
  hourlyRate,
  roadmapMentoringPrice,
  journeyContext,
}) => {
  const { user } = useAuth();
  const isRoadmapMentoring =
    journeyContext?.bookingType === "ROADMAP_MENTORING";

  const getInitialStep = (): "journey" | "schedule" | "payment" => {
    if (isRoadmapMentoring) {
      return journeyContext?.journeyId ? "payment" : "journey";
    }
    return "schedule";
  };

  const [step, setStep] = useState<"journey" | "schedule" | "payment">(
    getInitialStep(),
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    getStartOfDay(new Date()),
  );
  const [calendarStartDate, setCalendarStartDate] = useState<Date>(() =>
    getStartOfDay(new Date()),
  );
  const [selectedSlot, setSelectedSlot] = useState<BookableSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<BookableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [closeModalOnToastDismiss, setCloseModalOnToastDismiss] =
    useState(false);
  const { toast, showSuccess, showError, showWarning, hideToast } =
    usePaymentToast();
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  // Journey selection state
  const [userJourneys, setUserJourneys] = useState<JourneySummaryResponse[]>(
    [],
  );
  const [selectedJourneyId, setSelectedJourneyId] = useState<number | null>(
    null,
  );
  const [loadingJourneys, setLoadingJourneys] = useState(false);
  const [eligibility, setEligibility] =
    useState<MentorTeachingEligibilityResponse | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const reportModalError = (title: string, message: string, withToast = true) => {
    setModalError({ title, message });
    setCloseModalOnToastDismiss(false);
    if (bodyRef.current) {
      bodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (withToast) {
      showError(title, message);
    }
  };

  const selectedJourney = userJourneys.find((j) => j.id === selectedJourneyId);
  const effectiveEligibilityJourneyId =
    selectedJourneyId ?? journeyContext?.journeyId ?? null;
  const eligibilityBlocking =
    eligibility?.summaryStatus === "NOT_ELIGIBLE" ||
    eligibility?.nodes?.some((node) => node.status === "NOT_ELIGIBLE");

  const priceVND =
    isRoadmapMentoring && roadmapMentoringPrice
      ? roadmapMentoringPrice
      : hourlyRate;

  const isInsufficientBalance =
    walletBalance !== null && walletBalance < priceVND;
  const shortfallVND =
    walletBalance !== null ? Math.max(0, priceVND - walletBalance) : 0;

  const getJourneySkills = (journey: JourneySummaryResponse): string[] => {
    const skills = [
      journey.skillName,
      ...(Array.isArray(journey.skills) ? journey.skills : []),
    ].filter((skill): skill is string => Boolean(skill?.trim()));
    return Array.from(new Set(skills.map((skill) => skill.trim()))).slice(0, 6);
  };

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  useEffect(() => {
    if (isOpen) {
      const today = getStartOfDay(new Date());
      setStep(getInitialStep());
      setSelectedDate(today);
      setCalendarStartDate(today);
      setSelectedSlot(null);
      setSelectedJourneyId(null);
      setEligibility(null);
      setEligibilityError(null);
      setModalError(null);
      setCloseModalOnToastDismiss(false);
      fetchWalletBalance();
      if (!isRoadmapMentoring) {
        fetchAvailableSlots(true);
      } else if (!journeyContext?.journeyId) {
        fetchActiveJourneys();
      }
      document.body.classList.add("ms-scroll-lock");
    } else {
      document.body.classList.remove("ms-scroll-lock");
    }
    return () => {
      document.body.classList.remove("ms-scroll-lock");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mentorId, journeyContext?.bookingType, journeyContext?.journeyId]);

  useEffect(() => {
    const shouldCheck =
      isOpen &&
      step === "payment" &&
      effectiveEligibilityJourneyId &&
      journeyContext?.bookingType &&
      journeyContext.bookingType !== "GENERAL";

    if (!shouldCheck) {
      setEligibility(null);
      setEligibilityError(null);
      return;
    }

    let cancelled = false;
    setEligibilityLoading(true);
    setEligibilityError(null);
    mentorEligibilityService
      .evaluateJourney(
        effectiveEligibilityJourneyId,
        Number(mentorId),
        journeyContext?.nodeId,
      )
      .then((result) => {
        if (!cancelled) {
          setEligibility(result);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setEligibility(null);
          setEligibilityError(
            error?.response?.data?.message ||
              "Không thể kiểm tra mức độ phù hợp của mentor lúc này.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setEligibilityLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    effectiveEligibilityJourneyId,
    isOpen,
    journeyContext?.bookingType,
    journeyContext?.nodeId,
    mentorId,
    step,
  ]);

  const fetchWalletBalance = async () => {
    try {
      const wallet = await walletService.getMyWallet();
      setWalletBalance(wallet.cashBalance);
    } catch (error) {
      console.error("Failed to fetch wallet balance", error);
    }
  };

  const fetchActiveJourneys = async () => {
    setLoadingJourneys(true);
    try {
      const journeys = await journeyService.getActiveJourneys();
      setUserJourneys(journeys);
    } catch (error) {
      console.error("Failed to fetch active journeys", error);
    } finally {
      setLoadingJourneys(false);
    }
  };

  const fetchAvailableSlots = async (autoJumpToFirstFreeDay = false) => {
    setLoadingSlots(true);
    try {
      const from = new Date().toISOString();
      const to = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const [rawSlots, activeBookings] = await Promise.all([
        getAvailability(Number(mentorId), from, to),
        getMentorActiveBookings(Number(mentorId), from, to),
      ]);

      const booked = new Set<string>();
      activeBookings.forEach((booking) => {
        const bStartStr =
          booking.startTime.endsWith("Z") ||
          booking.startTime.includes("+07:00")
            ? booking.startTime
            : booking.startTime + "+07:00";
        const bEndStr =
          booking.endTime.endsWith("Z") || booking.endTime.includes("+07:00")
            ? booking.endTime
            : booking.endTime + "+07:00";
        const bStart = new Date(bStartStr);
        const bEnd = new Date(bEndStr);

        const totalHours = Math.floor(
          (bEnd.getTime() - bStart.getTime()) / (60 * 60 * 1000),
        );
        for (let i = 0; i < totalHours; i++) {
          const chunkStart = new Date(bStart.getTime() + i * 60 * 60 * 1000);
          booked.add(`booked-${chunkStart.getTime()}`);
        }
      });
      setBookedSlots(booked);

      const processed: BookableSlot[] = [];
      const now = new Date();
      rawSlots.forEach((slot) => {
        const startStr =
          slot.startTime.endsWith("Z") || slot.startTime.includes("+07:00")
            ? slot.startTime
            : slot.startTime + "+07:00";
        const endStr =
          slot.endTime.endsWith("Z") || slot.endTime.includes("+07:00")
            ? slot.endTime
            : slot.endTime + "+07:00";

        const start = new Date(startStr);
        const end = new Date(endStr);
        const hours = Math.floor(
          (end.getTime() - start.getTime()) / (1000 * 60 * 60),
        );

        for (let i = 0; i < hours; i++) {
          const slotStartMs = start.getTime() + i * 60 * 60 * 1000;
          const slotEndMs = slotStartMs + 60 * 60 * 1000;
          const slotStart = new Date(slotStartMs);
          const slotEnd = new Date(slotEndMs);

          if (slotStart > now) {
            processed.push({
              id: `${slot.id}_${i}`,
              startTime: slotStart,
              endTime: slotEnd,
              startTimeRaw: slot.startTime,
              endTimeRaw: slot.endTime,
            });
          }
        }
      });

      processed.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
      setAvailableSlots(processed);

      // Automatically jump to the earliest date with a free slot so user never stares at an empty day!
      if (autoJumpToFirstFreeDay) {
        const firstFree = processed.find(
          (s) => !booked.has(`booked-${s.startTime.getTime()}`),
        );
        if (firstFree) {
          const freeDay = getStartOfDay(firstFree.startTime);
          setSelectedDate(freeDay);
          const today = getStartOfDay(new Date());
          const diffDays = Math.floor(
            (freeDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
          );
          if (diffDays >= 7) {
            setCalendarStartDate(freeDay);
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch slots", error);
    } finally {
      setLoadingSlots(false);
    }
  };

  const days = useMemo(() => {
    const arr: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(calendarStartDate);
      d.setDate(d.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, [calendarStartDate]);

  const todayStart = useMemo(() => getStartOfDay(new Date()), []);
  const canGoPrevWeek = calendarStartDate.getTime() > todayStart.getTime();

  const handlePrevWeek = () => {
    const prev = new Date(calendarStartDate);
    prev.setDate(prev.getDate() - 7);
    if (prev.getTime() >= todayStart.getTime()) {
      setCalendarStartDate(prev);
    } else {
      setCalendarStartDate(todayStart);
    }
  };

  const handleNextWeek = () => {
    const next = new Date(calendarStartDate);
    next.setDate(next.getDate() + 7);
    setCalendarStartDate(next);
  };

  const getFreeCountForDate = (date: Date) =>
    availableSlots.filter(
      (slot) =>
        isSameDay(slot.startTime, date) &&
        !bookedSlots.has(`booked-${slot.startTime.getTime()}`),
    ).length;

  const currentSlots = useMemo(
    () => availableSlots.filter((slot) => isSameDay(slot.startTime, selectedDate)),
    [availableSlots, selectedDate],
  );

  // Earliest available date across the next 30 days (for 1-click jump if chosen day is empty)
  const nextAvailableDate = useMemo(() => {
    const first = availableSlots.find(
      (s) => !bookedSlots.has(`booked-${s.startTime.getTime()}`),
    );
    return first ? getStartOfDay(first.startTime) : null;
  }, [availableSlots, bookedSlots]);

  // Group slots into Sáng (<12h), Chiều (12h-18h), Tối (>=18h)
  const groupedSlots = useMemo(() => {
    const morning: BookableSlot[] = [];
    const afternoon: BookableSlot[] = [];
    const evening: BookableSlot[] = [];
    currentSlots.forEach((slot) => {
      const hour = slot.startTime.getHours();
      if (hour < 12) morning.push(slot);
      else if (hour < 18) afternoon.push(slot);
      else evening.push(slot);
    });
    return [
      { id: "morning", label: "Buổi sáng", icon: Sun, slots: morning },
      { id: "afternoon", label: "Buổi chiều", icon: Sunset, slots: afternoon },
      { id: "evening", label: "Buổi tối", icon: Moon, slots: evening },
    ].filter((g) => g.slots.length > 0);
  }, [currentSlots]);

  const formatTimeRange = (start: Date, end: Date) =>
    `${start.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} – ${end.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`;

  const handleScheduleConfirm = () => {
    if (!selectedSlot) {
      setCloseModalOnToastDismiss(false);
      setModalError({
        title: "Chưa chọn khung giờ",
        message: "Vui lòng chọn một khung giờ còn trống trước khi tiếp tục.",
      });
      showWarning(
        "Chưa chọn khung giờ",
        "Vui lòng chọn một khung giờ phù hợp trước khi tiếp tục.",
      );
      return;
    }
    setModalError(null);
    setStep("payment");
  };

  const handlePayment = async () => {
    setModalError(null);

    if (String(user?.id) === mentorId) {
      reportModalError(
        "Không thể tự đặt lịch",
        "Bạn không thể đặt lịch mentorship với chính tài khoản của mình.",
      );
      return;
    }

    if (isRoadmapMentoring && selectedJourney?.hasActiveMentorBooking) {
      reportModalError(
        "Lộ trình đã có Mentor đồng hành",
        "Lộ trình này hiện đã có lịch đồng hành đang hoạt động. Bạn không thể đặt thêm Mentor khác cho cùng lộ trình này.",
      );
      return;
    }

    if (walletBalance === null) {
      reportModalError(
        "Không thể tải thông tin ví",
        "Không thể đọc số dư ví SkillVerse lúc này. Vui lòng thử lại sau giây lát.",
      );
      return;
    }

    if (walletBalance < priceVND) {
      reportModalError(
        "Số dư ví chưa đủ",
        `Bạn cần nạp thêm ${shortfallVND.toLocaleString("vi-VN")} đ vào ví SkillVerse để hoàn tất đặt lịch.`,
      );
      return;
    }

    if (eligibilityBlocking) {
      reportModalError(
        "Mentor chưa đủ điều kiện",
        "Mentor hiện thiếu kỹ năng đã xác thực bắt buộc cho lộ trình/node này.",
      );
      return;
    }

    setIsProcessing(true);

    try {
      if (!isRoadmapMentoring && !selectedSlot) return;

      const buildSlotTimeStr = (rawSlotStr: string, slotId: string): string => {
        const m = rawSlotStr.match(
          /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?(?:([+-]\d{2}:\d{2}))?$/,
        );
        if (!m) throw new Error("Invalid raw slot time: " + rawSlotStr);
        const [, year, month, day, hour, minute, second] = m;

        const idx = parseInt(slotId.split("_").pop() ?? "0", 10);
        let h = parseInt(hour, 10) + idx;
        let d = parseInt(day, 10);
        let mo = parseInt(month, 10);
        let y = parseInt(year, 10);

        if (h >= 24) {
          h -= 24;
          d += 1;
          const daysInMonth = new Date(y, mo, 0).getDate();
          if (d > daysInMonth) {
            d = 1;
            mo += 1;
          }
          if (mo > 12) {
            mo = 1;
            y += 1;
          }
        }

        const pad = (n: number) => String(n).padStart(2, "0");
        return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${minute}:${second}.000+07:00`;
      };

      const startTimeStr = isRoadmapMentoring
        ? (() => {
            const future = new Date(Date.now() + 5 * 60 * 1000);
            const vnTime = new Date(future.getTime() + 7 * 60 * 60 * 1000);
            const pad = (n: number) => String(n).padStart(2, "0");
            return (
              `${vnTime.getUTCFullYear()}-${pad(vnTime.getUTCMonth() + 1)}-${pad(vnTime.getUTCDate())}` +
              `T${pad(vnTime.getUTCHours())}:${pad(vnTime.getUTCMinutes())}:00.000+07:00`
            );
          })()
        : buildSlotTimeStr(selectedSlot!.startTimeRaw, selectedSlot!.id);

      const effectiveJourneyId = isRoadmapMentoring
        ? (selectedJourneyId ?? journeyContext?.journeyId ?? undefined)
        : undefined;

      const bookingPayload = {
        mentorId: Number(mentorId),
        startTime: startTimeStr,
        durationMinutes: isRoadmapMentoring ? 0 : 60,
        priceVnd: priceVND,
        paymentMethod: "WALLET" as const,
        bookingType: journeyContext?.bookingType ?? "GENERAL",
        ...(journeyContext?.journeyId != null
          ? { journeyId: journeyContext.journeyId }
          : {}),
        ...(journeyContext?.nodeId != null
          ? { nodeId: journeyContext.nodeId }
          : {}),
        ...(journeyContext?.nodeSkillId != null
          ? { nodeSkillId: journeyContext.nodeSkillId }
          : {}),
        ...(effectiveJourneyId != null
          ? { journeyId: effectiveJourneyId }
          : {}),
      };

      const booking = await createBookingWithWallet(bookingPayload);
      const link = booking.meetingLink;

      setCloseModalOnToastDismiss(true);
      if (!isRoadmapMentoring) {
        fetchAvailableSlots(false);
      }
      showSuccess(
        "Đặt lịch thành công!",
        link
          ? `Bạn đã đặt lịch cùng ${mentorName}. Phòng họp trực tuyến đã sẵn sàng.`
          : `Bạn đã đặt lịch cùng ${mentorName}. Lịch hẹn đã được ghi nhận trong mục Lịch của tôi.`,
        {
          text: "Hoàn tất",
          onClick: handleToastDismiss,
        },
        true,
      );
    } catch (error: any) {
      console.error(error);
      const parsed = extractBookingErrorMessage(error, {
        isRoadmapMentoring,
        hasActiveMentorBooking: selectedJourney?.hasActiveMentorBooking,
      });
      reportModalError(parsed.title, parsed.message, true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToastDismiss = () => {
    hideToast();
    if (closeModalOnToastDismiss) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const serviceBadgeText = isRoadmapMentoring
    ? "Gói Đồng hành Lộ trình"
    : journeyContext?.bookingType === "JOURNEY_MENTORING"
      ? "Buổi Kick-off Hành trình"
      : "Cố vấn 1:1 · 60 phút";

  const stepOneLabel = isRoadmapMentoring ? "Chọn hành trình" : "Chọn thời gian";
  const showTwoSteps = !(isRoadmapMentoring && journeyContext?.journeyId);
  const monthLabel = calendarStartDate.toLocaleDateString("vi-VN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="bm-overlay"
      onClick={() => !isProcessing && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bm-modal-title"
    >
      <div className="bm-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header with Mentor Identity & Stepper */}
        <div className="bm-header">
          <div className="bm-header-top">
            <div className="bm-mentor-summary">
              {mentorAvatar ? (
                <img
                  src={mentorAvatar}
                  alt={mentorName}
                  className="bm-mentor-avatar"
                />
              ) : (
                <div className="bm-mentor-monogram" aria-hidden="true">
                  {getInitials(mentorName)}
                </div>
              )}

              <div className="bm-mentor-info">
                <span className="bm-service-pill">
                  {isRoadmapMentoring ? (
                    <Target size={11} aria-hidden="true" />
                  ) : (
                    <Calendar size={11} aria-hidden="true" />
                  )}
                  <span>{serviceBadgeText}</span>
                </span>
                <h3 id="bm-modal-title" className="bm-title">
                  Đặt lịch cùng {mentorName}
                </h3>
                {mentorTitle && <p className="bm-subtitle">{mentorTitle}</p>}
              </div>
            </div>

            <button
              type="button"
              className="bm-close-btn"
              onClick={onClose}
              disabled={isProcessing}
              aria-label="Đóng cửa sổ đặt lịch"
            >
              <X size={18} />
            </button>
          </div>

          {showTwoSteps && (
            <div className="bm-stepper" aria-label="Tiến trình đặt lịch">
              <div
                className={`bm-step-item ${
                  step === "payment" ? "is-done" : "is-active"
                }`}
              >
                <span className="bm-step-num">
                  {step === "payment" ? <Check size={12} /> : "1"}
                </span>
                <span>{stepOneLabel}</span>
              </div>

              <div
                className={`bm-step-line ${step === "payment" ? "is-done" : ""}`}
              />

              <div
                className={`bm-step-item ${step === "payment" ? "is-active" : ""}`}
              >
                <span className="bm-step-num">2</span>
                <span>Xác nhận &amp; Thanh toán</span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="bm-body" ref={bodyRef}>
          {modalError && (
            <div className="bm-error-banner" role="alert">
              <AlertCircle size={18} className="bm-error-banner-icon" />
              <div className="bm-error-banner-body">
                <strong>{modalError.title}</strong>
                <p>{modalError.message}</p>
              </div>
              <button
                type="button"
                className="bm-error-banner-close"
                onClick={() => setModalError(null)}
                aria-label="Đóng thông báo lỗi"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {step === "journey" ? (
            <div className="bm-section">
              <h4 className="bm-section-title">
                <Target size={16} />
                Chọn hành trình bạn muốn Mentor đồng hành
              </h4>
              <p className="bm-section-hint">
                Mentor sẽ theo sát tiến độ, đánh giá bài tập và đồng hành xuyên
                suốt lộ trình bạn chọn bên dưới.
              </p>

              {loadingJourneys ? (
                <div className="bm-empty-box">
                  Đang tải danh sách hành trình của bạn...
                </div>
              ) : userJourneys.length === 0 ? (
                <div className="bm-empty-box">
                  <strong>Bạn chưa có hành trình đang hoạt động</strong>
                  <span>
                    Hãy tạo một lộ trình học tập trước khi đăng ký gói Đồng hành
                    lộ trình cùng Mentor.
                  </span>
                </div>
              ) : (
                <div className="bm-journey-list">
                  {userJourneys.map((journey) => {
                    const journeySkills = getJourneySkills(journey);
                    const isSelected = selectedJourneyId === journey.id;
                    const progress = Math.min(
                      Math.max(journey.progressPercentage || 0, 0),
                      100,
                    );
                    return (
                      <button
                        type="button"
                        key={journey.id}
                        onClick={() => {
                          if (journey.hasActiveMentorBooking) {
                            setSelectedJourneyId(null);
                            reportModalError(
                              "Lộ trình này đã có Mentor đồng hành",
                              `Hành trình "${journey.domain || journey.type || "đã chọn"}" hiện đang có lịch đồng hành hoạt động nên không thể đặt trùng thêm Mentor khác. Hãy chọn một hành trình khác hoặc hoàn tất/hủy lịch hiện tại.`,
                              false,
                            );
                            return;
                          }
                          setModalError(null);
                          setSelectedJourneyId(journey.id);
                        }}
                        className={`bm-journey-card ${isSelected ? "is-selected" : ""} ${journey.hasActiveMentorBooking ? "is-blocked" : ""}`}
                      >
                        <div className="bm-journey-head">
                          <div>
                            <h5 className="bm-journey-title">
                              {journey.domain || journey.type || "Hành trình học tập"}
                            </h5>
                            {journey.goal && (
                              <p className="bm-journey-goal">{journey.goal}</p>
                            )}
                          </div>
                          <div className="bm-journey-right">
                            <span className="bm-journey-pct">{progress}%</span>
                            {isSelected && (
                              <CheckCircle2 size={18} color="#38bdf8" />
                            )}
                          </div>
                        </div>

                        <div className="bm-journey-meta">
                          {journey.industry && (
                            <span>
                              <Layers size={12} />
                              {journey.industry}
                            </span>
                          )}
                          {journey.jobRole && (
                            <span>
                              <Briefcase size={12} />
                              {journey.jobRole}
                            </span>
                          )}
                          {journey.currentLevel && (
                            <span>
                              <Target size={12} />
                              Cấp độ: {journey.currentLevel}
                            </span>
                          )}
                        </div>

                        {journeySkills.length > 0 && (
                          <div className="bm-journey-skills">
                            {journeySkills.map((skill) => (
                              <span
                                key={`${journey.id}-${skill}`}
                                className="bm-journey-skill"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="bm-journey-bar">
                          <span
                            className="bm-journey-bar-fill"
                            style={{ width: `${Math.max(progress, 6)}%` }}
                          />
                        </div>

                        {journey.hasActiveMentorBooking && (
                          <span className="bm-journey-notice">
                            <AlertCircle size={13} />
                            <span>
                              Đã có Mentor đồng hành — Không thể đặt trùng
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : step === "schedule" ? (
            <>
              {/* Day Picker */}
              <div className="bm-section">
                <div className="bm-section-head">
                  <h4 className="bm-section-title">
                    <Calendar size={15} />
                    Chọn ngày phù hợp
                  </h4>
                  <div className="bm-week-nav">
                    <span className="bm-month-label">{monthLabel}</span>
                    <button
                      type="button"
                      className="bm-icon-btn"
                      onClick={handlePrevWeek}
                      disabled={!canGoPrevWeek}
                      aria-label="Tuần trước"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="bm-icon-btn"
                      onClick={handleNextWeek}
                      aria-label="Tuần sau"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="bm-days-grid">
                  {days.map((date) => {
                    const isSelected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, todayStart);
                    const freeCount = getFreeCountForDate(date);
                    return (
                      <button
                        type="button"
                        key={date.toISOString()}
                        onClick={() => {
                          setSelectedDate(date);
                          setSelectedSlot(null);
                        }}
                        className={`bm-day-card ${isSelected ? "is-active" : ""} ${freeCount === 0 && !loadingSlots ? "is-empty" : ""}`}
                      >
                        <span className="bm-day-weekday">
                          {isToday
                            ? "H.nay"
                            : date.toLocaleDateString("vi-VN", {
                                weekday: "short",
                              })}
                        </span>
                        <span className="bm-day-num">{date.getDate()}</span>
                        <span
                          className={`bm-day-availability ${freeCount > 0 ? "has-slots" : ""}`}
                        >
                          {freeCount > 0 ? (
                            <>
                              <span className="bm-day-dot" />
                              <span>{freeCount} giờ</span>
                            </>
                          ) : (
                            <span>—</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots Picker */}
              <div className="bm-section">
                <div className="bm-section-head">
                  <h4 className="bm-section-title">
                    <Clock size={15} />
                    Khung giờ ngày{" "}
                    {selectedDate.toLocaleDateString("vi-VN", {
                      weekday: "long",
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </h4>
                </div>

                <div className="bm-slot-legend">
                  <span className="bm-legend-item">
                    <span className="bm-legend-swatch bm-legend-swatch--free" />
                    Còn trống
                  </span>
                  <span className="bm-legend-item">
                    <span className="bm-legend-swatch bm-legend-swatch--selected" />
                    Đang chọn
                  </span>
                  <span className="bm-legend-item">
                    <span className="bm-legend-swatch bm-legend-swatch--booked" />
                    Đã đặt
                  </span>
                </div>

                {loadingSlots ? (
                  <div className="bm-empty-box">
                    Đang tải lịch rảnh của {mentorName}...
                  </div>
                ) : groupedSlots.length === 0 ? (
                  <div className="bm-empty-box">
                    <span>
                      Mentor chưa có khung giờ trống trong ngày này.
                    </span>
                    {nextAvailableDate &&
                      !isSameDay(nextAvailableDate, selectedDate) && (
                        <button
                          type="button"
                          className="bm-jump-btn"
                          onClick={() => {
                            setSelectedDate(nextAvailableDate);
                            setCalendarStartDate(nextAvailableDate);
                          }}
                        >
                          Chuyển đến ngày trống gần nhất (
                          {nextAvailableDate.toLocaleDateString("vi-VN")})
                        </button>
                      )}
                  </div>
                ) : (
                  <div className="bm-period-groups">
                    {groupedSlots.map((group) => {
                      const PeriodIcon = group.icon;
                      return (
                        <div key={group.id} className="bm-period-block">
                          <span className="bm-period-label">
                            <PeriodIcon size={13} aria-hidden="true" />
                            {group.label}
                          </span>
                          <div className="bm-slots-grid">
                            {group.slots.map((slot) => {
                              const isBooked = bookedSlots.has(
                                `booked-${slot.startTime.getTime()}`,
                              );
                              const isSelected = selectedSlot?.id === slot.id;
                              return (
                                <button
                                  type="button"
                                  key={slot.id}
                                  disabled={isBooked}
                                  onClick={() => setSelectedSlot(slot)}
                                  className={`bm-slot-btn ${isSelected ? "is-selected" : ""} ${isBooked ? "is-booked" : ""}`}
                                >
                                  {isBooked && <Lock size={12} />}
                                  <span>
                                    {formatTimeRange(
                                      slot.startTime,
                                      slot.endTime,
                                    )}
                                  </span>
                                  {isBooked && (
                                    <span className="bm-slot-tag">Đã đặt</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Step 2: Confirmation & Wallet Payment */
            <>
              <div className="bm-section">
                <h4 className="bm-section-title">Tóm tắt lịch hẹn</h4>
                <div className="bm-receipt-card">
                  <div className="bm-receipt-row">
                    <span>Mentor</span>
                    <strong>{mentorName}</strong>
                  </div>
                  <div className="bm-receipt-row">
                    <span>Dịch vụ</span>
                    <span>
                      {isRoadmapMentoring
                        ? "Gói Đồng hành Lộ trình"
                        : journeyContext?.bookingType === "JOURNEY_MENTORING"
                          ? "Buổi Kick-off Hành trình"
                          : "Cố vấn 1:1 trực tuyến (60 phút)"}
                    </span>
                  </div>

                  {isRoadmapMentoring &&
                    (selectedJourneyId || journeyContext?.journeyId) && (
                      <div className="bm-receipt-row">
                        <span>Hành trình</span>
                        <span>
                          {selectedJourney?.domain || "Hành trình đã chọn"}
                        </span>
                      </div>
                    )}

                  {isRoadmapMentoring && selectedJourney && (
                    <div className="bm-receipt-row">
                      <span>Kỹ năng trọng tâm</span>
                      <span>
                        {getJourneySkills(selectedJourney).join(", ") ||
                          selectedJourney.skillName ||
                          "Theo lộ trình"}
                      </span>
                    </div>
                  )}

                  {!isRoadmapMentoring && selectedSlot && (
                    <div className="bm-receipt-row">
                      <span>Thời gian</span>
                      <strong>
                        {selectedSlot.startTime.toLocaleDateString("vi-VN", {
                          weekday: "short",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}{" "}
                        ·{" "}
                        {formatTimeRange(
                          selectedSlot.startTime,
                          selectedSlot.endTime,
                        )}
                      </strong>
                    </div>
                  )}

                  <div className="bm-receipt-row bm-receipt-total">
                    <span>Tổng thanh toán</span>
                    <strong>{priceVND.toLocaleString("vi-VN")} đ</strong>
                  </div>
                </div>
              </div>

              {(eligibilityLoading || eligibility || eligibilityError) && (
                <div
                  className={`bm-eligibility-card ${eligibilityBlocking ? "is-blocked" : ""}`}
                >
                  <div className="bm-eligibility-head">
                    <span>Mức độ phù hợp kỹ năng của Mentor</span>
                    <span>
                      {eligibilityLoading ? (
                        <span style={{ color: "#94a3b8" }}>Đang kiểm tra...</span>
                      ) : eligibilityError ? (
                        <span style={{ color: "#f87171" }}>Lỗi kiểm tra</span>
                      ) : eligibility ? (
                        <strong
                          className={
                            getEligibilityDisplayInfo(eligibility.summaryStatus)
                              .badgeClass
                          }
                          style={{
                            padding: 0,
                            background: "transparent",
                            boxShadow: "none",
                          }}
                        >
                          {
                            getEligibilityDisplayInfo(eligibility.summaryStatus)
                              .label
                          }{" "}
                          ({eligibility.overallMatchPercent}%)
                        </strong>
                      ) : null}
                    </span>
                  </div>

                  {eligibilityError && (
                    <div style={{ color: "#fca5a5" }}>{eligibilityError}</div>
                  )}

                  {eligibility?.nodes?.slice(0, 3).map((node) => {
                    const missingText = getMissingSkillsText(node);
                    return (
                      <div
                        className="bm-eligibility-node"
                        key={node.nodeId || node.title || node.status}
                      >
                        <span>{node.title || node.nodeId || "Chặng học"}</span>
                        <span>
                          {node.matchPercent}%
                          {missingText ? ` · Thiếu: ${missingText}` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="bm-section">
                <h4 className="bm-section-title">Phương thức thanh toán</h4>
                <div
                  className={`bm-wallet-card ${isInsufficientBalance ? "is-insufficient" : ""}`}
                >
                  <div className="bm-wallet-top">
                    <div className="bm-wallet-icon">
                      <Wallet size={20} />
                    </div>
                    <div className="bm-wallet-meta">
                      <div className="bm-wallet-name">Ví SkillVerse</div>
                      <div className="bm-wallet-balance">
                        Số dư hiện tại:{" "}
                        <strong>
                          {walletBalance !== null
                            ? `${walletBalance.toLocaleString("vi-VN")} đ`
                            : "Đang tải..."}
                        </strong>
                      </div>
                    </div>
                    {!isInsufficientBalance && walletBalance !== null && (
                      <CheckCircle2 size={20} color="#34d399" />
                    )}
                  </div>

                  {walletBalance !== null && (
                    <div className="bm-wallet-after">
                      {isInsufficientBalance ? (
                        <>
                          <span className="bm-wallet-shortfall">
                            <AlertCircle size={14} />
                            Cần nạp thêm {shortfallVND.toLocaleString("vi-VN")} đ
                          </span>
                          <Link
                            to="/my-wallet"
                            className="bm-topup-link"
                            onClick={onClose}
                          >
                            Nạp tiền ngay
                            <ArrowRight size={13} />
                          </Link>
                        </>
                      ) : (
                        <>
                          <span>Số dư dự kiến sau khi thanh toán</span>
                          <strong>
                            {(walletBalance - priceVND).toLocaleString("vi-VN")}{" "}
                            đ
                          </strong>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Clear Action Footer */}
        <div className="bm-footer">
          {step === "journey" ? (
            <>
              <div className="bm-footer-summary">
                <span className="bm-footer-label">Gói đồng hành lộ trình</span>
                <span className="bm-footer-value">
                  {priceVND.toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="bm-footer-actions">
                <button
                  type="button"
                  className="bm-btn-primary"
                  onClick={() => {
                    if (!selectedJourneyId) {
                      reportModalError(
                        "Chưa chọn hành trình hợp lệ",
                        "Vui lòng chọn một hành trình chưa có Mentor đồng hành để tiếp tục.",
                        false,
                      );
                      return;
                    }
                    if (selectedJourney?.hasActiveMentorBooking) {
                      reportModalError(
                        "Lộ trình này đã có Mentor đồng hành",
                        "Hành trình này hiện đã có lịch đồng hành hoạt động nên không thể đặt thêm.",
                        false,
                      );
                      return;
                    }
                    setModalError(null);
                    setStep("payment");
                  }}
                  disabled={
                    !selectedJourneyId ||
                    Boolean(selectedJourney?.hasActiveMentorBooking)
                  }
                >
                  <span>Tiếp tục</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          ) : step === "schedule" ? (
            <>
              <div className="bm-footer-summary">
                <span className="bm-footer-label">
                  {selectedSlot
                    ? `${selectedSlot.startTime.toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                      })} · ${formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}`
                    : "Chưa chọn khung giờ"}
                </span>
                <span className="bm-footer-value">
                  {priceVND.toLocaleString("vi-VN")} đ / 60 phút
                </span>
              </div>
              <div className="bm-footer-actions">
                <button
                  type="button"
                  className="bm-btn-primary"
                  onClick={handleScheduleConfirm}
                  disabled={!selectedSlot}
                >
                  <span>Tiếp tục</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="bm-footer-actions" style={{ width: "100%" }}>
                {showTwoSteps && (
                  <button
                    type="button"
                    className="bm-btn-ghost"
                    onClick={() => {
                      setModalError(null);
                      setStep(isRoadmapMentoring ? "journey" : "schedule");
                    }}
                    disabled={isProcessing}
                  >
                    <ArrowLeft size={15} />
                    <span>Quay lại</span>
                  </button>
                )}

                <button
                  type="button"
                  className="bm-btn-primary"
                  style={{ flex: 1 }}
                  onClick={handlePayment}
                  disabled={
                    isProcessing ||
                    eligibilityLoading ||
                    Boolean(eligibilityBlocking) ||
                    isInsufficientBalance
                  }
                >
                  {isProcessing
                    ? "Đang xác nhận đặt lịch..."
                    : `Xác nhận & Thanh toán ${priceVND.toLocaleString("vi-VN")} đ`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <Toast
        type={toast.type}
        title={toast.title}
        message={toast.message}
        isVisible={toast.isVisible}
        onClose={handleToastDismiss}
        useOverlay={true}
        actionButton={toast.actionButton}
      />
    </div>
  );
};

export default BookingModal;
