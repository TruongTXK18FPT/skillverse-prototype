import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import sliderService from "../../services/sliderService";
import { ChevronRight } from "lucide-react";
import MeowlGuide from "../../components/meowl/MeowlGuide";
import WhatIsSkillverseSection from "../../components/home/WhatIsSkillverseSection";
import RoadmapConstellationSection from "../../components/home/RoadmapConstellationSection";
import AwardsPressSection from "../../components/home/AwardsPressSection";
import SocialTvBroadcastSection from "../../components/home/SocialTvBroadcastSection";
import PremiumVaultSection from "../../components/home/PremiumVaultSection";
import TeamShowcaseSection from "../../components/home/TeamShowcaseSection";
import PlatformReviewsSection from "../../components/home/PlatformReviewsSection";
import ScrollRevealSection from "../../components/home/ScrollRevealSection";
import ShootingStarsLayer from "../../components/home/ShootingStarsLayer";
import { useSeoMeta } from "../../hooks/useSeoMeta";
import "../../styles/HomePage.css";
import "../../styles/HomeAwardV2.css";
import "../../components/home/HomeCosmicUnified.css";

// Slider images
import slide1 from "../../assets/sliders/slider-1.png";
import slide2 from "../../assets/sliders/slider-2.png";
import slide3 from "../../assets/sliders/slider-3.png";
import slide4 from "../../assets/sliders/slider-4.png";
import slide5 from "../../assets/sliders/slider-5.png";
import slide6 from "../../assets/sliders/slider-6.png";

interface HeroSlideItem {
  image: string;
  title: string;
  description: string;
  cta: string;
  route: string;
}

const DEFAULT_SLIDES: HeroSlideItem[] = [
  {
    image: slide1,
    title: "Bắt đầu hành trình phát triển kỹ năng có lộ trình",
    description:
      "Hệ sinh thái AI kết hợp định hướng nghề nghiệp, lộ trình cá nhân hóa, Mentor xác thực và cơ hội thực chiến",
    cta: "Khám phá SkillVerse",
    route: "/journey",
  },
  {
    image: slide2,
    title: "Lộ trình học bằng AI cá nhân hóa",
    description:
      "Làm trắc nghiệm năng lực đầu vào để AI thiết kế lộ trình từng chặng và ghép đôi Mentor đồng hành 1:1",
    cta: "Tạo lộ trình học của bạn",
    route: "/roadmap",
  },
  {
    image: slide3,
    title: "Học tập tương tác & thực chiến",
    description:
      "Chinh phục các khóa học Micro-learning tinh gọn, thực hành dự án thật và nhận chấm điểm AI tức thì",
    cta: "Bắt đầu học ngay",
    route: "/courses",
  },
  {
    image: slide4,
    title: "Portfolio thông minh & tạo CV 1-Click",
    description:
      "Sở hữu hồ sơ năng lực có đường dẫn Slug riêng, tích hợp chứng chỉ xác thực và xuất CV chuẩn ATS chỉ với 1 click",
    cta: "Tạo Portfolio của bạn",
    route: "/portfolio",
  },
  {
    image: slide5,
    title: "Cơ hội việc làm đang chờ bạn",
    description:
      "Kết nối trực tiếp với doanh nghiệp tuyển dụng và biến kỹ năng đã xác thực thành thu nhập thực tế",
    cta: "Kết nối cơ hội việc làm",
    route: "/jobs",
  },
  {
    image: slide6,
    title: "Mở khóa đặc quyền SkillVerse Premium",
    description:
      "Nâng cấp tài khoản để mở khóa sức mạnh AI chuyên sâu và tăng tốc sự nghiệp toàn diện",
    cta: "Xem các gói Premium",
    route: "/premium",
  },
];

