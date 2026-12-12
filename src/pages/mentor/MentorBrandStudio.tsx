import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, Reorder, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  FolderGit2,
  Globe,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Loader2,
  Newspaper,
  Palette,
  Plus,
  Rocket,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserCircle2,
  Video,
  Wand2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAppToast } from "../../context/ToastContext";
import mentorBrandService, {
  MentorBrandMediaAssetType,
} from "../../services/mentorBrandService";
import portfolioService from "../../services/portfolioService";
import { listCoursesByAuthor } from "../../services/courseService";
import {
  getPublicBookingReviewsByMentor,
  ReviewResponse,
} from "../../services/reviewService";
import { CourseSummaryDTO } from "../../data/courseDTOs";
import {
  BRAND_ACCENT_PRESETS,
  BRAND_SECTION_REGISTRY,
  MENTOR_PROFILE_STYLES,
  BackdropStyle,
  BrandSectionBlock,
  BrandSectionId,
  HeroLayoutMode,
  MentorBrandConfig,
  MentorBrandMediaUploadResponse,
  MentorBrandResponse,
  MentorProfileStyleId,
  MentorProfileStylePreset,
  PressLayoutMode,
  VideoPlacementMode,
  detectSourceFromUrl,
  parseMentorBrandConfig,
  slugifyVietnamese,
} from "../../types/MentorBrand";
import {
  PortfolioProjectDTO,
  ProjectType,
} from "../../data/portfolioDTOs";
import MentorBrandRenderer from "../../components/mentor-brand/MentorBrandRenderer";
import MeowlKuruLoader from "../../components/kuru-loader/MeowlKuruLoader";
import "./MentorBrandStudio.css";

type DrawerPanelId =
  | null
  | "style"
  | "layout"
  | "hero"
  | "metrics"
  | "story"
  | "video"
  | "press"
  | "projects"
  | "seo";

interface MentorBrandStudioProps {
  embedded?: boolean;
}

const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * Mini wireframe minh họa cấu trúc bố cục riêng của từng trong 6 phong cách
 */
const StyleWireframePreview: React.FC<{
  styleId: MentorProfileStyleId;
  accent: string;
}> = ({ styleId, accent }) => {
  const muted = "rgba(148, 163, 184, 0.28)";
  const surface = "rgba(15, 23, 42, 0.9)";

  return (
    <svg
      viewBox="0 0 160 64"
      className="mbs-style-wireframe"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="160" height="64" rx="8" fill="#040814" />

      {styleId === "tech-executive" && (
        <>
          <rect x="8" y="8" width="84" height="34" rx="5" fill={surface} stroke={muted} strokeWidth="1" />
          <rect x="14" y="14" width="44" height="5" rx="2" fill={accent} />
          <rect x="14" y="23" width="66" height="4" rx="2" fill={muted} />
          <rect x="14" y="31" width="32" height="6" rx="3" fill={accent} opacity="0.7" />
          <rect x="98" y="8" width="54" height="34" rx="6" fill={surface} stroke={accent} strokeWidth="1.2" />
          <circle cx="125" cy="25" r="11" fill="none" stroke={accent} strokeDasharray="3 2" />
          <rect x="8" y="47" width="33" height="10" rx="3" fill={surface} stroke={accent} strokeWidth="0.8" />
          <rect x="45" y="47" width="33" height="10" rx="3" fill={surface} stroke={accent} strokeWidth="0.8" />
          <rect x="82" y="47" width="33" height="10" rx="3" fill={surface} stroke={accent} strokeWidth="0.8" />
          <rect x="119" y="47" width="33" height="10" rx="3" fill={surface} stroke={accent} strokeWidth="0.8" />
        </>
      )}

      {styleId === "keynote-speaker" && (
        <>
          <rect x="56" y="6" width="48" height="22" rx="11" fill={surface} stroke={accent} strokeWidth="1.2" />
          <rect x="34" y="32" width="92" height="6" rx="3" fill="#ffffff" opacity="0.85" />
          <rect x="52" y="41" width="56" height="4" rx="2" fill={muted} />
          <rect x="14" y="49" width="132" height="9" rx="4.5" fill={surface} stroke={accent} strokeWidth="0.9" />
        </>
      )}

      {styleId === "startup-founder" && (
        <>
          <rect x="8" y="8" width="50" height="48" rx="4" fill={surface} stroke={accent} strokeWidth="1.3" />
          <rect x="64" y="8" width="88" height="28" rx="4" fill={surface} stroke={muted} strokeWidth="1" />
          <rect x="64" y="8" width="3" height="28" rx="1" fill={accent} />
          <rect x="73" y="14" width="54" height="5" rx="2" fill="#ffffff" opacity="0.85" />
          <rect x="73" y="23" width="68" height="4" rx="2" fill={muted} />
          <rect x="64" y="41" width="42" height="15" rx="4" fill={surface} stroke={accent} strokeWidth="0.9" />
          <rect x="110" y="41" width="42" height="15" rx="4" fill={surface} stroke={accent} strokeWidth="0.9" />
        </>
      )}

      {styleId === "executive-advisor" && (
        <>
          <rect x="8" y="8" width="144" height="36" rx="5" fill={surface} stroke={accent} strokeWidth="0.9" />
          <rect x="16" y="15" width="58" height="6" rx="1" fill={accent} />
          <rect x="16" y="25" width="68" height="3" rx="1" fill={muted} />
          <rect x="16" y="31" width="48" height="3" rx="1" fill={muted} />
          <path d="M110 40 V22 A14 14 0 0 1 138 22 V40 Z" fill="rgba(251,191,36,0.14)" stroke={accent} strokeWidth="1" />
          <line x1="10" y1="50" x2="150" y2="50" stroke={accent} strokeWidth="0.8" />
          <line x1="10" y1="58" x2="150" y2="58" stroke={accent} strokeWidth="0.8" />
        </>
      )}

      {styleId === "creative-director" && (
        <>
          <rect x="10" y="8" width="46" height="34" rx="8" fill={surface} stroke={accent} strokeWidth="1.3" transform="rotate(-3 33 25)" />
          <rect x="66" y="12" width="84" height="8" rx="3" fill={accent} />
          <rect x="66" y="24" width="64" height="4" rx="2" fill={muted} />
          <rect x="66" y="32" width="36" height="7" rx="3.5" fill={accent} opacity="0.7" />
          <rect x="10" y="48" width="44" height="9" rx="4.5" fill={surface} stroke={accent} strokeWidth="0.9" />
          <rect x="58" y="48" width="44" height="9" rx="4.5" fill={surface} stroke={accent} strokeWidth="0.9" />
          <rect x="106" y="48" width="44" height="9" rx="4.5" fill={surface} stroke={accent} strokeWidth="0.9" />
        </>
      )}

      {styleId === "academic-mentor" && (
        <>
          <rect x="8" y="6" width="144" height="16" rx="4" fill={accent} opacity="0.22" />
          <rect x="14" y="14" width="32" height="30" rx="6" fill={surface} stroke={accent} strokeWidth="1.3" />
          <rect x="54" y="26" width="62" height="5" rx="2" fill="#ffffff" opacity="0.85" />
          <rect x="54" y="34" width="84" height="4" rx="2" fill={muted} />
          <rect x="8" y="48" width="144" height="10" rx="4" fill={surface} stroke={accent} strokeWidth="0.8" />
        </>
      )}
    </svg>
  );
};

const DRAWER_META: Record<
  Exclude<DrawerPanelId, null>,
  { title: string; subtitle: string; nextPanel?: DrawerPanelId }
