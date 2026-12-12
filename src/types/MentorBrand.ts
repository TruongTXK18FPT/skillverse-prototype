import {
  ExternalCertificateDTO,
  PortfolioEducationDTO,
  PortfolioProjectDTO,
  PortfolioVerifiedSkillDetailDTO,
  PortfolioWorkExperienceDTO,
} from "../data/portfolioDTOs";

export type BrandSectionId =
  | "hero"
  | "metrics"
  | "story"
  | "video"
  | "press"
  | "mentorship-offer"
  | "projects"
  | "reviews";

export type HeroLayoutMode = "split-right" | "split-left" | "centered-stage";
export type VideoPlacementMode = "left" | "right" | "full-wide";
export type PressLayoutMode = "grid" | "spotlight";
export type BackdropStyle =
  | "cosmic-starfield"
  | "nebula-grid"
  | "aurora-mesh"
  | "cyber-obsidian";

export type MentorProfileStyleId =
  | "tech-executive"
  | "keynote-speaker"
  | "startup-founder"
  | "executive-advisor"
  | "creative-director"
  | "academic-mentor";

export interface BrandSectionBlock {
  id: BrandSectionId;
  visible: boolean;
  titleOverride?: string;
  layout?: string;
}

export interface BrandMetricItem {
  id: string;
  value: string;
  label: string;
}

export interface BrandPressArticle {
  id: string;
  title: string;
  source: string;
  date: string;
  excerpt: string;
  url: string;
  coverImageUrl?: string;
  badge?: string;
}

export interface BrandAchievementItem {
  id: string;
  title: string;
  issuer?: string;
  year?: string;
  description?: string;
}

export interface BrandFeaturedVideo {
  enabled: boolean;
  url: string;
  title: string;
  caption: string;
  placement: VideoPlacementMode;
  posterUrl?: string;
}

export interface BrandSocialLinks {
  linkedin?: string;
  github?: string;
  website?: string;
  youtube?: string;
  facebook?: string;
  tiktok?: string;
}

export interface BrandSeoConfig {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogImageUrl?: string;
}

export interface MentorBrandConfig {
  version: number;
  profileStyle: MentorProfileStyleId;
  accentColor: string;
  backdropStyle: BackdropStyle;
  heroLayout: HeroLayoutMode;
  pressLayout: PressLayoutMode;

  heroBadge: string;
  heroHeadline: string;
  heroStatement: string;
  floatingHudLabel: string;

  cutoutImageUrl: string;
  cutoutImagePublicId?: string;
  studioPortraitUrl: string;
  studioPortraitPublicId?: string;
  coverBannerUrl: string;
  coverBannerPublicId?: string;

  storyTitle: string;
  storyParagraphs: string[];
  mentoringPhilosophy: string;
  storyImageCaption: string;

  metrics: BrandMetricItem[];
  featuredVideo: BrandFeaturedVideo;
  pressArticles: BrandPressArticle[];
  achievements: BrandAchievementItem[];

  primaryCtaLabel: string;
  showBookingCta: boolean;
  showCoursesShowcase: boolean;
  showReviews: boolean;

  socialLinks: BrandSocialLinks;
  seo: BrandSeoConfig;
  sections: BrandSectionBlock[];
}

export interface MentorBrandResponse {
  mentorId: number;
  slug: string | null;
  fullName: string;
  email?: string;
  professionalTitle?: string | null;
  tagline?: string | null;
  bio?: string | null;
  location?: string | null;
  yearsOfExperience?: number | null;

  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  videoIntroUrl?: string | null;
  signatureUrl?: string | null;

  hourlyRate?: number | null;
  roadmapMentoringPrice?: number | null;
  preChatEnabled?: boolean | null;

  ratingAverage?: number | null;
  ratingCount?: number | null;
  totalStudents?: number | null;
  portfolioViews?: number | null;
  skillPoints?: number | null;
  currentLevel?: number | null;
  badges?: string[];
  skills?: string[];
  achievements?: string[];

