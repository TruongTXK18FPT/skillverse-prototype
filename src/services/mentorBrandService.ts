import axiosInstance from "./axiosInstance";
import {
  MentorBrandMediaUploadResponse,
  MentorBrandResponse,
  MentorBrandUpdateRequest,
} from "../types/MentorBrand";

export type MentorBrandMediaAssetType =
  | "cutout"
  | "portrait"
  | "cover"
  | "avatar"
  | "video"
  | "press-cover";

const mentorBrandService = {
  /**
   * Fetch current authenticated mentor's Personal Brand Studio profile.
   */
  getMyBrandProfile: async (): Promise<MentorBrandResponse> => {
    const response = await axiosInstance.get<MentorBrandResponse>(
      "/api/mentors/brand/me",
    );
    return response.data;
  },

  /**
   * Save and publish current mentor's Personal Brand landing page.
   */
  updateMyBrandProfile: async (
    payload: MentorBrandUpdateRequest,
  ): Promise<MentorBrandResponse> => {
    const response = await axiosInstance.put<MentorBrandResponse>(
      "/api/mentors/brand/me",
      payload,
    );
    return response.data;
  },

  /**
   * Upload a media asset (cutout PNG, studio portrait, cover banner, avatar, video, press cover).
   */
  uploadBrandMedia: async (
    file: File,
    assetType: MentorBrandMediaAssetType,
  ): Promise<MentorBrandMediaUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("assetType", assetType);

    const response = await axiosInstance.post<MentorBrandMediaUploadResponse>(
      "/api/mentors/brand/me/media",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: assetType === "video" ? 180000 : 60000,
      },
    );
    return response.data;
  },

  /**
   * Fetch all media assets previously uploaded by the mentor for their Personal Brand library.
   */
  getMyBrandMediaLibrary: async (): Promise<MentorBrandMediaUploadResponse[]> => {
    const response = await axiosInstance.get<MentorBrandMediaUploadResponse[]>(
      "/api/mentors/brand/me/media",
    );
    return response.data;
  },

  /**
   * Delete a media asset from the mentor's Personal Brand library.
   */
  deleteBrandMedia: async (mediaId: number): Promise<void> => {
    await axiosInstance.delete(`/api/mentors/brand/me/media/${mediaId}`);
  },

  /**
   * Public SEO-friendly fetch by custom URL slug.
   */
  getPublicBrandBySlug: async (slug: string): Promise<MentorBrandResponse> => {
    const response = await axiosInstance.get<MentorBrandResponse>(
      `/api/mentors/brand/slug/${encodeURIComponent(slug)}`,
    );
    return response.data;
  },

  /**
   * Public fetch by mentor user ID.
   */
  getPublicBrandByMentorId: async (
    mentorId: number | string,
  ): Promise<MentorBrandResponse> => {
    const response = await axiosInstance.get<MentorBrandResponse>(
      `/api/mentors/brand/${mentorId}`,
    );
    return response.data;
  },
};

export default mentorBrandService;