> = {
  style: {
    title: "Bước 1: Chọn phong cách trang thương hiệu",
    subtitle: "Chọn 1 trong 6 kiểu trang phù hợp với lĩnh vực của bạn — có thể đổi bất cứ lúc nào.",
    nextPanel: "hero",
  },
  hero: {
    title: "Bước 2: Ảnh xóa nền & phần mở đầu",
    subtitle: "Tải ảnh mặc vest xóa nền, ảnh bìa và cập nhật tên, chuyên môn, giá cố vấn.",
    nextPanel: "story",
  },
  story: {
    title: "Bước 3: Câu chuyện & thành tích nổi bật",
    subtitle: "Kể ngắn gọn hành trình của bạn, triết lý dẫn dắt và các thành tích đáng tự hào.",
    nextPanel: "video",
  },
  metrics: {
    title: "Con số nổi bật",
    subtitle: "Chỉnh sửa 4 con số ngắn gọn giúp học viên tin tưởng ngay khi vào trang.",
    nextPanel: "story",
  },
  video: {
    title: "Clip giới thiệu của bạn",
    subtitle: "Dán link YouTube / TikTok hoặc tải video MP4 và chọn vị trí đặt clip.",
    nextPanel: "press",
  },
  press: {
    title: "Bước 4: Thêm bài báo về bản thân",
    subtitle: "Chỉ cần dán đường dẫn bài báo và nhập tiêu đề — hệ thống tự nhận diện tên tờ báo.",
    nextPanel: "projects",
  },
  projects: {
    title: "Dự án tiêu biểu",
    subtitle: "Thêm sản phẩm thực tế — tự động căn gọn, không bể ảnh.",
    nextPanel: "seo",
  },
  seo: {
    title: "Bước 5: Đường dẫn & xuất bản",
    subtitle: "Đặt đường dẫn riêng để chia sẻ và xuất bản trang.",
  },
  layout: {
    title: "Sắp xếp & ẩn/hiện các mục",
    subtitle: "Kéo thả để đổi thứ tự hiển thị hoặc bật lại các mục bạn đã ẩn.",
  },
};