const SEO_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      name: "SkillVerse",
      url: "https://skillverse.vn",
      slogan: "Học đúng – Luyện thật – Làm được",
      description:
        "Nền tảng AI toàn diện định hướng nghề nghiệp, tạo lộ trình học cá nhân hóa cùng Mentor xác thực, xây dựng Portfolio thông minh và tạo CV 1-click cho thế hệ trẻ.",
      award: [
        "Giải Ươm tạo 100 triệu đồng – SIHUB Innovation Quest 2025 (Sở Khoa học & Công nghệ TP.HCM)",
        "Top 25 FIP Youth Startup 2025 – FPT University",
        "Top 11 Toàn quốc – TechYouth Builder Challenge 2025",
      ],
    },
    {
      "@type": "ItemList",
      name: "Lộ trình học tập & phát triển nghề nghiệp 6 bước khép kín tại SkillVerse",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Cố vấn nghề nghiệp AI cùng trợ lý Meowl",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Lộ trình học bằng AI & ghép đôi Mentor xác thực",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Học tập tương tác qua Micro-learning & dự án thực tế",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Phản hồi & chấm bài tức thì bằng AI",
        },
        {
          "@type": "ListItem",
          position: 5,
          name: "Chứng chỉ năng lực được công nhận có mã xác thực",
        },
        {
          "@type": "ListItem",
          position: 6,
          name: "Hồ sơ Portfolio thông minh có Slug & tạo CV 1-Click",
        },
      ],
    },
  ],
};

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [theme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme || "light";
  });

  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<HeroSlideItem[]>(DEFAULT_SLIDES);

  useSeoMeta({
    title: "SkillVerse – Nền tảng AI Định hướng & Học tập Nghề nghiệp",
    description:
      "SkillVerse – Hệ sinh thái AI định hướng nghề nghiệp cùng Meowl AI, học theo lộ trình cá nhân hóa với Mentor xác thực và tạo CV/Portfolio chỉ 1 click.",
    canonical: "/",
    ogType: "website",
    jsonLd: SEO_STRUCTURED_DATA,
  });

  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.replace("#", "");
      window.setTimeout(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  }, []);

  useEffect(() => {
    const fetchSliders = async () => {
      try {
        const apiSliders =
          await sliderService.getPublicSliders(isAuthenticated);
        if (apiSliders && apiSliders.length > 0) {
          const mappedSlides: HeroSlideItem[] = apiSliders.map((slider) => ({
            image: slider.imageUrl,
            title: slider.title,
            description: slider.description,
            cta: slider.ctaText || "Khám phá ngay",
            route: slider.ctaLink || "/",
          }));
          setSlides(mappedSlides);
          setCurrentSlide(0);
        }
      } catch (error) {
        console.error("Failed to fetch sliders, using default", error);
      }
    };
    fetchSliders();
  }, [isAuthenticated]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Auto-advance hero slider smoothly
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="homepage-container">
      {/* Subtle random shooting stars across the cosmic sky */}
      <ShootingStarsLayer />

      {/* 1. Hero Slider Section */}
      <section
        className="slider-hero-section"
        aria-label="Giới thiệu nổi bật SkillVerse"
      >
        <div className="slider-container">
          {slides.map((slide, index) => {
            const isActive = index === currentSlide;
            const isExternal = /^https?:\/\//i.test(slide.route);

            return (
              <div
                key={index}
                className={`slider-slide ${isActive ? "slider-slide-active" : ""}`}
                aria-hidden={!isActive}
              >
                <div className="slider-image-wrapper">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="slider-image"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding={index === 0 ? "sync" : "async"}
                  />
                  <div className="slider-overlay"></div>
                </div>

                <div className="slider-content">
                  <div className="slider-cosmic-dust"></div>
                  {/* Single stable H1 on slide 0 so the page H1 does not mutate every 7s */}
                  {index === 0 ? (
                    <h1 className="slider-title">{slide.title}</h1>
                  ) : (
                    <h2 className="slider-title">{slide.title}</h2>
                  )}
                  <p className="slider-description">{slide.description}</p>
                  {isExternal ? (
                    <a
                      href={slide.route}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="slider-cta-button slider-primary-button"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <span className="slider-button-text">{slide.cta}</span>
                      <ChevronRight className="slider-button-icon" size={20} />
                      <span className="slider-button-glow"></span>
                    </a>
                  ) : (
                    <Link
                      to={slide.route}
                      className="slider-cta-button slider-primary-button"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <span className="slider-button-text">{slide.cta}</span>
                      <ChevronRight className="slider-button-icon" size={20} />
                      <span className="slider-button-glow"></span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {/* Navigation Arrows */}
          <button
            type="button"
            className="slider-nav-button slider-nav-prev"
            onClick={goToPrevSlide}
            aria-label="Slide trước"
          >
            <ChevronRight size={32} />
          </button>
          <button
            type="button"
            className="slider-nav-button slider-nav-next"
            onClick={goToNextSlide}
            aria-label="Slide tiếp theo"
          >
            <ChevronRight size={32} />
          </button>

          {/* Dots Navigation */}
          <div className="slider-dots" role="tablist" aria-label="Chọn slide">
            {slides.map((slide, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === currentSlide}
                className={`slider-dot ${index === currentSlide ? "slider-dot-active" : ""}`}
                onClick={() => goToSlide(index)}
                aria-label={`Chuyển tới slide ${index + 1}: ${slide.title}`}
              >
                <span className="slider-dot-inner"></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. SkillVerse Là Gì? (Tương đồng phong cách Hologram trang About) */}
      <ScrollRevealSection>
        <WhatIsSkillverseSection />
      </ScrollRevealSection>

      {/* 3. Tại Sao Chọn SkillVerse? (6 Viên Đá Lộ Trình Khép Kín + Modal Demo Tương Tác) */}
      <ScrollRevealSection>
        <RoadmapConstellationSection />
      </ScrollRevealSection>

      {/* 4. Thành Tích & Giải Thưởng Báo Chí + System Diagnostics */}
      <ScrollRevealSection>
        <AwardsPressSection />
      </ScrollRevealSection>

      {/* 5. Đánh Giá Nền Tảng SkillVerse (Luồng đánh giá chạy dọc ngẫu nhiên chuẩn Neon Tech) */}
      <ScrollRevealSection>
        <PlatformReviewsSection />
      </ScrollRevealSection>

      {/* 6. Kênh Mạng Xã Hội (2 Chiếc TV TikTok & Facebook Tự Phát Khi Lướt Qua) */}
      <ScrollRevealSection>
        <SocialTvBroadcastSection />
      </ScrollRevealSection>

      {/* 7. Mở Khóa Sức Mạnh – Bảng Giá SkillVerse Premium */}
      <ScrollRevealSection>
        <PremiumVaultSection />
      </ScrollRevealSection>

      {/* 8. Đội Ngũ Sáng Lập & Phát Triển SkillVerse (Trang trọng & Neon Tech) */}
      <ScrollRevealSection>
        <TeamShowcaseSection />
      </ScrollRevealSection>

      {/* Meowl Guide */}
      <MeowlGuide currentPage="home" />
    </div>
  );
};

export default HomePage;
