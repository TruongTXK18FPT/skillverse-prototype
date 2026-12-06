import axiosInstance from "./axiosInstance";
import {
  AdminPlatformReviewQuery,
  EMPTY_PLATFORM_REVIEW_STATS,
  PlatformReview,
  PlatformReviewPageResponse,
  PlatformReviewRequest,
  PlatformReviewStats,
  PublicPlatformReviewQuery,
} from "../data/platformReviewDTOs";

const normalizeReview = (raw: Partial<PlatformReview>): PlatformReview => {
  const rating = Number(raw.rating ?? 0);
  return {
    id: Number(raw.id ?? 0),
    userId: Number(raw.userId ?? 0),
    userFullName: raw.userFullName?.trim() || "Thành viên SkillVerse",
    userEmail: raw.userEmail ?? null,
    userAvatar: raw.userAvatar ?? null,
    userRole: raw.userRole || "USER",
    userRoleLabel: raw.userRoleLabel || "Học viên",
    rating,
    title: raw.title ?? null,
    comment: raw.comment ?? "",
    experienceTag: raw.experienceTag ?? null,
    negative: typeof raw.negative === "boolean" ? raw.negative : rating <= 2,
    createdAt: raw.createdAt ?? "",
    updatedAt: raw.updatedAt ?? "",
  };
};

const normalizePage = (data: unknown): PlatformReviewPageResponse => {
  const record = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const rawContent = Array.isArray(record.content) ? record.content : [];
  const totalPages = Number(record.totalPages ?? 0);
  const totalElements = Number(record.totalElements ?? rawContent.length);
  const size = Number(record.size ?? rawContent.length);
  const number = Number(record.number ?? 0);

  return {
    content: rawContent.map((item) => normalizeReview(item as Partial<PlatformReview>)),
    totalPages,
    totalElements,
    size,
    number,
    first: typeof record.first === "boolean" ? record.first : number <= 0,
    last: typeof record.last === "boolean" ? record.last : totalPages === 0 || number >= totalPages - 1,
  };
};

const normalizeStats = (data: Partial<PlatformReviewStats> | null | undefined): PlatformReviewStats => {
  if (!data) return { ...EMPTY_PLATFORM_REVIEW_STATS };
  const five = Number(data.fiveStarCount ?? 0);
  const four = Number(data.fourStarCount ?? 0);
  const three = Number(data.threeStarCount ?? 0);
  const two = Number(data.twoStarCount ?? 0);
  const one = Number(data.oneStarCount ?? 0);

  return {
    totalReviews: Number(data.totalReviews ?? five + four + three + two + one),
    averageRating: Number(data.averageRating ?? 0),
    fiveStarCount: five,
    fourStarCount: four,
    threeStarCount: three,
    twoStarCount: two,
    oneStarCount: one,
    positiveCount: Number(data.positiveCount ?? five + four),
    neutralCount: Number(data.neutralCount ?? three),
    negativeCount: Number(data.negativeCount ?? two + one),
  };
};

class PlatformReviewService {
  async getShowcaseReviews(limit: number = 24): Promise<PlatformReview[]> {
    const response = await axiosInstance.get<PlatformReview[]>("/public/platform-reviews/showcase", {
      params: { limit },
    });
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map((item) => normalizeReview(item));
  }

  async getPublicReviews(query: PublicPlatformReviewQuery = {}): Promise<PlatformReviewPageResponse> {
    const params: Record<string, string | number> = {
      page: query.page ?? 0,
      size: query.size ?? 12,
      sort: query.sort ?? "createdAt,desc",
    };
    if (query.rating !== undefined && query.rating !== null) {
      params.rating = query.rating;
    }

    const response = await axiosInstance.get("/public/platform-reviews", { params });
    return normalizePage(response.data);
  }

  async getPublicStats(): Promise<PlatformReviewStats> {
    const response = await axiosInstance.get<PlatformReviewStats>("/public/platform-reviews/stats");
    return normalizeStats(response.data);
  }

  async getMyReview(): Promise<PlatformReview | null> {
    const response = await axiosInstance.get<PlatformReview | "">("/platform-reviews/me", {
      validateStatus: (status) => status === 200 || status === 204,
    });
    if (response.status === 204 || !response.data) {
      return null;
    }
    return normalizeReview(response.data);
  }

  async createReview(payload: PlatformReviewRequest): Promise<PlatformReview> {
    const response = await axiosInstance.post<PlatformReview>("/platform-reviews", payload);
    return normalizeReview(response.data);
  }

  async updateMyReview(payload: PlatformReviewRequest): Promise<PlatformReview> {
    const response = await axiosInstance.put<PlatformReview>("/platform-reviews/me", payload);
    return normalizeReview(response.data);
  }

  async deleteMyReview(): Promise<void> {
    await axiosInstance.delete("/platform-reviews/me");
  }

  async getAdminReviews(query: AdminPlatformReviewQuery = {}): Promise<PlatformReviewPageResponse> {
    const params: Record<string, string | number> = {
      page: query.page ?? 0,
      size: query.size ?? 15,
      sort: query.sort ?? "createdAt,desc",
    };
    if (query.search && query.search.trim()) {
      params.search = query.search.trim();
    }
    if (query.rating !== undefined && query.rating !== null) {
      params.rating = query.rating;
    }
    if (query.sentiment && query.sentiment !== "ALL") {
      params.sentiment = query.sentiment;
    }

    const response = await axiosInstance.get("/admin/platform-reviews", { params });
    return normalizePage(response.data);
  }

  async getAdminStats(): Promise<PlatformReviewStats> {
    const response = await axiosInstance.get<PlatformReviewStats>("/admin/platform-reviews/stats");
    return normalizeStats(response.data);
  }

  async deleteReviewAdmin(reviewId: number): Promise<void> {
    await axiosInstance.delete(`/admin/platform-reviews/${reviewId}`);
  }

  async deleteReviewsBatchAdmin(reviewIds: number[]): Promise<number> {
    const response = await axiosInstance.delete<{ deletedCount?: number }>("/admin/platform-reviews/batch", {
      data: reviewIds,
    });
    return Number(response.data?.deletedCount ?? reviewIds.length);
  }
}

const platformReviewService = new PlatformReviewService();
export default platformReviewService;