  socialLinks?: {
    linkedin?: string | null;
    github?: string | null;
    website?: string | null;
  } | null;

  identityVerified: boolean;
  brandSetupCompleted: boolean;
  brandPublished: boolean;
  brandConfig?: string | null;

  metaDescription?: string | null;
  keywords?: string | null;

  workExperiences?: PortfolioWorkExperienceDTO[];
  educationHistory?: PortfolioEducationDTO[];
  projects?: PortfolioProjectDTO[];
  certificates?: ExternalCertificateDTO[];
  verifiedSkillDetails?: PortfolioVerifiedSkillDetailDTO[];

  createdAt?: string;
  updatedAt?: string;
}

export interface MentorBrandUpdateRequest {
  brandConfig: string;
  brandSetupCompleted?: boolean;
  brandPublished?: boolean;
  customUrlSlug?: string;
  fullName?: string;
  professionalTitle?: string;
  tagline?: string;
  bio?: string;
  location?: string;
  yearsOfExperience?: number;
  hourlyRate?: number;
  roadmapMentoringPrice?: number;
  avatarUrl?: string;
  coverImageUrl?: string;
  videoIntroUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioWebsiteUrl?: string;
  topSkills?: string;
  achievements?: string;
  metaDescription?: string;
  keywords?: string;
  preChatEnabled?: boolean;
}

export interface MentorBrandMediaUploadResponse {
  id?: number;
  url: string;
  publicId: string;
  assetType: string;
  resourceType: string;
  fileName?: string;
  fileSize?: number;
  duplicate?: boolean;
  uploadedAt?: string;
}

export interface BrandSectionMeta {
  id: BrandSectionId;
  defaultTitle: string;
  shortDesc: string;
  locked?: boolean;
}

export const BRAND_SECTION_REGISTRY: BrandSectionMeta[] = [
  {
    id: "hero",
    defaultTitle: "Phần mở đầu & ảnh của bạn",
    shortDesc: "Ảnh xóa nền mặc vest, ảnh bìa, giới thiệu ngắn và nút đặt lịch",
    locked: true,
  },
  {
    id: "metrics",
    defaultTitle: "Con số nổi bật",
    shortDesc: "4 con số ngắn gọn tạo niềm tin ngay lập tức",
  },
  {
    id: "story",
    defaultTitle: "Câu chuyện & dấu ấn",
    shortDesc: "Kể câu chuyện cá nhân, triết lý dẫn dắt và các dấu ấn nổi bật",
  },
  {
    id: "video",
    defaultTitle: "Clip giới thiệu",
    shortDesc: "Video chia sẻ đặt bên trái, bên phải hoặc toàn chiều rộng",
  },
  {
    id: "press",
    defaultTitle: "Truyền thông & bài báo",
    shortDesc: "Các bài báo, phỏng vấn hoặc bài viết nổi bật về bạn",
  },
  {
    id: "mentorship-offer",
    defaultTitle: "Cố vấn & khóa học",
    shortDesc: "Lịch cố vấn 1:1, đồng hành lộ trình và khóa học đang dạy",
  },
  {
    id: "projects",
    defaultTitle: "Dự án tiêu biểu",
    shortDesc: "Sản phẩm thực tế hiển thị gọn, không bể ảnh",
  },
  {
    id: "reviews",
    defaultTitle: "Cảm nhận học viên",
    shortDesc: "Đánh giá từ học viên đã đồng hành",
  },
];

export const DEFAULT_BRAND_SECTIONS: BrandSectionBlock[] =
  BRAND_SECTION_REGISTRY.map((meta) => ({
    id: meta.id,
    visible: true,
  }));

export const BRAND_ACCENT_PRESETS: { name: string; color: string }[] = [
  { name: "Xanh Cyan", color: "#00e5ff" },
  { name: "Xanh Bầu Trời", color: "#38bdf8" },
  { name: "Tím Vũ Trụ", color: "#a855f7" },
  { name: "Xanh Ngọc", color: "#10b981" },
  { name: "Vàng Hoàng Kim", color: "#f59e0b" },
  { name: "Đỏ San Hô", color: "#f43f5e" },
];

