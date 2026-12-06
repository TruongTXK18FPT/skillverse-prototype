export type PlatformReviewSentiment = "ALL" | "POSITIVE" | "NEUTRAL" | "NEGATIVE";

export interface PlatformReview {
  id: number;
  userId: number;
  userFullName: string;
  userEmail: string | null;
  userAvatar: string | null;
  userRole: string;
  userRoleLabel: string;
  rating: number;
  title: string | null;
  comment: string;
  experienceTag: string | null;
  negative: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformReviewRequest {
  rating: number;
  title?: string;
  comment: string;
  experienceTag?: string;
}

export interface PlatformReviewStats {
  totalReviews: number;
  averageRating: number;
  fiveStarCount: number;
  fourStarCount: number;
  threeStarCount: number;
  twoStarCount: number;
  oneStarCount: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
}

export interface PlatformReviewPageResponse {
  content: PlatformReview[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface PublicPlatformReviewQuery {
  rating?: number | null;
  page?: number;
  size?: number;
  sort?: string;
}

export interface AdminPlatformReviewQuery {
  search?: string;
  rating?: number | null;
  sentiment?: PlatformReviewSentiment;
  page?: number;
  size?: number;
  sort?: string;
}

export const PLATFORM_REVIEW_EXPERIENCE_TAGS: readonly string[] = [
  "Tổng thể nền tảng",
  "Lộ trình AI",
  "Mentor 1:1",
  "Khóa học & Dự án",
  "Portfolio & CV",
  "Giao diện & Trải nghiệm",
  "Cơ hội việc làm",
];

export const RATING_LABELS_VI: Record<number, { label: string; tone: "danger" | "warn" | "neutral" | "good" | "excellent" }> = {
  1: { label: "Rất chưa hài lòng", tone: "danger" },
  2: { label: "Cần cải thiện nhiều", tone: "warn" },
  3: { label: "Trải nghiệm ổn", tone: "neutral" },
  4: { label: "Rất hài lòng", tone: "good" },
  5: { label: "Tuyệt vời xuất sắc!", tone: "excellent" },
};

export const EMPTY_PLATFORM_REVIEW_STATS: PlatformReviewStats = {
  totalReviews: 0,
  averageRating: 0,
  fiveStarCount: 0,
  fourStarCount: 0,
  threeStarCount: 0,
  twoStarCount: 0,
  oneStarCount: 0,
  positiveCount: 0,
  neutralCount: 0,
  negativeCount: 0,
};

export const getReviewerInitials = (fullName?: string | null): string => {
  const cleaned = (fullName || "").trim();
  if (!cleaned) return "SV";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
};

export const formatReviewDateVi = (isoDate?: string | null): string => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const formatReviewDateTimeVi = (isoDate?: string | null): string => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
