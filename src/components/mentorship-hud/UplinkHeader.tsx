import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Heart,
  Layers,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { formatSkillDisplayName } from "../../utils/mentorSkillTaxonomy";
import "./mentorship-modern.css";

export type MentorSortOption =
  | "rating_desc"
  | "experience_desc"
  | "price_asc"
  | "price_desc";

export type MentorStatusFilter = "all" | "verified" | "favorites";
export type SkillScopeFilter = "all" | "verified";

export interface DomainFilterOption {
  id: string;
  label: string;
  count: number;
}

export interface SkillFilterOption {
  id: string; // normalized skill key
  name: string; // clean display label
  domainId: string;
  count: number;
  verifiedCount: number;
  isVerified: boolean;
}

export interface HeroMentorPreview {
  id: string;
  slug?: string;
  name: string;
  title: string;
  avatar: string;
  rating: number;
  reviews: number;
  isVerified: boolean;
  topSkill?: string;
}

interface UplinkHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  featuredMentors?: HeroMentorPreview[];
  isMentorUser?: boolean;
  statusFilter: MentorStatusFilter;
  onStatusFilterChange: (status: MentorStatusFilter) => void;
  statusCounts: {
    all: number;
    verified: number;
    favorites: number;
  };
  domains: DomainFilterOption[];
  selectedDomain: string;
  onDomainChange: (domainId: string) => void;
  skills: SkillFilterOption[];
  selectedSkill: string;
  onSkillChange: (skillId: string) => void;
  skillScope: SkillScopeFilter;
  onSkillScopeChange: (scope: SkillScopeFilter) => void;
  totalCount: number;
  totalMentorsInSystem: number;
  sortBy: MentorSortOption;
  onSortChange: (sort: MentorSortOption) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const COMPACT_QUICK_SKILLS = 6;

const FALLBACK_ORBIT_SLOTS: HeroMentorPreview[] = [
  {
    id: "placeholder-1",
    name: "Chuyên gia Tech Lead",
    title: "Kiến trúc & Review dự án",
    avatar: "",
    rating: 5.0,
    reviews: 24,
    isVerified: true,
    topSkill: "System Design",
  },
  {
    id: "placeholder-2",
    name: "Cố vấn Nghề nghiệp",
    title: "Lộ trình & Phỏng vấn thử",
    avatar: "",
    rating: 4.9,
    reviews: 18,
    isVerified: true,
    topSkill: "Mock Interview",
  },
  {
    id: "placeholder-3",
    name: "Mentor Thực chiến",
    title: "Đồng hành 1:1 theo chặng",
    avatar: "",
    rating: 5.0,
    reviews: 15,
    isVerified: true,
    topSkill: "Portfolio Review",
  },
];