export interface MentorProfileStylePreset {
  id: MentorProfileStyleId;
  name: string;
  subtitle: string;
  bestFor: string;
  accentColor: string;
  backdropStyle: BackdropStyle;
  heroLayout: HeroLayoutMode;
  videoPlacement: VideoPlacementMode;
  pressLayout: PressLayoutMode;
  sectionOrder: BrandSectionId[];
}

export const MENTOR_PROFILE_STYLES: MentorProfileStylePreset[] = [
  {
    id: "tech-executive",
    name: "Chuyên gia Công nghệ",
    subtitle: "Ảnh xóa nền bên phải • Sân khấu Neon sắc nét",
    bestFor: "Tech Lead, Kỹ sư AI, Architect",
    accentColor: "#00e5ff",
    backdropStyle: "cosmic-starfield",
    heroLayout: "split-right",
    videoPlacement: "right",
    pressLayout: "grid",
    sectionOrder: [
      "hero",
      "metrics",
      "story",
      "video",
      "mentorship-offer",
      "projects",
      "press",
      "reviews",
    ],
  },
  {
    id: "keynote-speaker",
    name: "Diễn giả & Nhà sáng tạo",
    subtitle: "Ảnh chính giữa • Ưu tiên Clip & Báo chí",
    bestFor: "Diễn giả, Creator, Trainer",
    accentColor: "#a855f7",
    backdropStyle: "aurora-mesh",
    heroLayout: "centered-stage",
    videoPlacement: "full-wide",
    pressLayout: "spotlight",
    sectionOrder: [
      "hero",
      "video",
      "press",
      "story",
      "metrics",
      "mentorship-offer",
      "reviews",
      "projects",
    ],
  },
  {
    id: "startup-founder",
    name: "Nhà sáng lập & Khởi nghiệp",
    subtitle: "Ảnh bên trái • Đậm chất lãnh đạo",
    bestFor: "Founder, CEO, Product Lead",
    accentColor: "#10b981",
    backdropStyle: "nebula-grid",
    heroLayout: "split-left",
    videoPlacement: "left",
    pressLayout: "grid",
    sectionOrder: [
      "hero",
      "metrics",
      "story",
      "press",
      "mentorship-offer",
      "projects",
      "video",
      "reviews",
    ],
  },
  {
    id: "executive-advisor",
    name: "Cố vấn Cấp cao",
    subtitle: "Vàng Hoàng Kim • Tối giản sang trọng",
    bestFor: "C-Level, Quản lý cấp cao",
    accentColor: "#f59e0b",
    backdropStyle: "cyber-obsidian",
    heroLayout: "split-right",
    videoPlacement: "right",
    pressLayout: "spotlight",
    sectionOrder: [
      "hero",
      "story",
      "metrics",
      "press",
      "mentorship-offer",
      "reviews",
      "projects",
      "video",
    ],
  },
  {
    id: "creative-director",
    name: "Thiết kế & Sáng tạo",
    subtitle: "Đỏ San Hô • Dự án dẫn đầu",
    bestFor: "UI/UX Lead, Creative, Marketing",
    accentColor: "#f43f5e",
    backdropStyle: "aurora-mesh",
    heroLayout: "split-left",
    videoPlacement: "full-wide",
    pressLayout: "grid",
    sectionOrder: [
      "hero",
      "projects",
      "story",
      "video",
      "press",
      "mentorship-offer",
      "metrics",
      "reviews",
    ],
  },
  {
    id: "academic-mentor",
    name: "Giảng viên & Đào tạo",
    subtitle: "Xanh Bầu Trời • Khóa học rõ ràng",
    bestFor: "Giảng viên, Chuyên gia đào tạo",
    accentColor: "#38bdf8",
    backdropStyle: "cosmic-starfield",
    heroLayout: "split-right",
    videoPlacement: "left",
    pressLayout: "grid",
    sectionOrder: [
      "hero",
      "metrics",
      "mentorship-offer",
      "story",
      "press",
      "reviews",
      "projects",
      "video",
    ],
  },
];