const MentorBrandStudio: React.FC<MentorBrandStudioProps> = ({
  embedded = false,
}) => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const { showSuccess, showError, showInfo } = useAppToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);

  const [brandData, setBrandData] = useState<MentorBrandResponse | null>(null);
  const [config, setConfig] = useState<MentorBrandConfig | null>(null);
  const [courses, setCourses] = useState<CourseSummaryDTO[]>([]);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [mediaLibrary, setMediaLibrary] = useState<MentorBrandMediaUploadResponse[]>([]);
  const [libraryPicker, setLibraryPicker] = useState<{
    filter: "image" | "video" | "all";
    title: string;
    onPick?: (item: MentorBrandMediaUploadResponse) => void;
  } | null>(null);

  // Synced core fields
  const [fullName, setFullName] = useState("");
  const [professionalTitle, setProfessionalTitle] = useState("");
  const [location, setLocation] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(3);
  const [hourlyRate, setHourlyRate] = useState<number>(300000);
  const [roadmapMentoringPrice, setRoadmapMentoringPrice] = useState<number>(0);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [preChatEnabled, setPreChatEnabled] = useState(true);
  const [brandPublished, setBrandPublished] = useState(true);

  // Clean UI controls: Full-width canvas + Focused Slide-Over Drawer
  const [activeDrawer, setActiveDrawer] = useState<DrawerPanelId>(null);
  const [showGuideBar, setShowGuideBar] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  // Quick-add Press Article form (super fast 5-second add)
  const [quickPressUrl, setQuickPressUrl] = useState("");
  const [quickPressTitle, setQuickPressTitle] = useState("");
  const [quickPressSource, setQuickPressSource] = useState("");
  const [quickPressExcerpt, setQuickPressExcerpt] = useState("");
  const [quickPressCover, setQuickPressCover] = useState("");

  // Quick-add Achievement inside Story
  const [quickAchTitle, setQuickAchTitle] = useState("");
  const [quickAchYear, setQuickAchYear] = useState("");

  // Quick-add Project
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [newProjectTools, setNewProjectTools] = useState("");
  const [newProjectUrl, setNewProjectUrl] = useState("");
  const [newProjectGithub, setNewProjectGithub] = useState("");
  const [newProjectThumb, setNewProjectThumb] = useState<File | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);

  const [keywordInput, setKeywordInput] = useState("");

  const loadStudioData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await mentorBrandService.getMyBrandProfile();
      setBrandData(data);

      const parsed = parseMentorBrandConfig(data.brandConfig, data);
      setConfig(parsed);

      setFullName(data.fullName || "");
      setProfessionalTitle(data.professionalTitle || "");
      setLocation(data.location || "");
      setYearsOfExperience(data.yearsOfExperience ?? 3);
      setHourlyRate(data.hourlyRate ?? 300000);
      setRoadmapMentoringPrice(data.roadmapMentoringPrice ?? 0);
      setAvatarUrl(data.avatarUrl || "");
      setSlug(data.slug || slugifyVietnamese(data.fullName || "mentor"));
      setSkillsText((data.skills || []).join(", "));
      setPreChatEnabled(data.preChatEnabled !== false);
      setBrandPublished(data.brandPublished !== false);

      // If mentor has never set up their brand page, gently open Step 1
      if (!data.brandSetupCompleted) {
        setActiveDrawer("style");
      }

      const [coursesRes, reviewsRes, libraryRes] = await Promise.all([
        listCoursesByAuthor(data.mentorId, 0, 12).catch(() => null),
        getPublicBookingReviewsByMentor(data.mentorId).catch(() => []),
        mentorBrandService.getMyBrandMediaLibrary().catch(() => []),
      ]);
      setMediaLibrary(libraryRes || []);
      if (coursesRes?.content) {
        setCourses(
          coursesRes.content.filter(
            (c) => !c.status || String(c.status).toUpperCase() === "PUBLIC",
          ),
        );
      }
      if (Array.isArray(reviewsRes)) {
        setReviews(reviewsRes);
      }
    } catch (err: any) {
      showError(
        "Không thể tải trình thiết kế",
        err?.response?.data?.message || "Vui lòng thử lại sau.",
      );
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadStudioData();
  }, [loadStudioData]);

  const updateConfig = useCallback(
    (updater: (prev: MentorBrandConfig) => MentorBrandConfig) => {
      setConfig((prev) => (prev ? updater(prev) : prev));
    },
    [],
  );

  const previewBrandData = useMemo<MentorBrandResponse | null>(() => {
    if (!brandData || !config) return null;
    const skillsArr = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      ...brandData,
      fullName: fullName || brandData.fullName,
      professionalTitle,
      location,
      yearsOfExperience,
      hourlyRate,
      roadmapMentoringPrice,
      avatarUrl: avatarUrl || brandData.avatarUrl,
      coverImageUrl: config.coverBannerUrl || brandData.coverImageUrl,
      videoIntroUrl: config.featuredVideo.url || brandData.videoIntroUrl,
      slug,
      skills: skillsArr,
      preChatEnabled,
      brandPublished,
      socialLinks: {
        linkedin: config.socialLinks.linkedin,
        github: config.socialLinks.github,
        website: config.socialLinks.website,
      },
    };
  }, [
    brandData,
    config,
    fullName,
    professionalTitle,
    location,
    yearsOfExperience,
    hourlyRate,
    roadmapMentoringPrice,
    avatarUrl,
    slug,
    skillsText,
    preChatEnabled,
    brandPublished,
  ]);

  // 5-Step Guided Progress
  const guidedSteps = useMemo(() => {
    if (!config) return [];
    return [
      {
        id: "style" as Exclude<DrawerPanelId, null>,
        stepNum: 1,
        label: "Chọn phong cách",
        desc: "6 mẫu trang đẹp",
        done: Boolean(config.profileStyle),
      },
      {
        id: "hero" as Exclude<DrawerPanelId, null>,
        stepNum: 2,
        label: "Ảnh & giới thiệu",
        desc: "Ảnh xóa nền, tên, giá",
        done: Boolean(config.cutoutImageUrl || config.coverBannerUrl || fullName.trim()),
      },
      {
        id: "story" as Exclude<DrawerPanelId, null>,
        stepNum: 3,
        label: "Câu chuyện & clip",
        desc: "Hành trình & dấu ấn",
        done: config.storyParagraphs.some((p) => p.trim().length > 20),
      },
      {
        id: "press" as Exclude<DrawerPanelId, null>,
        stepNum: 4,
        label: "Báo chí & dự án",
        desc: "Bài báo, sản phẩm",
        done:
          config.pressArticles.length > 0 ||
          (brandData?.projects?.length || 0) > 0,
      },
      {
        id: "seo" as Exclude<DrawerPanelId, null>,
        stepNum: 5,
        label: "Đường dẫn & xuất bản",
        desc: "Link chia sẻ chuẩn SEO",
        done: Boolean(brandData?.brandSetupCompleted && slug.trim()),
      },
    ];
  }, [config, fullName, brandData?.projects?.length, brandData?.brandSetupCompleted, slug]);

  const completedStepsCount = guidedSteps.filter((s) => s.done).length;

  const handleUploadMedia = async (
    file: File,
    assetType: MentorBrandMediaAssetType,
    onDone: (url: string, publicId: string) => void,
    uploadKey?: string,
  ) => {
    try {
      setUploadingAsset(uploadKey || assetType);
      const res = await mentorBrandService.uploadBrandMedia(file, assetType);
      onDone(res.url, res.publicId);
      setMediaLibrary((prev) => {
        if (prev.some((item) => item.url === res.url || (res.id && item.id === res.id))) {
          return prev;
        }
        return [res, ...prev];
      });
      if (res.duplicate) {
        showInfo(
          "Đã nhận diện ảnh trùng lặp",
          "Tệp này đã có sẵn trong thư viện của bạn — hệ thống tự động dùng lại để tránh trùng lặp.",
        );
      } else {
        showSuccess("Tải lên thành công", "Đã lưu vào Thư viện ảnh và áp dụng lên trang.");
      }
    } catch (err: any) {
      showError(
        "Tải tệp thất bại",
        err?.response?.data?.message || "Vui lòng kiểm tra dung lượng và định dạng tệp.",
      );
    } finally {
      setUploadingAsset(null);
    }
  };

  const handleDeleteLibraryItem = async (item: MentorBrandMediaUploadResponse) => {
    if (!item.id) return;
    try {
      await mentorBrandService.deleteBrandMedia(item.id);
      setMediaLibrary((prev) => prev.filter((x) => x.id !== item.id));
      showInfo("Đã xóa khỏi thư viện", "Tệp đã được gỡ khỏi kho lưu trữ.");
    } catch {
      showError("Xóa thất bại", "Không thể xóa tệp này lúc này.");
    }
  };

  const handleApplyStyle = (style: MentorProfileStylePreset) => {
    updateConfig((prev) => {
      const existingMap = new Map(prev.sections.map((s) => [s.id, s]));
      const ordered: BrandSectionBlock[] = style.sectionOrder.map((id) => ({
        ...(existingMap.get(id) || { id, visible: true }),
        id,
      }));
      return {
        ...prev,
        profileStyle: style.id,
        accentColor: style.accentColor,
        backdropStyle: style.backdropStyle,
        heroLayout: style.heroLayout,
        pressLayout: style.pressLayout,
        featuredVideo: {
          ...prev.featuredVideo,
          placement: style.videoPlacement,
        },
        sections: ordered,
      };
    });
    showInfo("Đã đổi phong cách", `Áp dụng mẫu “${style.name}”.`);
  };

  const handleMoveSectionById = (sectionId: BrandSectionId, direction: -1 | 1) => {
    updateConfig((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  const handleHideSectionById = (sectionId: BrandSectionId) => {
    updateConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, visible: false } : s,
      ),
    }));
    showInfo("Đã ẩn mục", "Bạn có thể bật lại bất cứ lúc nào trong nút “Sắp xếp khối”.");
  };

  const openDrawerAndScroll = useCallback((panel: Exclude<DrawerPanelId, null>) => {
    setActiveDrawer(panel);
    const sectionTarget: Partial<Record<Exclude<DrawerPanelId, null>, BrandSectionId>> = {
      style: "hero",
      hero: "hero",
      metrics: "metrics",
      story: "story",
      video: "video",
      press: "press",
      projects: "projects",
    };
    const secId = sectionTarget[panel];
    if (secId) {
      window.setTimeout(() => {
        document
          .getElementById(`brand-section-${secId}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    }
  }, []);

  const handleOpenSectionEditor = (sectionId: BrandSectionId) => {
    const mapDrawer: Record<BrandSectionId, Exclude<DrawerPanelId, null>> = {
      hero: "hero",
      metrics: "metrics",
      story: "story",
      video: "video",
      press: "press",
      "mentorship-offer": "hero",
      projects: "projects",
      reviews: "layout",
    };
    openDrawerAndScroll(mapDrawer[sectionId] || "layout");
  };

  const handleQuickAddPress = () => {
    if (!quickPressTitle.trim()) {
      showError("Thiếu tiêu đề", "Vui lòng nhập tiêu đề bài báo.");
      return;
    }
    const autoSource =
      quickPressSource.trim() || detectSourceFromUrl(quickPressUrl) || "Báo chí";
    updateConfig((p) => ({
      ...p,
      pressArticles: [
        {
          id: uid("press"),
          title: quickPressTitle.trim(),
          source: autoSource,
          date: new Date().toLocaleDateString("vi-VN"),
          excerpt: quickPressExcerpt.trim(),
          url: quickPressUrl.trim(),
          coverImageUrl: quickPressCover || undefined,
          badge: autoSource,
        },
        ...p.pressArticles,
      ],
    }));
    setQuickPressUrl("");
    setQuickPressTitle("");
    setQuickPressSource("");
    setQuickPressExcerpt("");
    setQuickPressCover("");
    showSuccess("Đã thêm bài báo!", "Bài báo đã xuất hiện ngay trên trang thương hiệu.");
  };

  const handleQuickAddAchievement = () => {
    if (!quickAchTitle.trim()) return;
    updateConfig((p) => ({
      ...p,
      achievements: [
        ...p.achievements,
        {
          id: uid("ach"),
          title: quickAchTitle.trim(),
          year: quickAchYear.trim() || undefined,
        },
      ],
    }));
    setQuickAchTitle("");
    setQuickAchYear("");
  };

  const handleSave = async (publish: boolean) => {
    if (!config) return;
    const normalizedSlug = slug.trim().toLowerCase();
    if (normalizedSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      showError(
        "Đường dẫn chưa hợp lệ",
        "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (-).",
      );
      setActiveDrawer("seo");
      return;
    }

    try {
      setSaving(true);
      const skillsArr = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const achievementsArr = config.achievements
        .map((a) => a.title.trim())
        .filter(Boolean);

      const updated = await mentorBrandService.updateMyBrandProfile({
        brandConfig: JSON.stringify(config),
        brandSetupCompleted: true,
        brandPublished: publish,
        customUrlSlug: normalizedSlug || undefined,
        fullName: fullName.trim() || undefined,
        professionalTitle: professionalTitle.trim() || undefined,
        tagline: config.heroHeadline.trim() || undefined,
        bio: config.heroStatement.trim() || undefined,
        location: location.trim() || undefined,
        yearsOfExperience: Number(yearsOfExperience) || 0,
        hourlyRate: Number(hourlyRate) || 0,
        roadmapMentoringPrice: Number(roadmapMentoringPrice) || 0,
        avatarUrl: avatarUrl || config.studioPortraitUrl || undefined,
        coverImageUrl: config.coverBannerUrl || undefined,
        videoIntroUrl: config.featuredVideo.url || undefined,
        linkedinUrl: config.socialLinks.linkedin || "",
        githubUrl: config.socialLinks.github || "",
        portfolioWebsiteUrl: config.socialLinks.website || "",
        topSkills: JSON.stringify(skillsArr),
        achievements: JSON.stringify(achievementsArr),
        metaDescription: config.seo.metaDescription || undefined,
        keywords: JSON.stringify(config.seo.keywords || []),
        preChatEnabled,
      });

      setBrandData(updated);
      setBrandPublished(Boolean(updated.brandPublished));
      if (updated.slug) setSlug(updated.slug);
      updateUser({ brandSetupCompleted: true });

      showSuccess(
        publish ? "Đã xuất bản trang thương hiệu!" : "Đã lưu bản nháp!",
        publish
          ? `Trang của bạn đã sẵn sàng tại /mentors/${updated.slug}`
          : "Các thay đổi đã được lưu an toàn.",
      );
    } catch (err: any) {
      showError(
        "Lưu thất bại",
        err?.response?.data?.message || "Không thể lưu lúc này, vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopyShareUrl = () => {
    const shareSlug = slug || brandData?.slug;
    if (!shareSlug) return;
    const fullUrl = `${window.location.origin}/mentors/${shareSlug}`;
    navigator.clipboard.writeText(fullUrl).then(() => {
      setCopiedLink(true);
      showSuccess("Đã sao chép đường dẫn", fullUrl);
      window.setTimeout(() => setCopiedLink(false), 2200);
    });
  };

  const handleAddProject = async () => {
    if (!newProjectTitle.trim()) {
      showError("Thiếu tên dự án", "Vui lòng nhập tên dự án.");
      return;
    }
    try {
      setCreatingProject(true);
      const created: PortfolioProjectDTO = await portfolioService.createProject(
        {
          title: newProjectTitle.trim(),
          description: newProjectDesc.trim() || "Dự án thực chiến tiêu biểu.",
          projectType: ProjectType.PERSONAL,
          tools: newProjectTools
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          projectUrl: newProjectUrl.trim() || undefined,
          githubUrl: newProjectGithub.trim() || undefined,
          isFeatured: true,
        },
        newProjectThumb || undefined,
      );
      setBrandData((prev) =>
        prev ? { ...prev, projects: [created, ...(prev.projects || [])] } : prev,
      );
      setNewProjectTitle("");
      setNewProjectDesc("");
      setNewProjectTools("");
      setNewProjectUrl("");
      setNewProjectGithub("");
      setNewProjectThumb(null);
      showSuccess("Đã thêm dự án!", "Dự án đã hiển thị trên trang của bạn.");
    } catch (err: any) {
      showError("Thêm dự án thất bại", err?.response?.data?.message || "Vui lòng thử lại.");
    } finally {
      setCreatingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    try {
      await portfolioService.deleteProject(projectId);
      setBrandData((prev) =>
        prev
          ? { ...prev, projects: (prev.projects || []).filter((p) => p.id !== projectId) }
          : prev,
      );
      showInfo("Đã xóa dự án", "Dự án đã được gỡ khỏi trang.");
    } catch {
      showError("Xóa thất bại", "Vui lòng thử lại sau.");
    }
  };

  if (loading || !config || !previewBrandData) {
    return (
      <div className={`mbs-shell ${embedded ? "is-embedded" : ""}`}>
        <div className="mb-state-center">
          <MeowlKuruLoader size="large" />
          <p style={{ color: "#94a3b8" }}>Đang mở trình thiết kế trang thương hiệu...</p>
        </div>
      </div>
    );
  }

  const drawerInfo = activeDrawer ? DRAWER_META[activeDrawer] : null;

  return (
    <div className={`mbs-shell ${embedded ? "is-embedded" : ""}`}>
      {/* Compact Sticky Top Bar */}
      <header className="mbs-topbar">
        <div className="mbs-topbar-left">
          {!embedded && (
            <button type="button" className="mbs-btn" onClick={() => navigate("/mentor")}>
              <ArrowLeft size={15} />
              <span>Quay lại</span>
            </button>
          )}
          <div className="mbs-brand-title-box">
            <h1>
              <Sparkles size={16} style={{ color: "#00e5ff" }} />
              <span>Thiết kế trang thương hiệu</span>
              <span className={`mbs-status-chip ${brandPublished ? "live" : "draft"}`}>
                {brandPublished ? "Đang công khai" : "Bản nháp"}
              </span>
            </h1>
          </div>
        </div>

        <div className="mbs-topbar-actions">
          <button
            type="button"
            className="mbs-btn"
            onClick={() => openDrawerAndScroll("style")}
          >
            <Palette size={14} />
            <span>Chọn mẫu (6 kiểu)</span>
          </button>

          <button
            type="button"
            className="mbs-btn"
            onClick={() =>
              setLibraryPicker({
                filter: "all",
                title: `Thư viện ảnh & video đã tải (${mediaLibrary.length})`,
              })
            }
          >
            <ImageIcon size={14} />
            <span>Thư viện ({mediaLibrary.length})</span>
          </button>

          <button
            type="button"
            className="mbs-btn"
            onClick={() => setActiveDrawer("layout")}
          >
            <Layers size={14} />
            <span>Sắp xếp khối</span>
          </button>

          {slug && (
            <>
              <button type="button" className="mbs-btn" onClick={handleCopyShareUrl}>
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedLink ? "Đã chép" : "Chép link"}</span>
              </button>
              <a
                href={`/mentors/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mbs-btn"
              >
                <ExternalLink size={14} />
                <span>Xem trực tiếp</span>
              </a>
            </>
          )}

          <button
            type="button"
            className="mbs-btn"
            disabled={saving}
            onClick={() => handleSave(false)}
          >
            <Save size={14} />
            <span>Lưu nháp</span>
          </button>

          <button
            type="button"
            className="mbs-btn mbs-btn--primary"
            disabled={saving}
            onClick={() => handleSave(true)}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Rocket size={14} />}
            <span>{saving ? "Đang lưu..." : "Xuất bản"}</span>
          </button>
        </div>
      </header>

      {/* Guided 5-Step Setup Strip */}
      {showGuideBar && (
        <section className="mbs-guide-bar" aria-label="Hướng dẫn thiết lập từng bước">
          <div className="mbs-guide-inner">
            <div className="mbs-guide-head">
              <div className="mbs-guide-head-left">
                <Wand2 size={15} style={{ color: "#00e5ff" }} />
                <span>
                  <strong>Hướng dẫn nhanh 5 bước</strong> ({completedStepsCount}/5 bước đã xong) — Bấm vào từng bước hoặc bấm nút “Chỉnh sửa” trên trang bên dưới.
                </span>
              </div>
              <button
                type="button"
                className="mbs-btn"
                style={{ padding: "0.28rem 0.65rem", fontSize: "0.74rem" }}
                onClick={() => setShowGuideBar(false)}
              >
                Thu gọn hướng dẫn
              </button>
            </div>

            <div className="mbs-guide-steps">
              {guidedSteps.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className={`mbs-step-pill ${step.done ? "is-done" : ""} ${activeDrawer === step.id ? "is-active" : ""}`}
                  onClick={() => openDrawerAndScroll(step.id)}
                >
                  <span className="mbs-step-num">
                    {step.done ? <Check size={13} /> : step.stepNum}
                  </span>
                  <div className="mbs-step-text">
                    <strong>{step.label}</strong>
                    <span>{step.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full-Width Live Visual Canvas */}
      <main className="mbs-canvas-stage">
        {!showGuideBar && (
          <div className="mbs-canvas-tip">
            <button
              type="button"
              className="mbs-btn"
              style={{ padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
              onClick={() => setShowGuideBar(true)}
            >
              <Wand2 size={13} /> Mở hướng dẫn 5 bước
            </button>
          </div>
        )}

        <div className="mbs-canvas-frame">
          <MentorBrandRenderer
            data={previewBrandData}
            config={config}
            courses={courses}
            reviews={reviews}
            isOwner={true}
            isPreviewMode={true}
            activePreviewSection={
              activeDrawer && activeDrawer !== "style" && activeDrawer !== "layout" && activeDrawer !== "seo"
                ? (activeDrawer as BrandSectionId)
                : null
            }
            onSelectSection={handleOpenSectionEditor}
            onMoveSection={handleMoveSectionById}
            onHideSection={handleHideSectionById}
          />
        </div>
      </main>

      {/* Focused Slide-Over Section Editor Drawer (Portal + smooth animation) */}
      {createPortal(
        <AnimatePresence>
          {activeDrawer && drawerInfo && (
            <motion.div
              className="mbs-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setActiveDrawer(null)}
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                className="mbs-drawer"
                initial={{ x: 48, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 48, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
              >
            <div className="mbs-drawer-header">
              <div>
                <h2>{drawerInfo.title}</h2>
                <p>{drawerInfo.subtitle}</p>
              </div>
              <button
                type="button"
                className="mbs-drawer-close"
                onClick={() => setActiveDrawer(null)}
                aria-label="Đóng bảng chỉnh sửa"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mbs-drawer-body">
              {/* ======================================================
                  DRAWER: STYLE (6 MENTOR PROFILE STYLES)
                 ====================================================== */}
              {activeDrawer === "style" && (
                <>
                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Wand2 size={15} /> Chọn 1 trong 6 kiểu trang Mentor
                    </h3>
                    <div className="mbs-style-grid">
                      {MENTOR_PROFILE_STYLES.map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          className={`mbs-style-card ${config.profileStyle === style.id ? "active" : ""}`}
                          style={
                            { "--card-accent": style.accentColor } as React.CSSProperties
                          }
                          onClick={() => handleApplyStyle(style)}
                        >
                          <StyleWireframePreview
                            styleId={style.id}
                            accent={style.accentColor}
                          />
                          <div className="mbs-style-top">
                            <strong>{style.name}</strong>
                            <span
                              className="mbs-style-dot"
                              style={{ background: style.accentColor }}
                            />
                          </div>
                          <span>{style.subtitle}</span>
                          <small>Phù hợp: {style.bestFor}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Palette size={15} /> Màu nhấn &amp; nền vũ trụ
                    </h3>
                    <div className="mbs-swatch-row">
                      {BRAND_ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset.color}
                          type="button"
                          title={preset.name}
                          className={`mbs-swatch ${config.accentColor.toLowerCase() === preset.color.toLowerCase() ? "active" : ""}`}
                          style={{ background: preset.color }}
                          onClick={() =>
                            updateConfig((p) => ({ ...p, accentColor: preset.color }))
                          }
                        />
                      ))}
                      <input
                        type="color"
                        value={config.accentColor}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, accentColor: e.target.value }))
                        }
                        title="Chọn màu tùy ý"
                        style={{ width: 32, height: 32, border: "none", background: "transparent", cursor: "pointer" }}
                      />
                    </div>

                    <div className="mbs-field">
                      <label>Kiểu nền vũ trụ</label>
                      <div className="mbs-choice-grid cols-2">
                        {(
                          [
                            { id: "cosmic-starfield", label: "Bầu trời sao" },
                            { id: "nebula-grid", label: "Lưới tinh vân" },
                            { id: "aurora-mesh", label: "Cực quang neon" },
                            { id: "cyber-obsidian", label: "Tối giản sang trọng" },
                          ] as { id: BackdropStyle; label: string }[]
                        ).map((bg) => (
                          <button
                            key={bg.id}
                            type="button"
                            className={`mbs-choice-btn ${config.backdropStyle === bg.id ? "active" : ""}`}
                            onClick={() =>
                              updateConfig((p) => ({ ...p, backdropStyle: bg.id }))
                            }
                          >
                            {bg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ======================================================
                  DRAWER: HERO & BRAND IMAGES
                 ====================================================== */}
              {activeDrawer === "hero" && (
                <>
                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <ImageIcon size={15} /> Ảnh xóa nền &amp; ảnh bìa của bạn
                    </h3>

                    <div className="mbs-field">
                      <label>Vị trí đặt ảnh xóa nền</label>
                      <div className="mbs-choice-grid">
                        {(
                          [
                            { id: "split-right", label: "Bên phải" },
                            { id: "split-left", label: "Bên trái" },
                            { id: "centered-stage", label: "Chính giữa" },
                          ] as { id: HeroLayoutMode; label: string }[]
                        ).map((hl) => (
                          <button
                            key={hl.id}
                            type="button"
                            className={`mbs-choice-btn ${config.heroLayout === hl.id ? "active" : ""}`}
                            onClick={() =>
                              updateConfig((p) => ({ ...p, heroLayout: hl.id }))
                            }
                          >
                            {hl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mbs-upload-box">
                      <div className="mbs-upload-thumb">
                        {config.cutoutImageUrl ? (
                          <img src={config.cutoutImageUrl} alt="Ảnh xóa nền" />
                        ) : (
                          <UserCircle2 size={28} />
                        )}
                      </div>
                      <div className="mbs-upload-meta">
                        <strong>Ảnh xóa nền mặc vest (PNG)</strong>
                        <span>Dùng ảnh đã tách nền để đứng nổi bật trên khung vũ trụ</span>
                        <div className="mbs-upload-actions">
                          <label className="mbs-btn" style={{ cursor: "pointer" }}>
                            {uploadingAsset === "cutout" ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Upload size={13} />
                            )}
                            <span>Tải ảnh lên</span>
                            <input
                              type="file"
                              accept="image/png,image/webp,image/jpeg"
                              hidden
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                handleUploadMedia(file, "cutout", (url, publicId) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    cutoutImageUrl: url,
                                    cutoutImagePublicId: publicId,
                                  })),
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="mbs-btn"
                            onClick={() =>
                              setLibraryPicker({
                                filter: "image",
                                title: "Chọn ảnh xóa nền từ thư viện",
                                onPick: (item) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    cutoutImageUrl: item.url,
                                    cutoutImagePublicId: item.publicId,
                                  })),
                              })
                            }
                          >
                            <ImageIcon size={13} />
                            <span>Thư viện</span>
                          </button>
                          {config.cutoutImageUrl && (
                            <button
                              type="button"
                              className="mbs-btn mbs-btn--danger"
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  cutoutImageUrl: "",
                                  cutoutImagePublicId: undefined,
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mbs-upload-box">
                      <div className="mbs-upload-thumb">
                        {config.coverBannerUrl ? (
                          <img
                            src={config.coverBannerUrl}
                            alt="Ảnh bìa"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <ImageIcon size={24} />
                        )}
                      </div>
                      <div className="mbs-upload-meta">
                        <strong>Ảnh bìa phía sau (Cover)</strong>
                        <span>Làm nền mờ nghệ thuật cho phần mở đầu</span>
                        <div className="mbs-upload-actions">
                          <label className="mbs-btn" style={{ cursor: "pointer" }}>
                            {uploadingAsset === "cover" ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Upload size={13} />
                            )}
                            <span>Tải ảnh bìa</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                handleUploadMedia(file, "cover", (url, publicId) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    coverBannerUrl: url,
                                    coverBannerPublicId: publicId,
                                  })),
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="mbs-btn"
                            onClick={() =>
                              setLibraryPicker({
                                filter: "image",
                                title: "Chọn ảnh bìa từ thư viện",
                                onPick: (item) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    coverBannerUrl: item.url,
                                    coverBannerPublicId: item.publicId,
                                  })),
                              })
                            }
                          >
                            <ImageIcon size={13} />
                            <span>Thư viện</span>
                          </button>
                          {config.coverBannerUrl && (
                            <button
                              type="button"
                              className="mbs-btn mbs-btn--danger"
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  coverBannerUrl: "",
                                  coverBannerPublicId: undefined,
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mbs-upload-box">
                      <div className="mbs-upload-thumb">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" style={{ objectFit: "cover" }} />
                        ) : (
                          <UserCircle2 size={24} />
                        )}
                      </div>
                      <div className="mbs-upload-meta">
                        <strong>Ảnh đại diện nhỏ (Avatar)</strong>
                        <span>Hiển thị trên thẻ Mentor ở trang tìm kiếm</span>
                        <div className="mbs-upload-actions">
                          <label className="mbs-btn" style={{ cursor: "pointer" }}>
                            {uploadingAsset === "avatar" ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Upload size={13} />
                            )}
                            <span>Đổi Avatar</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                handleUploadMedia(file, "avatar", (url) => setAvatarUrl(url));
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="mbs-btn"
                            onClick={() =>
                              setLibraryPicker({
                                filter: "image",
                                title: "Chọn Avatar từ thư viện",
                                onPick: (item) => setAvatarUrl(item.url),
                              })
                            }
                          >
                            <ImageIcon size={13} />
                            <span>Thư viện</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Sparkles size={15} /> Thông tin chính &amp; học phí cố vấn
                    </h3>
                    <div className="mbs-field">
                      <label>Họ và tên hiển thị</label>
                      <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </div>
                    <div className="mbs-field">
                      <label>Chuyên môn / Chức danh</label>
                      <input
                        type="text"
                        value={professionalTitle}
                        onChange={(e) => setProfessionalTitle(e.target.value)}
                        placeholder="VD: Chuyên gia AI & Cố vấn nghề nghiệp"
                      />
                    </div>
                    <div className="mbs-field">
                      <label>Câu giới thiệu nổi bật</label>
                      <input
                        type="text"
                        value={config.heroHeadline}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, heroHeadline: e.target.value }))
                        }
                      />
                    </div>
                    <div className="mbs-field">
                      <label>Mô tả ngắn về giá trị bạn mang lại</label>
                      <textarea
                        rows={3}
                        value={config.heroStatement}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, heroStatement: e.target.value }))
                        }
                      />
                    </div>
                    <div className="mbs-field-row">
                      <div className="mbs-field">
                        <label>Nơi làm việc</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="TP. Hồ Chí Minh" />
                      </div>
                      <div className="mbs-field">
                        <label>Số năm kinh nghiệm</label>
                        <input
                          type="number"
                          min={0}
                          value={yearsOfExperience}
                          onChange={(e) => setYearsOfExperience(Number(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                    <div className="mbs-field-row">
                      <div className="mbs-field">
                        <label>Phí cố vấn 1:1 (VND/giờ)</label>
                        <input
                          type="number"
                          min={0}
                          step={50000}
                          value={hourlyRate}
                          onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                        />
                      </div>
                      <div className="mbs-field">
                        <label>Phí đồng hành lộ trình (VND)</label>
                        <input
                          type="number"
                          min={0}
                          step={100000}
                          value={roadmapMentoringPrice}
                          onChange={(e) => setRoadmapMentoringPrice(Number(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                    <div className="mbs-field">
                      <label>Kỹ năng thế mạnh (cách nhau bởi dấu phẩy)</label>
                      <input
                        type="text"
                        value={skillsText}
                        onChange={(e) => setSkillsText(e.target.value)}
                        placeholder="React, AI, Quản lý sản phẩm"
                      />
                    </div>
                  </div>

                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Globe size={15} /> Mạng xã hội của bạn
                    </h3>
                    {(
                      [
                        { key: "website", label: "Website / Blog" },
                        { key: "linkedin", label: "LinkedIn" },
                        { key: "github", label: "GitHub" },
                        { key: "youtube", label: "YouTube" },
                        { key: "facebook", label: "Facebook" },
                        { key: "tiktok", label: "TikTok" },
                      ] as const
                    ).map((item) => (
                      <div key={item.key} className="mbs-field">
                        <label>{item.label}</label>
                        <input
                          type="url"
                          value={config.socialLinks[item.key] || ""}
                          placeholder="https://..."
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              socialLinks: { ...p.socialLinks, [item.key]: e.target.value },
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* ======================================================
                  DRAWER: METRICS
                 ====================================================== */}
              {activeDrawer === "metrics" && (
                <div className="mbs-card">
                  <div className="mbs-card-header">
                    <h3 className="mbs-card-title">
                      <Sparkles size={15} /> 4 con số nổi bật
                    </h3>
                    {config.metrics.length < 4 && (
                      <button
                        type="button"
                        className="mbs-btn"
                        style={{ padding: "0.28rem 0.65rem", fontSize: "0.75rem" }}
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            metrics: [...p.metrics, { id: uid("m"), value: "50+", label: "Học viên" }],
                          }))
                        }
                      >
                        <Plus size={13} /> Thêm
                      </button>
                    )}
                  </div>
                  {config.metrics.map((m) => (
                    <div key={m.id} className="mbs-sub-item">
                      <div className="mbs-field-row">
                        <div className="mbs-field">
                          <label>Con số</label>
                          <input
                            type="text"
                            value={m.value}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                metrics: p.metrics.map((x) =>
                                  x.id === m.id ? { ...x, value: e.target.value } : x,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="mbs-field">
                          <label>Mô tả</label>
                          <input
                            type="text"
                            value={m.label}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                metrics: p.metrics.map((x) =>
                                  x.id === m.id ? { ...x, label: e.target.value } : x,
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================================================
                  DRAWER: STORY + INTEGRATED ACHIEVEMENTS
                 ====================================================== */}
              {activeDrawer === "story" && (
                <>
                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <BookOpen size={15} /> Câu chuyện của bạn
                    </h3>

                    <div className="mbs-upload-box">
                      <div className="mbs-upload-thumb">
                        {config.studioPortraitUrl ? (
                          <img
                            src={config.studioPortraitUrl}
                            alt="Chân dung"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <ImageIcon size={24} />
                        )}
                      </div>
                      <div className="mbs-upload-meta">
                        <strong>Ảnh chân dung mục Câu chuyện</strong>
                        <span>Ảnh đang làm việc, thuyết trình hoặc chụp studio</span>
                        <div className="mbs-upload-actions">
                          <label className="mbs-btn" style={{ cursor: "pointer" }}>
                            {uploadingAsset === "portrait" ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Upload size={13} />
                            )}
                            <span>Tải ảnh lên</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                handleUploadMedia(file, "portrait", (url, publicId) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    studioPortraitUrl: url,
                                    studioPortraitPublicId: publicId,
                                  })),
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="mbs-btn"
                            onClick={() =>
                              setLibraryPicker({
                                filter: "image",
                                title: "Chọn ảnh chân dung từ thư viện",
                                onPick: (item) =>
                                  updateConfig((p) => ({
                                    ...p,
                                    studioPortraitUrl: item.url,
                                    studioPortraitPublicId: item.publicId,
                                  })),
                              })
                            }
                          >
                            <ImageIcon size={13} />
                            <span>Thư viện</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mbs-field">
                      <label>Tiêu đề câu chuyện</label>
                      <input
                        type="text"
                        value={config.storyTitle}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, storyTitle: e.target.value }))
                        }
                      />
                    </div>

                    <div className="mbs-field">
                      <label>
                        <span>Nội dung câu chuyện</span>
                        <button
                          type="button"
                          className="mbs-btn"
                          style={{ padding: "0.22rem 0.58rem", fontSize: "0.73rem" }}
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              storyParagraphs: [...p.storyParagraphs, ""],
                            }))
                          }
                        >
                          <Plus size={12} /> Thêm đoạn
                        </button>
                      </label>
                      {config.storyParagraphs.map((para, idx) => (
                        <div key={idx} className="mbs-sub-item">
                          <div className="mbs-sub-item-head">
                            <strong>Đoạn {idx + 1}</strong>
                            {config.storyParagraphs.length > 1 && (
                              <button
                                type="button"
                                className="mbs-icon-btn"
                                onClick={() =>
                                  updateConfig((p) => ({
                                    ...p,
                                    storyParagraphs: p.storyParagraphs.filter((_, i) => i !== idx),
                                  }))
                                }
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={3}
                            value={para}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                storyParagraphs: p.storyParagraphs.map((v, i) =>
                                  i === idx ? e.target.value : v,
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mbs-field">
                      <label>Câu nói tâm đắc / Triết lý dẫn dắt</label>
                      <textarea
                        rows={2}
                        value={config.mentoringPhilosophy}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            mentoringPhilosophy: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* Achievements neatly integrated inside Story */}
                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Award size={15} /> Thành tích nổi bật (gắn gọn dưới câu chuyện)
                    </h3>
                    <div className="mbs-field-row">
                      <div className="mbs-field">
                        <label>Thành tích / Giải thưởng</label>
                        <input
                          type="text"
                          value={quickAchTitle}
                          placeholder="VD: Diễn giả DevFest, Giải Nhất AI..."
                          onChange={(e) => setQuickAchTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleQuickAddAchievement();
                            }
                          }}
                        />
                      </div>
                      <div className="mbs-field">
                        <label>Năm (không bắt buộc)</label>
                        <div style={{ display: "flex", gap: 6 }}>
                          <input
                            type="text"
                            value={quickAchYear}
                            placeholder="2025"
                            onChange={(e) => setQuickAchYear(e.target.value)}
                          />
                          <button
                            type="button"
                            className="mbs-btn mbs-btn--primary"
                            onClick={handleQuickAddAchievement}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {config.achievements.length > 0 && (
                      <div className="mb-chip-row">
                        {config.achievements.map((ach) => (
                          <span
                            key={ach.id}
                            className="mb-chip"
                            style={{ cursor: "pointer" }}
                            title="Bấm để xóa"
                            onClick={() =>
                              updateConfig((p) => ({
                                ...p,
                                achievements: p.achievements.filter((a) => a.id !== ach.id),
                              }))
                            }
                          >
                            🏆 {ach.title} {ach.year ? `(${ach.year})` : ""} ×
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ======================================================
                  DRAWER: VIDEO / CLIP
                 ====================================================== */}
              {activeDrawer === "video" && (
                <div className="mbs-card">
                  <div className="mbs-card-header">
                    <h3 className="mbs-card-title">
                      <Video size={15} /> Clip giới thiệu
                    </h3>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}>
                      <input
                        type="checkbox"
                        checked={config.featuredVideo.enabled}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            featuredVideo: { ...p.featuredVideo, enabled: e.target.checked },
                          }))
                        }
                      />
                      <span>Bật mục clip</span>
                    </label>
                  </div>

                  <div className="mbs-field">
                    <label>Vị trí đặt clip trên trang</label>
                    <div className="mbs-choice-grid">
                      {(
                        [
                          { id: "left", label: "Bên trái" },
                          { id: "right", label: "Bên phải" },
                          { id: "full-wide", label: "Rộng toàn trang" },
                        ] as { id: VideoPlacementMode; label: string }[]
                      ).map((vp) => (
                        <button
                          key={vp.id}
                          type="button"
                          className={`mbs-choice-btn ${config.featuredVideo.placement === vp.id ? "active" : ""}`}
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              featuredVideo: { ...p.featuredVideo, placement: vp.id },
                            }))
                          }
                        >
                          {vp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mbs-field">
                    <label>Dán link YouTube / TikTok / Vimeo</label>
                    <input
                      type="url"
                      value={config.featuredVideo.url}
                      placeholder="https://www.youtube.com/watch?v=..."
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          featuredVideo: { ...p.featuredVideo, enabled: true, url: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <label className="mbs-btn" style={{ cursor: "pointer", alignSelf: "flex-start" }}>
                    {uploadingAsset === "video" ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    <span>Hoặc tải clip MP4 từ máy tính</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        handleUploadMedia(file, "video", (url) =>
                          updateConfig((p) => ({
                            ...p,
                            featuredVideo: { ...p.featuredVideo, enabled: true, url },
                          })),
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>

                  <div className="mbs-field">
                    <label>Tiêu đề clip</label>
                    <input
                      type="text"
                      value={config.featuredVideo.title}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          featuredVideo: { ...p.featuredVideo, title: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div className="mbs-field">
                    <label>Giới thiệu ngắn về clip</label>
                    <textarea
                      rows={3}
                      value={config.featuredVideo.caption}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          featuredVideo: { ...p.featuredVideo, caption: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {/* ======================================================
                  DRAWER: PRESS ARTICLES (SUPER SIMPLE 5-SECOND ADD)
                 ====================================================== */}
              {activeDrawer === "press" && (
                <>
                  <div className="mbs-card">
                    <h3 className="mbs-card-title">
                      <Newspaper size={15} /> Thêm bài báo mới (chỉ 3 bước nhỏ)
                    </h3>
                    <div className="mbs-field">
                      <label>1. Dán đường dẫn bài báo</label>
                      <input
                        type="url"
                        value={quickPressUrl}
                        placeholder="https://vnexpress.net/..."
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuickPressUrl(val);
                          if (!quickPressSource) {
                            const detected = detectSourceFromUrl(val);
                            if (detected) setQuickPressSource(detected);
                          }
                        }}
                      />
                    </div>
                    <div className="mbs-field">
                      <label>2. Tiêu đề bài báo</label>
                      <input
                        type="text"
                        value={quickPressTitle}
                        placeholder="VD: Chuyên gia chia sẻ kinh nghiệm chuyển ngành AI..."
                        onChange={(e) => setQuickPressTitle(e.target.value)}
                      />
                    </div>
                    <div className="mbs-field-row">
                      <div className="mbs-field">
                        <label>Nguồn báo (tự điền từ link)</label>
                        <input
                          type="text"
                          value={quickPressSource}
                          placeholder="VnExpress, FPTU..."
                          onChange={(e) => setQuickPressSource(e.target.value)}
                        />
                      </div>
                      <div className="mbs-field">
                        <label>Ảnh bìa (không bắt buộc)</label>
                        <label className="mbs-btn" style={{ cursor: "pointer", justifyContent: "center" }}>
                          {uploadingAsset === "quick-press" ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Upload size={13} />
                          )}
                          <span>{quickPressCover ? "Đã tải ảnh ✓" : "Chọn ảnh bìa"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              handleUploadMedia(
                                file,
                                "press-cover",
                                (url) => setQuickPressCover(url),
                                "quick-press",
                              );
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="mbs-field">
                      <label>Tóm tắt 1–2 câu (không bắt buộc)</label>
                      <textarea
                        rows={2}
                        value={quickPressExcerpt}
                        onChange={(e) => setQuickPressExcerpt(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="mbs-btn mbs-btn--primary"
                      onClick={handleQuickAddPress}
                      style={{ alignSelf: "flex-start" }}
                    >
                      <Plus size={14} /> Thêm bài báo ngay
                    </button>
                  </div>

                  <div className="mbs-card">
                    <div className="mbs-card-header">
                      <h3 className="mbs-card-title">
                        Bài báo đã thêm ({config.pressArticles.length})
                      </h3>
                      <div className="mbs-choice-grid cols-2" style={{ width: 200 }}>
                        {(
                          [
                            { id: "grid", label: "Dạng thẻ" },
                            { id: "spotlight", label: "Dạng ngang" },
                          ] as { id: PressLayoutMode; label: string }[]
                        ).map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            className={`mbs-choice-btn ${config.pressLayout === pl.id ? "active" : ""}`}
                            style={{ padding: "0.35rem" }}
                            onClick={() => updateConfig((p) => ({ ...p, pressLayout: pl.id }))}
                          >
                            {pl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {config.pressArticles.length === 0 ? (
                      <p className="mbs-helper-text">Chưa có bài báo nào. Hãy thêm ở khung phía trên.</p>
                    ) : (
                      config.pressArticles.map((art) => (
                        <div key={art.id} className="mbs-sub-item">
                          <div className="mbs-sub-item-head">
                            <strong>{art.title}</strong>
                            <button
                              type="button"
                              className="mbs-icon-btn"
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  pressArticles: p.pressArticles.filter((x) => x.id !== art.id),
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <span className="mbs-helper-text">
                            {art.source} • {art.date}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {/* ======================================================
                  DRAWER: PROJECTS
                 ====================================================== */}
              {activeDrawer === "projects" && (
                <div className="mbs-card">
                  <h3 className="mbs-card-title">
                    <FolderGit2 size={15} /> Thêm dự án tiêu biểu
                  </h3>
                  <div className="mbs-field">
                    <label>Tên dự án</label>
                    <input
                      type="text"
                      value={newProjectTitle}
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      placeholder="VD: Nền tảng phân tích dữ liệu bán lẻ"
                    />
                  </div>
                  <div className="mbs-field">
                    <label>Mô tả ngắn gọn</label>
                    <textarea
                      rows={2}
                      value={newProjectDesc}
                      onChange={(e) => setNewProjectDesc(e.target.value)}
                    />
                  </div>
                  <div className="mbs-field">
                    <label>Công nghệ sử dụng (cách nhau dấu phẩy)</label>
                    <input
                      type="text"
                      value={newProjectTools}
                      onChange={(e) => setNewProjectTools(e.target.value)}
                      placeholder="React, Java, AWS"
                    />
                  </div>
                  <div className="mbs-field-row">
                    <div className="mbs-field">
                      <label>Link sản phẩm</label>
                      <input type="url" value={newProjectUrl} onChange={(e) => setNewProjectUrl(e.target.value)} placeholder="https://..." />
                    </div>
                    <div className="mbs-field">
                      <label>Link GitHub</label>
                      <input type="url" value={newProjectGithub} onChange={(e) => setNewProjectGithub(e.target.value)} placeholder="https://github.com/..." />
                    </div>
                  </div>
                  <div className="mbs-upload-actions">
                    <label className="mbs-btn" style={{ cursor: "pointer" }}>
                      <Upload size={13} />
                      <span>{newProjectThumb ? newProjectThumb.name : "Ảnh minh họa"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => setNewProjectThumb(e.target.files?.[0] || null)}
                      />
                    </label>
                    <button
                      type="button"
                      className="mbs-btn mbs-btn--primary"
                      disabled={creatingProject}
                      onClick={handleAddProject}
                    >
                      {creatingProject ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                      <span>Thêm dự án</span>
                    </button>
                  </div>

                  {(brandData?.projects || []).map((proj) => (
                    <div key={proj.id} className="mbs-sub-item">
                      <div className="mbs-sub-item-head">
                        <strong>{proj.title}</strong>
                        <button
                          type="button"
                          className="mbs-icon-btn"
                          onClick={() => handleDeleteProject(proj.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================================================
                  DRAWER: SEO & PUBLISH
                 ====================================================== */}
              {activeDrawer === "seo" && (
                <div className="mbs-card">
                  <h3 className="mbs-card-title">
                    <Search size={15} /> Đường dẫn riêng &amp; hiển thị Google
                  </h3>
                  <div className="mbs-field">
                    <label>
                      <span>Đường dẫn trang cá nhân</span>
                      <button
                        type="button"
                        className="mbs-btn"
                        style={{ padding: "0.2rem 0.55rem", fontSize: "0.72rem" }}
                        onClick={() => setSlug(slugifyVietnamese(fullName || "mentor"))}
                      >
                        Tạo từ tên
                      </button>
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                      placeholder="nguyen-van-a"
                    />
                    <span className="mbs-helper-text">
                      Link chia sẻ: {window.location.origin}/mentors/{slug || "..."}
                    </span>
                  </div>

                  <div className="mbs-field">
                    <label>
                      <span>Tiêu đề hiển thị trên Google</span>
                      <span>{(config.seo.metaTitle || "").length}/65</span>
                    </label>
                    <input
                      type="text"
                      value={config.seo.metaTitle}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          seo: { ...p.seo, metaTitle: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div className="mbs-field">
                    <label>
                      <span>Mô tả ngắn khi tìm kiếm Google</span>
                      <span>{(config.seo.metaDescription || "").length}/160</span>
                    </label>
                    <textarea
                      rows={3}
                      value={config.seo.metaDescription}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          seo: { ...p.seo, metaDescription: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div className="mbs-field">
                    <label>Từ khóa tìm kiếm</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        type="text"
                        value={keywordInput}
                        placeholder="Nhập từ khóa rồi bấm +"
                        onChange={(e) => setKeywordInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className="mbs-btn"
                        onClick={() => {
                          if (!keywordInput.trim()) return;
                          updateConfig((p) => ({
                            ...p,
                            seo: {
                              ...p.seo,
                              keywords: Array.from(
                                new Set([...(p.seo.keywords || []), keywordInput.trim()]),
                              ),
                            },
                          }));
                          setKeywordInput("");
                        }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="mb-chip-row" style={{ marginTop: 6 }}>
                      {(config.seo.keywords || []).map((kw, kwIdx) => (
                        <span
                          key={`${kw}-${kwIdx}`}
                          className="mb-chip"
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              seo: {
                                ...p.seo,
                                keywords: p.seo.keywords.filter((k) => k !== kw),
                              },
                            }))
                          }
                        >
                          {kw} ×
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mbs-google-preview">
                    <span className="mbs-google-url">
                      {window.location.origin}/mentors/{slug || "mentor"}
                    </span>
                    <span className="mbs-google-title">
                      {config.seo.metaTitle || `${fullName} | Mentor SkillVerse`}
                    </span>
                    <span className="mbs-google-desc">
                      {config.seo.metaDescription ||
                        "Trang thương hiệu cá nhân chính thức của Mentor trên SkillVerse."}
                    </span>
                  </div>
                </div>
              )}

              {/* ======================================================
                  DRAWER: DRAG-AND-DROP SECTION ORGANIZER
                 ====================================================== */}
              {activeDrawer === "layout" && (
                <div className="mbs-card">
                  <h3 className="mbs-card-title">
                    <GripVertical size={15} /> Kéo thả để sắp xếp thứ tự các mục
                  </h3>
                  <Reorder.Group
                    axis="y"
                    values={config.sections}
                    onReorder={(nextOrder) =>
                      updateConfig((p) => ({ ...p, sections: nextOrder }))
                    }
                    className="mbs-reorder-list"
                  >
                    {config.sections.map((block, idx) => {
                      const meta = BRAND_SECTION_REGISTRY.find((m) => m.id === block.id);
                      return (
                        <Reorder.Item
                          key={block.id}
                          value={block}
                          className={`mbs-reorder-item ${!block.visible ? "is-hidden" : ""}`}
                        >
                          <div className="mbs-reorder-top">
                            <GripVertical size={16} style={{ color: "#64748b" }} />
                            <div className="mbs-reorder-info">
                              <strong>{meta?.defaultTitle || block.id}</strong>
                              <span>{meta?.shortDesc}</span>
                            </div>
                            <button
                              type="button"
                              className="mbs-icon-btn"
                              disabled={idx === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveSectionById(block.id, -1);
                              }}
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="mbs-icon-btn"
                              disabled={idx === config.sections.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveSectionById(block.id, 1);
                              }}
                            >
                              <ArrowDown size={13} />
                            </button>
                            {!meta?.locked && (
                              <button
                                type="button"
                                className="mbs-icon-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateConfig((p) => ({
                                    ...p,
                                    sections: p.sections.map((s) =>
                                      s.id === block.id
                                        ? { ...s, visible: !s.visible }
                                        : s,
                                    ),
                                  }));
                                }}
                              >
                                {block.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                              </button>
                            )}
                          </div>
                        </Reorder.Item>
                      );
                    })}
                  </Reorder.Group>
                </div>
              )}
            </div>

            <div className="mbs-drawer-footer">
              <button
                type="button"
                className="mbs-btn"
                onClick={() => setActiveDrawer(null)}
              >
                Xong, xem toàn trang
              </button>

              {drawerInfo.nextPanel ? (
                <button
                  type="button"
                  className="mbs-btn mbs-btn--primary"
                  onClick={() => openDrawerAndScroll(drawerInfo.nextPanel!)}
                >
                  <span>Bước tiếp theo</span>
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  className="mbs-btn mbs-btn--primary"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                >
                  <Rocket size={14} />
                  <span>Xuất bản trang ngay</span>
                </button>
              )}
            </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* Mentor Media Library Picker Modal */}
      {libraryPicker &&
        createPortal(
          <div
            className="mbs-lib-backdrop"
            onClick={() => setLibraryPicker(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="mbs-lib-modal" onClick={(e) => e.stopPropagation()}>
              <div className="mbs-drawer-header">
                <div>
                  <h2>{libraryPicker.title}</h2>
                  <p>
                    Tất cả ảnh/video bạn đã tải lên đều được lưu tự động và chống trùng lặp.
                  </p>
                </div>
                <button
                  type="button"
                  className="mbs-drawer-close"
                  onClick={() => setLibraryPicker(null)}
                >
                  <X size={17} />
                </button>
              </div>

              <div className="mbs-lib-grid">
                {mediaLibrary
                  .filter((item) =>
                    libraryPicker.filter === "all"
                      ? true
                      : item.resourceType === libraryPicker.filter,
                  )
                  .map((item, idx) => (
                    <div key={item.id ?? `${item.url}-${idx}`} className="mbs-lib-item">
                      <div
                        className="mbs-lib-thumb"
                        onClick={() => {
                          if (libraryPicker.onPick) {
                            libraryPicker.onPick(item);
                            setLibraryPicker(null);
                            showSuccess("Đã chọn từ thư viện", "Tệp đã được áp dụng lên trang.");
                          }
                        }}
                        title={libraryPicker.onPick ? "Nhấn để chọn tệp này" : item.fileName}
                      >
                        {item.resourceType === "video" ? (
                          <video src={item.url} muted preload="metadata" />
                        ) : (
                          <img src={item.url} alt={item.fileName || "Media"} loading="lazy" />
                        )}
                      </div>
                      <div className="mbs-lib-meta">
                        <span>{item.fileName || item.assetType}</span>
                        {item.id && (
                          <button
                            type="button"
                            className="mbs-icon-btn"
                            title="Xóa khỏi thư viện"
                            onClick={() => handleDeleteLibraryItem(item)}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                {mediaLibrary.filter((item) =>
                  libraryPicker.filter === "all"
                    ? true
                    : item.resourceType === libraryPicker.filter,
                ).length === 0 && (
                  <p className="mbs-helper-text" style={{ gridColumn: "1 / -1", textAlign: "center", padding: "2rem 0" }}>
                    Thư viện chưa có tệp nào. Hãy tải ảnh/video lên để lưu tự động vào đây.
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default MentorBrandStudio;
