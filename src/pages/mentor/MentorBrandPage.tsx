import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import mentorBrandService from "../../services/mentorBrandService";
import { listCoursesByAuthor } from "../../services/courseService";
import {
  getPublicBookingReviewsByMentor,
  ReviewResponse,
} from "../../services/reviewService";
import { CourseSummaryDTO } from "../../data/courseDTOs";
import {
  MentorBrandResponse,
  parseMentorBrandConfig,
} from "../../types/MentorBrand";
import MentorBrandRenderer from "../../components/mentor-brand/MentorBrandRenderer";
import BookingModal from "../../components/mentorship-hud/BookingModal";
import LoginRequiredModal from "../../components/auth/LoginRequiredModal";
import MeowlKuruLoader from "../../components/kuru-loader/MeowlKuruLoader";

interface MentorBrandPageProps {
  overrideSlug?: string;
  overrideMentorId?: number;
}

const MentorBrandPage: React.FC<MentorBrandPageProps> = ({
  overrideSlug,
  overrideMentorId,
}) => {
  const { slug: routeSlug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const resolvedSlug = overrideSlug ?? routeSlug;

  const [brandData, setBrandData] = useState<MentorBrandResponse | null>(null);
  const [courses, setCourses] = useState<CourseSummaryDTO[]>([]);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingType, setBookingType] = useState<"GENERAL" | "ROADMAP_MENTORING">(
    "GENERAL",
  );
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    let active = true;
    const loadBrand = async () => {
      try {
        setLoading(true);
        setError(null);

        let profile: MentorBrandResponse;
        if (overrideMentorId) {
          profile = await mentorBrandService.getPublicBrandByMentorId(overrideMentorId);
        } else if (resolvedSlug && /^\d+$/.test(resolvedSlug)) {
          profile = await mentorBrandService.getPublicBrandByMentorId(Number(resolvedSlug));
        } else if (resolvedSlug) {
          profile = await mentorBrandService.getPublicBrandBySlug(resolvedSlug);
        } else {
          throw new Error("Không tìm thấy đường dẫn Mentor");
        }

        if (!active) return;
        setBrandData(profile);

        // Fetch public courses & booking reviews in parallel
        const [coursesRes, reviewsRes] = await Promise.all([
          listCoursesByAuthor(profile.mentorId, 0, 12).catch(() => null),
          getPublicBookingReviewsByMentor(profile.mentorId).catch(() => []),
        ]);

        if (!active) return;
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
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Không tìm thấy trang thương hiệu Mentor này hoặc trang chưa được công khai.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    loadBrand();
    return () => {
      active = false;
    };
  }, [resolvedSlug, overrideMentorId]);

  const config = useMemo(
    () => parseMentorBrandConfig(brandData?.brandConfig, brandData || undefined),
    [brandData],
  );

  // SEO metadata & OpenGraph tags
  useEffect(() => {
    if (!brandData) return;

    const metaTitle =
      config.seo.metaTitle ||
      `${brandData.fullName} – ${brandData.professionalTitle || "Mentor SkillVerse"} | SkillVerse`;
    const metaDesc =
      config.seo.metaDescription ||
      brandData.metaDescription ||
      brandData.bio ||
      `Trang thương hiệu cá nhân chính thức của Mentor ${brandData.fullName} trên SkillVerse.`;

    document.title = metaTitle;

    const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    upsertMeta("name", "description", metaDesc);
    if (config.seo.keywords?.length) {
      upsertMeta("name", "keywords", config.seo.keywords.join(", "));
    }
    upsertMeta("property", "og:title", metaTitle);
    upsertMeta("property", "og:description", metaDesc);
    upsertMeta("property", "og:type", "profile");
    const ogImg =
      config.seo.ogImageUrl ||
      config.coverBannerUrl ||
      config.cutoutImageUrl ||
      brandData.avatarUrl ||
      "";
    if (ogImg) {
      upsertMeta("property", "og:image", ogImg);
    }
  }, [brandData, config]);

  const structuredData = useMemo(() => {
    if (!brandData) return null;
    const sameAs = Object.values(config.socialLinks || {}).filter(Boolean);
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      mainEntity: {
        "@type": "Person",
        name: brandData.fullName,
        jobTitle: brandData.professionalTitle || "Mentor",
        description: config.seo.metaDescription || brandData.bio || "",
        image:
          config.cutoutImageUrl ||
          config.studioPortraitUrl ||
          brandData.avatarUrl ||
          undefined,
        url: window.location.href,
        sameAs,
        knowsAbout: brandData.skills || [],
      },
    };
  }, [brandData, config]);

  const handleBookSession = (type: "GENERAL" | "ROADMAP_MENTORING") => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setBookingType(type);
    setBookingModalOpen(true);
  };

  if (loading) {
    return (
      <div className="mb-page mb-page--cosmic-starfield">
        <div className="mb-state-center">
          <MeowlKuruLoader size="large" />
          <p style={{ color: "#94a3b8" }}>Đang tải trang thương hiệu Mentor...</p>
        </div>
      </div>
    );
  }

  if (error || !brandData) {
    return (
      <div className="mb-page mb-page--cosmic-starfield">
        <div className="mb-state-center">
          <h1 style={{ margin: 0, color: "#fff" }}>Không tìm thấy trang thương hiệu</h1>
          <p style={{ color: "#94a3b8", maxWidth: 460 }}>{error}</p>
          <Link to="/mentorship" className="mb-back-btn">
            <ArrowLeft size={16} />
            <span>Khám phá danh sách Mentor</span>
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(user?.id && Number(user.id) === Number(brandData.mentorId));
  const fallbackRate =
    brandData.hourlyRate && brandData.hourlyRate > 0
      ? brandData.hourlyRate
      : 200000 + (brandData.yearsOfExperience || 0) * 50000;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}

      <MentorBrandRenderer
        data={brandData}
        config={config}
        courses={courses}
        reviews={reviews}
        isOwner={isOwner}
        onBookSession={handleBookSession}
        onOpenStudio={() => navigate("/mentor/brand-studio")}
      />

      {bookingModalOpen && (
        <BookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          mentorId={String(brandData.mentorId)}
          mentorName={brandData.fullName}
          mentorAvatar={
            config.studioPortraitUrl ||
            brandData.avatarUrl ||
            config.cutoutImageUrl ||
            undefined
          }
          mentorTitle={brandData.professionalTitle || undefined}
          hourlyRate={fallbackRate}
          roadmapMentoringPrice={brandData.roadmapMentoringPrice || undefined}
          journeyContext={
            bookingType === "ROADMAP_MENTORING"
              ? { bookingType: "ROADMAP_MENTORING" }
              : undefined
          }
        />
      )}

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="Đăng nhập để đặt lịch cố vấn"
        message={`Đăng nhập tài khoản SkillVerse để đặt lịch đồng hành cùng Mentor ${brandData.fullName}.`}
      />
    </>
  );
};

export default MentorBrandPage;