function safeParseStringArray(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Tự động nhận diện tên tờ báo / nền tảng từ đường dẫn bài viết
 */
export function detectSourceFromUrl(url: string): string {
  try {
    const host = new URL(url.trim()).hostname.replace(/^www\./i, "").toLowerCase();
    if (host.includes("vnexpress")) return "VnExpress";
    if (host.includes("cafef")) return "CafeF";
    if (host.includes("cafebiz")) return "CafeBiz";
    if (host.includes("dantri")) return "Dân Trí";
    if (host.includes("tuoitre")) return "Tuổi Trẻ";
    if (host.includes("thanhnien")) return "Thanh Niên";
    if (host.includes("vietnamnet")) return "VietNamNet";
    if (host.includes("fpt.edu.vn")) return "Đại học FPT";
    if (host.includes("medium.com")) return "Medium";
    if (host.includes("linkedin.com")) return "LinkedIn";
    if (host.includes("facebook.com")) return "Facebook";
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "YouTube";
    return host.split(".")[0].toUpperCase();
  } catch {
    return "";
  }
}

export function createDefaultMentorBrandConfig(
  data?: Partial<MentorBrandResponse>,
): MentorBrandConfig {
  const fullName = data?.fullName || "Mentor SkillVerse";
  const specialization = data?.professionalTitle || "Chuyên gia & Cố vấn nghề nghiệp";
  const years = data?.yearsOfExperience ?? 3;
  const rating =
    data?.ratingAverage && data.ratingAverage > 0
      ? `${data.ratingAverage.toFixed(1)}★`
      : "5.0★";
  const students = data?.totalStudents ?? 0;

  const initialAchievements: BrandAchievementItem[] = (data?.achievements || [])
    .filter(Boolean)
    .map((text, idx) => ({
      id: `ach-${idx + 1}`,
      title: text,
    }));

  const rawKeywords = safeParseStringArray(data?.keywords);
  const fallbackKeywords =
    rawKeywords.length > 0
      ? rawKeywords
      : [fullName, specialization, "Mentor SkillVerse", ...(data?.skills || []).slice(0, 5)];

  return {
    version: 2,
    profileStyle: "tech-executive",
    accentColor: "#00e5ff",
    backdropStyle: "cosmic-starfield",
    heroLayout: "split-right",
    pressLayout: "grid",

    heroBadge: data?.identityVerified
      ? "MENTOR ĐÃ XÁC THỰC • SKILLVERSE"
      : "MENTOR SKILLVERSE",
    heroHeadline:
      data?.tagline ||
      `Đồng hành thực chiến cùng ${fullName} trong lĩnh vực ${specialization}`,
    heroStatement:
      data?.bio ||
      "Chia sẻ kinh nghiệm từ dự án thật, giúp bạn đi đúng hướng và xây dựng nền tảng sự nghiệp vững chắc.",
    floatingHudLabel: "Đang mở lịch cố vấn 1:1",

    cutoutImageUrl: "",
    studioPortraitUrl: data?.avatarUrl || "",
    coverBannerUrl: data?.coverImageUrl || "",

    storyTitle: `Câu chuyện & hành trình của ${fullName}`,
    storyParagraphs: data?.bio
      ? data.bio
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [
          "Mỗi bước ngoặt nghề nghiệp đều bắt đầu từ việc có đúng người dẫn đường và phương pháp rèn luyện thực tế.",
          "Tại SkillVerse, tôi đồng hành cùng học viên qua bài toán thật, phản hồi trực tiếp và định hướng lộ trình rõ ràng.",
        ],
    mentoringPhilosophy:
      "Học đúng trọng tâm — thực hành trên dự án thật — tạo ra kết quả đo lường được.",
    storyImageCaption: `${fullName} • ${specialization}`,

    metrics: [
      { id: "m-1", value: `${years}+ năm`, label: "Kinh nghiệm thực chiến" },
      { id: "m-2", value: rating, label: "Đánh giá từ học viên" },
      {
        id: "m-3",
        value: students > 0 ? `${students}+` : "1:1",
        label: students > 0 ? "Học viên đồng hành" : "Cố vấn cá nhân hóa",
      },
      {
        id: "m-4",
        value: `${(data?.verifiedSkillDetails?.length || data?.skills?.length || 0) || 5}+`,
        label: "Kỹ năng chuyên sâu",
      },
    ],

    featuredVideo: {
      enabled: Boolean(data?.videoIntroUrl),
      url: data?.videoIntroUrl || "",
      title: `Chia sẻ từ ${fullName}`,
      caption:
        "Xem nhanh phong cách hướng dẫn và cách tôi đồng hành cùng học viên qua từng mục tiêu.",
      placement: "right",
      posterUrl: data?.coverImageUrl || "",
    },

    pressArticles: [],
    achievements: initialAchievements,

    primaryCtaLabel: "Đặt lịch cố vấn 1:1",
    showBookingCta: true,
    showCoursesShowcase: true,
    showReviews: true,

    socialLinks: {
      linkedin: data?.socialLinks?.linkedin || "",
      github: data?.socialLinks?.github || "",
      website: data?.socialLinks?.website || "",
      youtube: "",
      facebook: "",
      tiktok: "",
    },

    seo: {
      metaTitle: `${fullName} – ${specialization} | Mentor SkillVerse`,
      metaDescription:
        data?.metaDescription ||
        `${fullName} (${specialization}) — Trang thương hiệu cá nhân Mentor trên SkillVerse. Đặt lịch cố vấn 1:1, khám phá câu chuyện và dự án thực chiến.`,
      keywords: fallbackKeywords,
      ogImageUrl: data?.coverImageUrl || data?.avatarUrl || "",
    },

    sections: DEFAULT_BRAND_SECTIONS.map((s) => ({ ...s })),
  };
}

export function parseMentorBrandConfig(
  raw: string | null | undefined,
  response?: Partial<MentorBrandResponse>,
): MentorBrandConfig {
  const defaults = createDefaultMentorBrandConfig(response);
  if (!raw || !raw.trim()) {
    return defaults;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<MentorBrandConfig>;
    const parsedSections = Array.isArray(parsed.sections) ? parsed.sections : [];
    const seenIds = new Set<BrandSectionId>();
    const mergedSections: BrandSectionBlock[] = [];

    for (const block of parsedSections) {
      if (
        block &&
        BRAND_SECTION_REGISTRY.some((meta) => meta.id === block.id) &&
        !seenIds.has(block.id)
      ) {
        seenIds.add(block.id);
        mergedSections.push({
          id: block.id,
          visible: block.id === "hero" ? true : block.visible !== false,
          titleOverride: block.titleOverride,
          layout: block.layout,
        });
      }
    }

    for (const meta of BRAND_SECTION_REGISTRY) {
      if (!seenIds.has(meta.id)) {
        mergedSections.push({ id: meta.id, visible: true });
      }
    }

    return {
      ...defaults,
      ...parsed,
      profileStyle: parsed.profileStyle || defaults.profileStyle,
      featuredVideo: {
        ...defaults.featuredVideo,
        ...(parsed.featuredVideo || {}),
      },
      socialLinks: {
        ...defaults.socialLinks,
        ...(parsed.socialLinks || {}),
      },
      seo: {
        ...defaults.seo,
        ...(parsed.seo || {}),
        keywords: Array.isArray(parsed.seo?.keywords)
          ? parsed.seo.keywords
          : defaults.seo.keywords,
      },
      metrics: Array.isArray(parsed.metrics) ? parsed.metrics : defaults.metrics,
      storyParagraphs: Array.isArray(parsed.storyParagraphs)
        ? parsed.storyParagraphs
        : defaults.storyParagraphs,
      pressArticles: Array.isArray(parsed.pressArticles)
        ? parsed.pressArticles
        : defaults.pressArticles,
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : defaults.achievements,
      sections: mergedSections,
    };
  } catch {
    return defaults;
  }
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
