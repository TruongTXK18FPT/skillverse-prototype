import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAppToast } from "../../context/ToastContext";
import {
  getAllMentors,
  toggleFavoriteMentor,
  getMyFavoriteMentors,
  getVerifiedSkillsByMentorId,
  MentorProfile,
} from "../../services/mentorProfileService";
import { getMentorReviewStats } from "../../services/reviewService";
import MeowlGuide from "../../components/meowl/MeowlGuide";
import UplinkHeader, {
  DomainFilterOption,
  MentorSortOption,
  MentorStatusFilter,
  SkillFilterOption,
  SkillScopeFilter,
} from "../../components/mentorship-hud/UplinkHeader";
import UplinkGrid from "../../components/mentorship-hud/UplinkGrid";
import MasterProfileCard from "../../components/mentorship-hud/MasterProfileCard";
import Pagination from "../../components/shared/Pagination";
import BookingModal from "../../components/mentorship-hud/BookingModal";
import LoginRequiredModal from "../../components/auth/LoginRequiredModal";
import {
  classifySkillDomain,
  formatSkillDisplayName,
  getDomainLabel,
  MENTOR_SKILL_DOMAINS,
  normalizeSkillKey,
} from "../../utils/mentorSkillTaxonomy";
import "../../components/mentorship-hud/mentorship-modern.css";

interface Mentor {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviews: number;
  hourlyRate: number;
  roadmapMentoringPrice?: number;
  expertise: string[];
  languages: string[];
  availability: string;
  experience: string;
  experienceYears: number;
  bio: string;
  avatar: string;
  cutoutImageUrl?: string;
  studioPortraitUrl?: string;
  coverBannerUrl?: string;
  brandAccentColor?: string;
  brandHeadline?: string;
  badges: string[];
  isFavorite: boolean;
  slug?: string;
  preChatEnabled?: boolean;
  verifiedSkills: string[];
  hasVerifiedSkills: boolean;
  domains: string[];
}

function upsertMetaTag(
  attr: "name" | "property",
  key: string,
  content: string,
) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function computeMentorDomains(
  expertise: string[],
  verifiedSkills: string[],
  title: string,
): string[] {
  const domainSet = new Set<string>();
  const allTokens = [...verifiedSkills, ...expertise];

  allTokens.forEach((skill) => {
    const dom = classifySkillDomain(skill);
    if (dom !== "other") {
      domainSet.add(dom);
    }
  });

  if (domainSet.size === 0 && title) {
    const titleDom = classifySkillDomain(title);
    domainSet.add(titleDom);
  }

  if (domainSet.size === 0) {
    domainSet.add("other");
  }

  return Array.from(domainSet);
}

const MentorshipPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { showInfo } = useAppToast();
  const location = useLocation();
  const navigate = useNavigate();

  const primaryRole = user?.primaryRole?.toUpperCase() ?? "";
  const canUseMentorshipActions =
    primaryRole === "USER" || primaryRole === "LEARNER" || primaryRole === "";

  const initialParams = useMemo(
    () => new URLSearchParams(location.search),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [searchQuery, setSearchQuery] = useState(
    () => initialParams.get("search")?.trim() || "",
  );
  const [statusFilter, setStatusFilter] = useState<MentorStatusFilter>(() => {
    const raw = initialParams.get("tab");
    if (raw === "all" || raw === "verified" || raw === "favorites") return raw;
    return "all";
  });
  const [selectedDomain, setSelectedDomain] = useState(
    () => initialParams.get("domain")?.trim() || "all",
  );
  const [selectedSkill, setSelectedSkill] = useState(
    () => initialParams.get("skill")?.trim() || "all",
  );
  const [skillScope, setSkillScope] = useState<SkillScopeFilter>("all");
  const [sortBy, setSortBy] = useState<MentorSortOption>("rating_desc");

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedMentorForBooking, setSelectedMentorForBooking] =
    useState<Mentor | null>(null);
  const [bookingContext, setBookingContext] = useState<
    { bookingType: "GENERAL" | "ROADMAP_MENTORING" } | undefined
  >(undefined);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const mentorsPerPage = 9;

  // Fetch public mentors list (SEO-friendly — accessible to guests & search engines!)
  // Only fetch personal favorites when authenticated.
  const fetchMentors = useCallback(async () => {
    try {
      setLoading(true);
      const [profiles, favorites] = await Promise.all([
        getAllMentors(),
        isAuthenticated
          ? getMyFavoriteMentors().catch(() => [] as MentorProfile[])
          : Promise.resolve([] as MentorProfile[]),
      ]);

      const favoriteIds = new Set(favorites.map((f) => f.id.toString()));

      if (!Array.isArray(profiles)) {
        setMentors([]);
        return;
      }

      const baseMentors: Mentor[] = profiles.map((profile: MentorProfile) => {
        const experienceYears = profile.experience || 0;
        const calculatedRate = 200000 + experienceYears * 50000;
        const finalRate =
          profile.hourlyRate && profile.hourlyRate > 0
            ? profile.hourlyRate
            : calculatedRate;

        const expertise =
          profile.skills && profile.skills.length > 0 ? profile.skills : [];
        const title = profile.specialization || "Chuyên gia cố vấn";

        return {
          id: profile.id.toString(),
          name:
            `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
            "Mentor SkillVerse",
          title,
          rating:
            typeof profile.ratingAverage === "number"
              ? profile.ratingAverage
              : 0,
          reviews:
            typeof profile.ratingCount === "number" ? profile.ratingCount : 0,
          hourlyRate: finalRate,
          roadmapMentoringPrice:
            profile.roadmapMentoringPrice && profile.roadmapMentoringPrice > 0
              ? profile.roadmapMentoringPrice
              : undefined,
          expertise,
          languages: ["Tiếng Việt", "Tiếng Anh"],
          availability: "Linh hoạt",
          experience:
            experienceYears > 0
              ? `${experienceYears} năm kinh nghiệm`
              : "Chuyên gia thực chiến",
          experienceYears,
          bio:
            profile.bio ||
            "Đồng hành cùng học viên qua các bài toán thực tế và định hướng lộ trình sự nghiệp rõ ràng.",
          avatar: profile.avatar || "",
          cutoutImageUrl: profile.cutoutImageUrl || undefined,
          studioPortraitUrl: profile.studioPortraitUrl || undefined,
          coverBannerUrl: profile.coverBannerUrl || undefined,
          brandAccentColor: profile.brandAccentColor || undefined,
          brandHeadline: profile.brandHeadline || undefined,
          badges:
            profile.achievements && profile.achievements.length > 0
              ? profile.achievements
              : [],
          isFavorite: favoriteIds.has(profile.id.toString()),
          slug: profile.slug,
          preChatEnabled: profile.preChatEnabled,
          verifiedSkills: [],
          hasVerifiedSkills: false,
          domains: computeMentorDomains(expertise, [], title),
        };
      });

      setMentors(baseMentors);

      // Enrich verified skills & missing review stats in parallel
      try {
        const enrichedMentors = await Promise.all(
          baseMentors.map(async (mentor) => {
            const updated: Mentor = { ...mentor };

            try {
              const verifiedSkills = await getVerifiedSkillsByMentorId(
                Number(mentor.id),
              );
              updated.verifiedSkills = Array.isArray(verifiedSkills)
                ? verifiedSkills
                : [];
              updated.hasVerifiedSkills = updated.verifiedSkills.length > 0;
              updated.domains = computeMentorDomains(
                updated.expertise,
                updated.verifiedSkills,
                updated.title,
              );
            } catch {
              updated.verifiedSkills = [];
              updated.hasVerifiedSkills = false;
            }

            if ((updated.reviews ?? 0) === 0) {
              try {
                const stats = await getMentorReviewStats(Number(mentor.id));
                updated.rating = stats.averageRating;
                updated.reviews = stats.totalReviews;
              } catch {
                // Keep defaults
              }
            }

            return updated;
          }),
        );
        setMentors(enrichedMentors);
      } catch {
        // Keep baseMentors on partial enrichment failure
      }
    } catch (error) {
      console.error("Error fetching mentors:", error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchMentors();
  }, [fetchMentors]);

  // Sync URL query params -> search state when navigated externally
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchFromUrl = params.get("search")?.trim();
    if (searchFromUrl && searchFromUrl !== searchQuery) {
      setSearchQuery(searchFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  useEffect(() => {
    if (location.state && (location.state as { openChatWith?: unknown }).openChatWith) {
      showInfo(
        "Chat chỉ mở sau khi đặt lịch",
        "Mentor chat không còn mở trực tiếp từ trang mentorship. Hãy vào booking hoặc Messenger sau khi đã đặt lịch.",
      );
    }
  }, [location.state, showInfo]);

  // Lock body scroll when any modal is open
  useEffect(() => {
    const shouldLock = bookingModalOpen || showLoginModal;
    if (shouldLock) {
      document.body.classList.add("ms-scroll-lock");
    } else {
      document.body.classList.remove("ms-scroll-lock");
    }
    return () => {
      document.body.classList.remove("ms-scroll-lock");
    };
  }, [bookingModalOpen, showLoginModal]);

  // Base pool filtered by status (All / Verified / Favorites) so domain & skill counts always match!
  const statusScopedMentors = useMemo(() => {
    if (statusFilter === "verified") {
      return mentors.filter((m) => m.hasVerifiedSkills);
    }
    if (statusFilter === "favorites") {
      return mentors.filter((m) => m.isFavorite);
    }
    return mentors;
  }, [mentors, statusFilter]);

  const statusCounts = useMemo(
    () => ({
      all: mentors.length,
      verified: mentors.filter((m) => m.hasVerifiedSkills).length,
      favorites: mentors.filter((m) => m.isFavorite).length,
    }),
    [mentors],
  );

  // Build categorized domain list from current status-scoped mentors
  const domainOptions = useMemo<DomainFilterOption[]>(() => {
    const counts: Record<string, number> = {};
    statusScopedMentors.forEach((mentor) => {
      mentor.domains.forEach((domId) => {
        counts[domId] = (counts[domId] || 0) + 1;
      });
    });

    const ordered: DomainFilterOption[] = [
      { id: "all", label: "Tất cả lĩnh vực", count: statusScopedMentors.length },
    ];

    MENTOR_SKILL_DOMAINS.forEach((dom) => {
      if (counts[dom.id] > 0) {
        ordered.push({ id: dom.id, label: dom.label, count: counts[dom.id] });
      }
    });

    if (counts["other"] > 0) {
      ordered.push({
        id: "other",
        label: getDomainLabel("other"),
        count: counts["other"],
      });
    }

    return ordered;
  }, [statusScopedMentors]);

  // Build categorized skill catalog with verified vs general counts
  const skillOptions = useMemo<SkillFilterOption[]>(() => {
    const map = new Map<
      string,
      {
        name: string;
        domainId: string;
        mentorIds: Set<string>;
        verifiedMentorIds: Set<string>;
      }
    >();

    statusScopedMentors.forEach((mentor) => {
      const register = (rawSkill: string, isVerified: boolean) => {
        const key = normalizeSkillKey(rawSkill);
        if (!key || key === "chung") return;
        let entry = map.get(key);
        if (!entry) {
          entry = {
            name: formatSkillDisplayName(rawSkill),
            domainId: classifySkillDomain(rawSkill),
            mentorIds: new Set<string>(),
            verifiedMentorIds: new Set<string>(),
          };
          map.set(key, entry);
        }
        entry.mentorIds.add(mentor.id);
        if (isVerified) {
          entry.verifiedMentorIds.add(mentor.id);
        }
      };

      mentor.verifiedSkills.forEach((s) => register(s, true));
      mentor.expertise.forEach((s) => register(s, false));
    });

    return Array.from(map.entries())
      .map(([id, entry]) => ({
        id,
        name: entry.name,
        domainId: entry.domainId,
        count: entry.mentorIds.size,
        verifiedCount: entry.verifiedMentorIds.size,
        isVerified: entry.verifiedMentorIds.size > 0,
      }))
      .sort((a, b) => {
        // Verified skills first, then by mentor count desc, then alphabetically
        if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
        if (b.count !== a.count) return b.count - a.count;
        return a.name.localeCompare(b.name, "vi");
      });
  }, [statusScopedMentors]);

  // Final filtered & sorted mentor list
  const filteredMentors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return statusScopedMentors
      .filter((mentor) => {
        const matchesSearch =
          !q ||
          mentor.name.toLowerCase().includes(q) ||
          mentor.title.toLowerCase().includes(q) ||
          mentor.bio.toLowerCase().includes(q) ||
          mentor.expertise.some(
            (skill) =>
              skill.toLowerCase().includes(q) ||
              normalizeSkillKey(skill).includes(q),
          ) ||
          mentor.verifiedSkills.some(
            (skill) =>
              skill.toLowerCase().includes(q) ||
              normalizeSkillKey(skill).includes(q),
          );

        const matchesDomain =
          selectedDomain === "all" || mentor.domains.includes(selectedDomain);

        let matchesSkill = true;
        if (selectedSkill !== "all") {
          const hasVerifiedMatch = mentor.verifiedSkills.some(
            (s) => normalizeSkillKey(s) === selectedSkill,
          );
          const hasExpertiseMatch = mentor.expertise.some(
            (s) => normalizeSkillKey(s) === selectedSkill,
          );
          matchesSkill =
            skillScope === "verified"
              ? hasVerifiedMatch
              : hasVerifiedMatch || hasExpertiseMatch;
        } else if (skillScope === "verified") {
          matchesSkill = mentor.hasVerifiedSkills;
        }

        return matchesSearch && matchesDomain && matchesSkill;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.hourlyRate - b.hourlyRate;
        if (sortBy === "price_desc") return b.hourlyRate - a.hourlyRate;
        if (sortBy === "experience_desc") {
          return b.experienceYears - a.experienceYears;
        }
        return (
          (b.rating || 0) - (a.rating || 0) ||
          (b.reviews || 0) - (a.reviews || 0) ||
          (b.hasVerifiedSkills ? 1 : 0) - (a.hasVerifiedSkills ? 1 : 0)
        );
      });
  }, [
    statusScopedMentors,
    searchQuery,
    selectedDomain,
    selectedSkill,
    skillScope,
    sortBy,
  ]);

  const hasActiveFilters =
    statusFilter !== "all" ||
    selectedDomain !== "all" ||
    selectedSkill !== "all" ||
    skillScope !== "all" ||
    searchQuery.trim().length > 0;

  // Pick top 3 featured mentors for the orbital hero hub (prefer verified, highest rated, with photo)
  const featuredHeroMentors = useMemo(() => {
    return [...mentors]
      .sort((a, b) => {
        const scoreA =
          (a.hasVerifiedSkills ? 100 : 0) +
          (a.avatar || a.studioPortraitUrl || a.cutoutImageUrl ? 30 : 0) +
          (a.rating || 0) * 10 +
          Math.min(a.reviews || 0, 20);
        const scoreB =
          (b.hasVerifiedSkills ? 100 : 0) +
          (b.avatar || b.studioPortraitUrl || b.cutoutImageUrl ? 30 : 0) +
          (b.rating || 0) * 10 +
          Math.min(b.reviews || 0, 20);
        return scoreB - scoreA;
      })
      .slice(0, 3)
      .map((m) => ({
        id: m.id,
        slug: m.slug,
        name: m.name,
        title: m.title,
        avatar: m.studioPortraitUrl || m.avatar || m.cutoutImageUrl || "",
        rating: m.rating,
        reviews: m.reviews,
        isVerified: m.hasVerifiedSkills,
        topSkill: m.verifiedSkills[0] || m.expertise[0] || "",
      }));
  }, [mentors]);

  // Dynamic SEO Head metadata (Title, Meta Description, Keywords, OG, Twitter, Canonical)
  useEffect(() => {
    const activeSkillName =
      selectedSkill !== "all"
        ? skillOptions.find((s) => s.id === selectedSkill)?.name
        : undefined;
    const activeDomainName =
      selectedDomain !== "all" ? getDomainLabel(selectedDomain) : undefined;

    const seoTitle = activeSkillName
      ? `Mentor ${activeSkillName} 1:1 đã xác thực | SkillVerse Mentorship`
      : activeDomainName
        ? `Mentor lĩnh vực ${activeDomainName} | SkillVerse Mentorship`
        : "Tìm Mentor 1:1 Đã Xác Thực Kỹ Năng – Cố Vấn Nghề Nghiệp | SkillVerse";

    const seoDescription = activeSkillName
      ? `Kết nối trực tiếp với ${filteredMentors.length} Mentor chuyên sâu ${activeSkillName} trên SkillVerse. Đặt lịch cố vấn 1:1, review dự án thực tế và đồng hành lộ trình.`
      : `Khám phá ${mentors.length || "đội ngũ"} chuyên gia Mentor đã xác thực kỹ năng trên SkillVerse. Đặt lịch cố vấn 1:1 minh bạch, nghe câu chuyện nghề nghiệp và đồng hành lộ trình phát triển bản thân.`;

    const seoKeywords = [
      "SkillVerse Mentorship",
      "tìm mentor 1:1",
      "cố vấn nghề nghiệp",
      "mentor đã xác thực kỹ năng",
      "đồng hành lộ trình học",
      activeDomainName,
      activeSkillName,
      ...skillOptions.slice(0, 8).map((s) => `mentor ${s.name}`),
    ]
      .filter(Boolean)
      .join(", ");

    const canonicalUrl = `${window.location.origin}/mentorship`;

    document.title = seoTitle;
    upsertMetaTag("name", "description", seoDescription);
    upsertMetaTag("name", "keywords", seoKeywords);
    upsertMetaTag("name", "robots", "index, follow");
    upsertMetaTag("property", "og:title", seoTitle);
    upsertMetaTag("property", "og:description", seoDescription);
    upsertMetaTag("property", "og:type", "website");
    upsertMetaTag("property", "og:url", canonicalUrl);
    upsertMetaTag("name", "twitter:card", "summary_large_image");
    upsertMetaTag("name", "twitter:title", seoTitle);
    upsertMetaTag("name", "twitter:description", seoDescription);
    upsertCanonicalLink(canonicalUrl);
  }, [
    selectedSkill,
    selectedDomain,
    skillOptions,
    filteredMentors.length,
    mentors.length,
  ]);

  // Structured Data JSON-LD (CollectionPage + ItemList + BreadcrumbList) for Google Rich Results
  const structuredData = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://skillverse.vn";

    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Trang chủ",
              item: `${origin}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Mentorship",
              item: `${origin}/mentorship`,
            },
          ],
        },
        {
          "@type": "CollectionPage",
          name: "Danh sách Mentor Cố vấn 1:1 SkillVerse",
          description:
            "Mạng lưới chuyên gia cố vấn đã xác thực kỹ năng trên SkillVerse, hỗ trợ cố vấn 1:1 và đồng hành lộ trình nghề nghiệp.",
          url: `${origin}/mentorship`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: filteredMentors.length,
            itemListElement: filteredMentors.slice(0, 12).map((mentor, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              url: `${origin}/mentors/${mentor.slug || mentor.id}`,
              item: {
                "@type": "Person",
                name: mentor.name,
                jobTitle: mentor.title,
                description: mentor.bio,
                image:
                  mentor.cutoutImageUrl ||
                  mentor.studioPortraitUrl ||
                  mentor.avatar ||
                  undefined,
                knowsAbout:
                  mentor.verifiedSkills.length > 0
                    ? mentor.verifiedSkills
                    : mentor.expertise,
                ...(mentor.reviews > 0
                  ? {
                      aggregateRating: {
                        "@type": "AggregateRating",
                        ratingValue: Number(mentor.rating.toFixed(1)),
                        reviewCount: mentor.reviews,
                      },
                    }
                  : {}),
              },
            })),
          },
        },
      ],
    };
  }, [filteredMentors]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSelectedDomain("all");
    setSelectedSkill("all");
    setSkillScope("all");
    setSortBy("rating_desc");
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (nextStatus: MentorStatusFilter) => {
    if (nextStatus === "favorites" && !isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setStatusFilter(nextStatus);
    setCurrentPage(1);
  };

  const handleToggleFavorite = async (mentorId: string) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    try {
      const id = parseInt(mentorId, 10);
      const newStatus = await toggleFavoriteMentor(id);
      setMentors((prev) =>
        prev.map((m) =>
          m.id === mentorId ? { ...m, isFavorite: newStatus } : m,
        ),
      );
    } catch (error) {
      console.error("Failed to toggle favorite", error);
    }
  };

  const handleBookSession = (mentor: Mentor) => {
    if (!isAuthenticated) {
      setSelectedMentorForBooking(mentor);
      setShowLoginModal(true);
      return;
    }

    if (!canUseMentorshipActions) {
      showInfo(
        "Chỉ học viên được đặt lịch",
        "Tính năng đặt lịch mentorship chỉ dành cho tài khoản học viên.",
      );
      return;
    }

    if (mentor.id === String(user?.id)) {
      showInfo(
        "Không thể tự đặt lịch",
        "Bạn không thể đặt lịch mentorship với chính tài khoản mentor của mình.",
      );
      return;
    }

    setSelectedMentorForBooking(mentor);
    setBookingContext(undefined);
    setBookingModalOpen(true);
  };

  const handleBookRoadmap = (mentor: Mentor) => {
    if (!isAuthenticated) {
      setSelectedMentorForBooking(mentor);
      setShowLoginModal(true);
      return;
    }

    if (!canUseMentorshipActions) {
      showInfo(
        "Chỉ học viên được đặt lịch",
        "Tính năng đặt lịch mentorship chỉ dành cho tài khoản học viên.",
      );
      return;
    }

    if (mentor.id === String(user?.id)) {
      showInfo(
        "Không thể tự đặt lịch",
        "Bạn không thể đặt lịch mentorship với chính tài khoản mentor của mình.",
      );
      return;
    }

    setSelectedMentorForBooking(mentor);
    setBookingContext({ bookingType: "ROADMAP_MENTORING" });
    setBookingModalOpen(true);
  };

  const startIndex = (currentPage - 1) * mentorsPerPage;
  const currentMentors = filteredMentors.slice(
    startIndex,
    startIndex + mentorsPerPage,
  );

  return (
    <main className="ms-page">
      {/* Structured Data JSON-LD for Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <UplinkHeader
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setCurrentPage(1);
        }}
        featuredMentors={featuredHeroMentors}
        isMentorUser={primaryRole === "MENTOR"}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        statusCounts={statusCounts}
        domains={domainOptions}
        selectedDomain={selectedDomain}
        onDomainChange={(domId) => {
          setSelectedDomain(domId);
          setSelectedSkill("all");
          setCurrentPage(1);
        }}
        skills={skillOptions}
        selectedSkill={selectedSkill}
        onSkillChange={(skillId) => {
          setSelectedSkill(skillId);
          setCurrentPage(1);
        }}
        skillScope={skillScope}
        onSkillScopeChange={(scope) => {
          setSkillScope(scope);
          setSelectedSkill("all");
          setCurrentPage(1);
        }}
        totalCount={filteredMentors.length}
        totalMentorsInSystem={mentors.length}
        sortBy={sortBy}
        onSortChange={(nextSort) => {
          setSortBy(nextSort);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="ms-container">
        <UplinkGrid
          loading={loading}
          isEmpty={filteredMentors.length === 0 && !loading}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        >
          {currentMentors.map((mentor) => (
            <MasterProfileCard
              key={mentor.id}
              id={mentor.id}
              name={mentor.name}
              title={mentor.title}
              rating={mentor.rating}
              reviews={mentor.reviews}
              hourlyRate={mentor.hourlyRate}
              roadmapMentoringPrice={mentor.roadmapMentoringPrice}
              expertise={mentor.expertise}
              languages={mentor.languages}
              availability={mentor.availability}
              experience={mentor.experience}
              bio={mentor.bio}
              avatar={mentor.avatar}
              cutoutImageUrl={mentor.cutoutImageUrl}
              studioPortraitUrl={mentor.studioPortraitUrl}
              coverBannerUrl={mentor.coverBannerUrl}
              brandAccentColor={mentor.brandAccentColor}
              brandHeadline={mentor.brandHeadline}
              badges={mentor.badges}
              isFavorite={mentor.isFavorite}
              preChatEnabled={mentor.preChatEnabled}
              verifiedSkills={mentor.verifiedSkills}
              slug={mentor.slug}
              onEstablishLink={() => handleBookSession(mentor)}
              onBookRoadmap={() => handleBookRoadmap(mentor)}
              onToggleFavorite={() => handleToggleFavorite(mentor.id)}
              onViewProfile={() =>
                navigate(
                  mentor.slug ? `/mentors/${mentor.slug}` : `/mentors/${mentor.id}`,
                )
              }
            />
          ))}
        </UplinkGrid>

        {filteredMentors.length > mentorsPerPage && (
          <Pagination
            totalItems={filteredMentors.length}
            itemsPerPage={mentorsPerPage}
            currentPage={currentPage}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>

      <MeowlGuide currentPage="profile" />

      {selectedMentorForBooking && (
        <BookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          mentorId={selectedMentorForBooking.id}
          mentorName={selectedMentorForBooking.name}
          mentorAvatar={
            selectedMentorForBooking.studioPortraitUrl ||
            selectedMentorForBooking.avatar ||
            selectedMentorForBooking.cutoutImageUrl
          }
          mentorTitle={selectedMentorForBooking.title}
          hourlyRate={selectedMentorForBooking.hourlyRate}
          roadmapMentoringPrice={selectedMentorForBooking.roadmapMentoringPrice}
          journeyContext={bookingContext}
        />
      )}

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="Đăng nhập để tiếp tục"
        message="Bạn cần đăng nhập tài khoản SkillVerse để đặt lịch cố vấn hoặc lưu mentor yêu thích."
        feature="Đặt lịch và đồng hành cùng Mentor"
      />
    </main>
  );
};

export default MentorshipPage;
