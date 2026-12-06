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

export type RatingTone = "danger" | "warn" | "neutral" | "good" | "excellent";

export interface RatingStatusMeta {
  star: number;
  label: string;
  description: string;
  tone: RatingTone;
}

export const RATING_LABELS_VI: Record<number, RatingStatusMeta> = {
  1: {
    star: 1,
    label: "Tệ",
    description: "Trải nghiệm chưa tốt, cần sớm khắc phục",
    tone: "danger",
  },
  2: {
    star: 2,
    label: "Chưa hài lòng",
    description: "Còn một số điểm bất tiện cần cải thiện",
    tone: "warn",
  },
  3: {
    star: 3,
    label: "Bình thường",
    description: "Đáp ứng cơ bản, vẫn có thể tối ưu thêm",
    tone: "neutral",
  },
  4: {
    star: 4,
    label: "Hài lòng",
    description: "Trải nghiệm tốt và hữu ích cho việc học",
    tone: "good",
  },
  5: {
    star: 5,
    label: "Rất hài lòng",
    description: "Trải nghiệm tuyệt vời, vượt mong đợi",
    tone: "excellent",
  },
};

export const RATING_STATUS_ORDER: readonly number[] = [5, 4, 3, 2, 1];

export const getRatingStatusMeta = (rating?: number | null): RatingStatusMeta => {
  const clamped = Math.max(1, Math.min(5, Math.round(Number(rating || 5))));
  return RATING_LABELS_VI[clamped] || RATING_LABELS_VI[5];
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