function getInitials(name: string): string {
  const parts = (name || "M").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

const UplinkHeader: React.FC<UplinkHeaderProps> = ({
  searchQuery,
  onSearchChange,
  featuredMentors = [],
  isMentorUser = false,
  statusFilter,
  onStatusFilterChange,
  statusCounts,
  domains,
  selectedDomain,
  onDomainChange,
  skills,
  selectedSkill,
  onSkillChange,
  skillScope,
  onSkillScopeChange,
  totalCount,
  totalMentorsInSystem,
  sortBy,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
}) => {
  const [skillDrawerOpen, setSkillDrawerOpen] = useState(false);
  const [skillSearch, setSkillSearch] = useState("");

  // Always render 3 balanced mentor nodes around the central constellation hub
  const orbitMentors = useMemo(() => {
    const result: (HeroMentorPreview & { isPlaceholder?: boolean })[] = [];
    for (let i = 0; i < 3; i++) {
      if (featuredMentors[i]) {
        result.push(featuredMentors[i]);
      } else {
        result.push({ ...FALLBACK_ORBIT_SLOTS[i], isPlaceholder: true });
      }
    }
    return result;
  }, [featuredMentors]);

  const filteredSkillOptions = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    return skills.filter((item) => {
      if (skillScope === "verified" && !item.isVerified) return false;
      if (selectedDomain !== "all" && item.domainId !== selectedDomain) {
        return false;
      }
      if (q && !item.name.toLowerCase().includes(q) && !item.id.includes(q)) {
        return false;
      }
      return true;
    });
  }, [skills, skillScope, selectedDomain, skillSearch]);

  const quickSkills = useMemo(() => {
    const base = filteredSkillOptions.slice(0, COMPACT_QUICK_SKILLS);
    if (selectedSkill !== "all" && !base.some((s) => s.id === selectedSkill)) {
      const activeItem = filteredSkillOptions.find(
        (s) => s.id === selectedSkill,
      );
      if (activeItem) {
        return [activeItem, ...base.slice(0, COMPACT_QUICK_SKILLS - 1)];
      }
    }
    return base;
  }, [filteredSkillOptions, selectedSkill]);

  const hasMoreSkills = filteredSkillOptions.length > COMPACT_QUICK_SKILLS;
  const activeDomainLabel =
    domains.find((d) => d.id === selectedDomain)?.label || "";
  const activeSkillLabel =
    skills.find((s) => s.id === selectedSkill)?.name || "";

  return (
    <header className="ms-header-shell">
      {/* Cinematic Constellation Hero Banner */}
      <div className="ms-hero-banner">
        {/* Multi-Tone Aurora + Neural Constellation SVG Backdrop */}
        <div className="ms-hero-aurora" aria-hidden="true" />
        <svg
          className="ms-hero-constellation-svg"
          viewBox="0 0 1200 320"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="msStreamA" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="70%" stopColor="#818cf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="msStreamB" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="msCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#6366f1" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Luminous flowing light streams */}
          <path
            d="M280 280 C 440 210, 520 90, 680 140 C 810 180, 900 95, 1080 55"
            stroke="url(#msStreamA)"
            strokeWidth="1.6"
          />
          <path
            d="M320 305 C 470 235, 560 155, 695 160 C 820 165, 920 130, 1060 95"
            stroke="url(#msStreamB)"
            strokeWidth="1.1"
          />
          <path
            d="M360 70 C 495 110, 580 185, 725 145 C 835 115, 925 190, 1030 240"
            stroke="url(#msStreamB)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />

          {/* Constellation connection edges around hub */}
          <g stroke="rgba(125, 211, 252, 0.22)" strokeWidth="0.9">
            <line x1="470" y1="88" x2="615" y2="152" />
            <line x1="760" y1="84" x2="615" y2="152" />
            <line x1="655" y1="238" x2="615" y2="152" />
            <line x1="470" y1="88" x2="535" y2="48" />
            <line x1="760" y1="84" x2="860" y2="62" />
            <line x1="760" y1="84" x2="845" y2="165" />
            <line x1="655" y1="238" x2="770" y2="230" />
            <line x1="470" y1="88" x2="415" y2="178" />
          </g>

          {/* Subtle glowing constellation stars */}
          <g fill="#bae6fd">
            <circle cx="415" cy="178" r="2.2" opacity="0.65" />
            <circle cx="470" cy="88" r="3" opacity="0.85" />
            <circle cx="535" cy="48" r="2" opacity="0.55" />
            <circle cx="760" cy="84" r="3" opacity="0.85" />
            <circle cx="860" cy="62" r="2.2" opacity="0.55" />
            <circle cx="845" cy="165" r="2.4" opacity="0.5" />
            <circle cx="770" cy="230" r="2" opacity="0.55" />
            <circle cx="920" cy="112" r="1.8" opacity="0.45" />
            <circle cx="385" cy="122" r="1.8" opacity="0.45" />
          </g>

          {/* Center ambient hub glow */}
          <circle cx="620" cy="154" r="138" fill="url(#msCoreGlow)" />
        </svg>

        {/* Full-Bleed Inner Grid Container */}
        <div className="ms-hero-inner">
          <div className="ms-hero-grid">
            {/* Left Zone: Breadcrumb + Crisp Headline */}
            <div className="ms-hero-copy">
              <nav className="ms-breadcrumb" aria-label="Đường dẫn trang">
                <Link to="/" className="ms-breadcrumb-link">
                  Trang chủ
                </Link>
                <ChevronRight
                  size={13}
                  className="ms-breadcrumb-sep"
                  aria-hidden="true"
                />
                <span className="ms-breadcrumb-current" aria-current="page">
                  Mentorship
                </span>
              </nav>

              <h1>Tìm Mentor đồng hành</h1>
              <p>Cố vấn 1:1 cùng chuyên gia đã xác thực kỹ năng.</p>
            </div>

            {/* Center Zone: Streamlined Orbital Mentor Hub */}
            <div
              className="ms-orbit-stage"
              aria-label="Mạng lưới Mentor nổi bật"
            >
              <div className="ms-orbit-core-wrap" aria-hidden="true">
                <div className="ms-orbit-ring ms-orbit-ring--outer" />
                <div className="ms-orbit-ring ms-orbit-ring--inner" />
                <div className="ms-orbit-core">
                  <Sparkles size={16} />
                </div>
              </div>

              {orbitMentors.map((mentor, idx) => {
                const slotClass = `ms-orbit-card ms-orbit-card--${idx + 1}`;
                const cardContent = (
                  <>
                    <div className="ms-orbit-avatar-wrap">
                      {mentor.avatar ? (
                        <img
                          src={mentor.avatar}
                          alt={mentor.name}
                          className="ms-orbit-avatar"
                        />
                      ) : (
                        <div className="ms-orbit-monogram">
                          {getInitials(mentor.name)}
                        </div>
                      )}
                      <span className="ms-orbit-online-dot" aria-hidden="true" />
                    </div>

                    <div className="ms-orbit-card-info">
                      <div className="ms-orbit-card-top">
                        <strong className="ms-orbit-card-name">
                          {mentor.name}
                        </strong>
                        {mentor.isVerified && (
                          <ShieldCheck
                            size={11}
                            className="ms-orbit-verified-icon"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <span className="ms-orbit-card-role">{mentor.title}</span>
                      <div className="ms-orbit-card-meta">
                        <span className="ms-orbit-rating">
                          <Star
                            size={10}
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span>
                            {mentor.rating > 0
                              ? mentor.rating.toFixed(1)
                              : "Mới"}
                          </span>
                        </span>
                        {mentor.topSkill && (
                          <span className="ms-orbit-skill-mini">
                            {formatSkillDisplayName(mentor.topSkill)}
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                );

                if (mentor.isPlaceholder) {
                  return (
                    <div
                      key={mentor.id}
                      className={slotClass}
                      aria-hidden="true"
                    >
                      {cardContent}
                    </div>
                  );
                }

                return (
                  <Link
                    key={mentor.id}
                    to={
                      mentor.slug
                        ? `/mentors/${mentor.slug}`
                        : `/mentors/${mentor.id}`
                    }
                    className={slotClass}
                    title={`Nghe câu chuyện của ${mentor.name}`}
                  >
                    {cardContent}
                  </Link>
                );
              })}
            </div>

            {/* Right Zone: Become Mentor CTA + Compact Trust Stats */}
            <div className="ms-hero-right">
              <Link
                to={isMentorUser ? "/mentor/brand-studio" : "/register/mentor"}
                className="ms-become-mentor-btn"
              >
                <Plus size={15} aria-hidden="true" />
                <span>
                  {isMentorUser ? "Hồ sơ Mentor" : "Trở thành Mentor"}
                </span>
              </Link>

              <div className="ms-hero-stats" aria-label="Thống kê nhanh">
                <span className="ms-stat-chip">
                  <Users size={13} aria-hidden="true" />
                  <strong>{totalCount}</strong>
                  <span>Mentor</span>
                </span>
                <span className="ms-stat-chip ms-stat-chip--verified">
                  <ShieldCheck size={13} aria-hidden="true" />
                  <strong>{statusCounts.verified}</strong>
                  <span>Xác thực</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Floating Filter Bar */}
      <div className="ms-filter-container">
      <section className="ms-filter-panel" aria-label="Bộ lọc tìm kiếm Mentor">
        {/* Row 1: Status Tabs + Search + Sort */}
        <div className="ms-toolbar-top">
          <div
            className="ms-status-segment"
            role="tablist"
            aria-label="Phân loại danh sách Mentor"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "all"}
              className={`ms-seg-btn ${statusFilter === "all" ? "is-active" : ""}`}
              onClick={() => onStatusFilterChange("all")}
            >
              <span>Tất cả</span>
              <span className="ms-seg-count">{statusCounts.all}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "verified"}
              className={`ms-seg-btn ms-seg-btn--verified ${statusFilter === "verified" ? "is-active" : ""}`}
              onClick={() => onStatusFilterChange("verified")}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Đã xác thực</span>
              <span className="ms-seg-count">{statusCounts.verified}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "favorites"}
              className={`ms-seg-btn ms-seg-btn--fav ${statusFilter === "favorites" ? "is-active" : ""}`}
              onClick={() => onStatusFilterChange("favorites")}
            >
              <Heart
                size={14}
                fill={statusFilter === "favorites" ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span>Yêu thích</span>
              <span className="ms-seg-count">{statusCounts.favorites}</span>
            </button>
          </div>

          <div className="ms-toolbar-controls">
            <div className="ms-search-box">
              <Search className="ms-search-icon" size={16} aria-hidden="true" />
              <input
                type="search"
                className="ms-search-input"
                placeholder="Tìm tên mentor, chuyên môn hoặc kỹ năng..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Tìm kiếm mentor"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ms-search-clear"
                  onClick={() => onSearchChange("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              className="ms-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as MentorSortOption)}
              aria-label="Sắp xếp danh sách Mentor"
            >
              <option value="rating_desc">Đánh giá cao nhất</option>
              <option value="experience_desc">Kinh nghiệm nhiều nhất</option>
              <option value="price_asc">Học phí thấp → cao</option>
              <option value="price_desc">Học phí cao → thấp</option>
            </select>
          </div>
        </div>

        {/* Row 2: Compact Domain Selector + Skill Quick Chips + Expandable Skill Directory */}
        <div className="ms-compact-filter-row">
          {domains.length > 1 && (
            <div className="ms-domain-select-wrap">
              <Layers
                size={14}
                className="ms-domain-select-icon"
                aria-hidden="true"
              />
              <select
                className="ms-domain-select"
                value={selectedDomain}
                onChange={(e) => onDomainChange(e.target.value)}
                aria-label="Chọn lĩnh vực chuyên môn"
              >
                {domains.map((domain) => (
                  <option key={domain.id} value={domain.id}>
                    {domain.label} ({domain.count})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            className="ms-quick-skills-inline"
            role="group"
            aria-label="Kỹ năng nổi bật"
          >
            <button
              type="button"
              className={`ms-skill-filter-chip ${selectedSkill === "all" && skillScope === "all" ? "is-active" : ""}`}
              onClick={() => {
                onSkillChange("all");
                onSkillScopeChange("all");
              }}
            >
              Mọi kỹ năng
            </button>

            {quickSkills.map((skill) => {
              const isActive = selectedSkill === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  className={`ms-skill-filter-chip ${skill.isVerified ? "is-verified" : ""} ${isActive ? "is-active" : ""}`}
                  onClick={() => onSkillChange(isActive ? "all" : skill.id)}
                  aria-pressed={isActive}
                >
                  {skill.isVerified && (
                    <ShieldCheck
                      size={12}
                      className="ms-skill-shield"
                      aria-hidden="true"
                    />
                  )}
                  <span>{skill.name}</span>
                  <span className="ms-skill-chip-count">
                    {skillScope === "verified"
                      ? skill.verifiedCount
                      : skill.count}
                  </span>
                </button>
              );
            })}
          </div>

          {skills.length > 0 && (
            <button
              type="button"
              className={`ms-skill-drawer-btn ${skillDrawerOpen || skillScope === "verified" ? "is-open" : ""}`}
              onClick={() => setSkillDrawerOpen((prev) => !prev)}
              aria-expanded={skillDrawerOpen}
            >
              <SlidersHorizontal size={13} aria-hidden="true" />
              <span>
                {hasMoreSkills
                  ? `Danh mục kỹ năng (${filteredSkillOptions.length})`
                  : "Lọc kỹ năng"}
              </span>
              {skillDrawerOpen ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Clean Collapsible Skill Directory Panel */}
        {skillDrawerOpen && skills.length > 0 && (
          <div className="ms-skill-drawer">
            <div className="ms-skill-drawer-head">
              <div
                className="ms-skill-scope-switch"
                role="group"
                aria-label="Phân loại nguồn kỹ năng"
              >
                <button
                  type="button"
                  className={`ms-scope-btn ${skillScope === "all" ? "is-active" : ""}`}
                  onClick={() => onSkillScopeChange("all")}
                >
                  Tất cả kỹ năng
                </button>
                <button
                  type="button"
                  className={`ms-scope-btn ms-scope-btn--verified ${skillScope === "verified" ? "is-active" : ""}`}
                  onClick={() => onSkillScopeChange("verified")}
                >
                  <ShieldCheck size={12} aria-hidden="true" />
                  <span>Chỉ kỹ năng đã xác thực</span>
                </button>
              </div>

              <div className="ms-skill-quick-find">
                <Search size={13} aria-hidden="true" />
                <input
                  type="text"
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  placeholder="Tìm nhanh kỹ năng..."
                  aria-label="Tìm nhanh trong danh mục kỹ năng"
                />
                {skillSearch && (
                  <button
                    type="button"
                    onClick={() => setSkillSearch("")}
                    aria-label="Xóa tìm kỹ năng"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {filteredSkillOptions.length === 0 ? (
              <p className="ms-skills-empty-note">
                Không có kỹ năng nào phù hợp với bộ lọc hiện tại.
              </p>
            ) : (
              <div className="ms-skills-wrap-grid">
                {filteredSkillOptions.map((skill) => {
                  const isActive = selectedSkill === skill.id;
                  const countToShow =
                    skillScope === "verified"
                      ? skill.verifiedCount
                      : skill.count;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      className={`ms-skill-filter-chip ${skill.isVerified ? "is-verified" : ""} ${isActive ? "is-active" : ""}`}
                      onClick={() => {
                        onSkillChange(isActive ? "all" : skill.id);
                        setSkillDrawerOpen(false);
                      }}
                      aria-pressed={isActive}
                    >
                      {skill.isVerified && (
                        <ShieldCheck
                          size={12}
                          className="ms-skill-shield"
                          aria-hidden="true"
                        />
                      )}
                      <span>{skill.name}</span>
                      <span className="ms-skill-chip-count">{countToShow}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Active Filters Summary Bar */}
        {hasActiveFilters && (
          <div className="ms-active-filters-bar">
            <div className="ms-active-filters-list">
              <span className="ms-active-summary-text">
                Hiển thị <strong>{totalCount}</strong> / {totalMentorsInSystem}{" "}
                mentor
              </span>

              {statusFilter !== "all" && (
                <button
                  type="button"
                  className="ms-active-tag"
                  onClick={() => onStatusFilterChange("all")}
                >
                  <span>
                    {statusFilter === "verified" ? "Đã xác thực" : "Yêu thích"}
                  </span>
                  <X size={12} />
                </button>
              )}

              {selectedDomain !== "all" && activeDomainLabel && (
                <button
                  type="button"
                  className="ms-active-tag"
                  onClick={() => onDomainChange("all")}
                >
                  <span>{activeDomainLabel}</span>
                  <X size={12} />
                </button>
              )}

              {selectedSkill !== "all" && activeSkillLabel && (
                <button
                  type="button"
                  className="ms-active-tag"
                  onClick={() => onSkillChange("all")}
                >
                  <span>{activeSkillLabel}</span>
                  <X size={12} />
                </button>
              )}

              {skillScope === "verified" && (
                <button
                  type="button"
                  className="ms-active-tag"
                  onClick={() => onSkillScopeChange("all")}
                >
                  <span>Chỉ kỹ năng xác thực</span>
                  <X size={12} />
                </button>
              )}

              {searchQuery.trim() && (
                <button
                  type="button"
                  className="ms-active-tag"
                  onClick={() => onSearchChange("")}
                >
                  <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                  <X size={12} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="ms-reset-btn"
              onClick={onResetFilters}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          </div>
        )}
      </section>
      </div>
    </header>
  );
};

export default UplinkHeader;
