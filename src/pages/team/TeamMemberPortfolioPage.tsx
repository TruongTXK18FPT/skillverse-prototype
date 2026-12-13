import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  TEAM_MEMBERS,
  getTeamMemberBySlug,
} from "../../data/teamMembersData";
import "./TeamMemberPortfolioPage.css";

const TeamMemberPortfolioPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const member = getTeamMemberBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    if (member) {
      document.title = `${member.name} – ${member.roleTitle} | SkillVerse`;
    }
  }, [member]);

  if (!member) {
    return (
      <div className="sv-member-page sv-member-not-found">
        <div className="sv-member-container">
          <h1>Không tìm thấy hồ sơ thành viên</h1>
          <p>Đường dẫn hồ sơ không tồn tại hoặc đã được thay đổi.</p>
          <Link to="/" className="sv-member-back-btn">
            <ArrowLeft size={17} />
            <span>Quay lại Trang chủ SkillVerse</span>
          </Link>
        </div>
      </div>
    );
  }

  const otherMembers = TEAM_MEMBERS.filter((m) => m.slug !== member.slug);

  return (
    <div
      className="sv-member-page"
      style={
        {
          "--profile-accent": member.accentColor,
        } as React.CSSProperties
      }
    >
      <div className="sv-member-container">
        {/* Top Breadcrumb Navigation */}
        <nav className="sv-member-top-nav" aria-label="Điều hướng hồ sơ đội ngũ">
          <Link to="/#doi-ngu-phat-trien" className="sv-member-back-btn">
            <ArrowLeft size={16} />
            <span>Quay lại Đội ngũ SkillVerse</span>
          </Link>

          <span className="sv-member-verified-pill">
            <ShieldCheck size={14} />
            <span>SKILLVERSE OFFICIAL MEMBER PORTFOLIO</span>
          </span>
        </nav>

        {/* =====================================================
            HERO PORTFOLIO SHOWCASE (NEON TECH SPLIT STAGE)
           ===================================================== */}
        <header className="sv-member-hero-card">
          <div className="sv-hero-corner tl" aria-hidden="true" />
          <div className="sv-hero-corner tr" aria-hidden="true" />
          <div className="sv-hero-corner bl" aria-hidden="true" />
          <div className="sv-hero-corner br" aria-hidden="true" />

          <div className="sv-member-hero-info">
            <span className="sv-member-hero-badge">
              <Sparkles size={13} />
              <span>{member.badge}</span>
            </span>

            <h1 className="sv-member-hero-name">{member.name}</h1>
            <p className="sv-member-hero-role">{member.roleTitle}</p>
            <p className="sv-member-hero-statement">{member.statement}</p>

            <div className="sv-member-meta-pills">
              <span className="sv-meta-pill">
                <GraduationCap size={15} />
                <span>{member.education}</span>
              </span>
              <span className="sv-meta-pill">
                <MapPin size={15} />
                <span>{member.location}</span>
              </span>
            </div>

            {/* External Action Links */}
            <div className="sv-member-hero-links">
              {member.links.portfolio && (
                <a
                  href={member.links.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sv-hero-link-btn primary"
                >
                  <Globe size={16} />
                  <span>Portfolio Cá Nhân</span>
                  <ExternalLink size={14} />
                </a>
              )}
              {member.links.github && (
                <a
                  href={member.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sv-hero-link-btn"
                >
                  <Github size={16} />
                  <span>GitHub</span>
                </a>
              )}
              {member.links.linkedin && (
                <a
                  href={member.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sv-hero-link-btn"
                >
                  <Linkedin size={16} />
                  <span>LinkedIn</span>
                </a>
              )}
              {member.links.email && (
                <a
                  href={`mailto:${member.links.email}`}
                  className="sv-hero-link-btn"
                >
                  <Mail size={16} />
                  <span>Liên hệ Email</span>
                </a>
              )}
              {member.links.phone && (
                <a
                  href={`tel:${member.links.phone}`}
                  className="sv-hero-link-btn"
                >
                  <Phone size={16} />
                  <span>{member.links.phone}</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Hologram Cutout Stage */}
          <div className="sv-member-hero-stage">
            <div className="sv-stage-grid" aria-hidden="true" />
            <div className="sv-stage-glow-ring" aria-hidden="true" />
            {member.cutoutImage ? (
              <img
                src={member.cutoutImage}
                alt={`Chân dung ${member.name}`}
                className="sv-stage-cutout-img"
              />
            ) : (
              <div className="sv-stage-monogram-big">
                <span>{member.initials}</span>
              </div>
            )}
            <div className="sv-stage-floating-hud">
              <span className="sv-hud-dot" />
              <span>SKILLVERSE.VN • ACTIVE LEADER</span>
            </div>
          </div>
        </header>

        {/* =====================================================
            4-COLUMN KEY METRICS BAR
           ===================================================== */}
        <section className="sv-member-metrics-grid" aria-label="Điểm nhấn nổi bật">
          {member.metrics.map((metric) => (
            <div key={metric.label} className="sv-member-metric-card">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </section>

        {/* =====================================================
            EDITORIAL STORY + STUDIO PORTRAIT
           ===================================================== */}
        <section className="sv-member-story-section">
          <div
            className={`sv-member-story-grid ${member.portraitImage ? "has-photo" : ""}`}
          >
            {member.portraitImage && (
              <figure className="sv-story-portrait-frame">
                <img
                  src={member.portraitImage}
                  alt={`${member.name} – ${member.roleTitle} tại SkillVerse`}
                  loading="lazy"
                />
                <figcaption>
                  <strong>{member.name}</strong> • {member.shortRole}
                </figcaption>
              </figure>
            )}

            <article className="sv-story-article-card">
              <div className="sv-section-kicker">
                <Terminal size={15} />
                <span>HỒ SƠ CHUYÊN MÔN &amp; HÀNH TRÌNH KIẾN TẠO</span>
              </div>
              <h2>{member.storyTitle}</h2>
              <div className="sv-story-paragraphs">
                {member.storyParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* =====================================================
            EXPERIENCE & CORE RESPONSIBILITIES (COMPACT EXECUTIVE LAYOUT)
           ===================================================== */}
        <section className="sv-member-section-block">
          <div className="sv-block-header">
            <div className="sv-section-kicker">
              <Briefcase size={15} />
              <span>KINH NGHIỆM &amp; TRÁCH NHIỆM TRỌNG TÂM</span>
            </div>
            <h2>Kinh Nghiệm Làm Việc &amp; Đóng Góp Thực Chiến</h2>
          </div>

          <div className="sv-exp-timeline">
            {member.experiences.map((exp, idx) => (
              <article key={idx} className="sv-exp-card">
                <div className="sv-exp-compact-top">
                  <div className="sv-exp-brand-left">
                    {exp.orgLogo && (
                      <div
                        className={`sv-exp-org-logo-box ${exp.orgLogoDarkBg ? "is-dark" : ""}`}
                      >
                        <img
                          src={exp.orgLogo}
                          alt={exp.organization}
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="sv-exp-title-group">
                      <h3>{exp.role}</h3>
                      <p className="sv-exp-org">
                        {exp.organization}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="sv-exp-period">{exp.period}</span>
                </div>

                <ul className="sv-exp-highlights">
                  {exp.highlights.map((item, hIdx) => (
                    <li key={hIdx}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {exp.tags && exp.tags.length > 0 && (
                  <div className="sv-exp-tags">
                    {exp.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* =====================================================
            TECH STACK & ACHIEVEMENTS SPLIT
           ===================================================== */}
        <section className="sv-member-bottom-grid">
          {/* Tech Stack Matrix */}
          <div className="sv-member-panel">
            <div className="sv-section-kicker">
              <Cpu size={15} />
              <span>NĂNG LỰC CÔNG NGHỆ &amp; CHUYÊN MÔN</span>
            </div>
            <h2>Tech Stack &amp; Kỹ Năng Cốt Lõi</h2>

            <div className="sv-tech-groups-list">
              {member.techGroups.map((group) => (
                <div key={group.category} className="sv-tech-group">
                  <h3>{group.category}</h3>
                  <div className="sv-tech-chips">
                    {group.items.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Achievements */}
          <div className="sv-member-panel">
            <div className="sv-section-kicker">
              <Award size={15} />
              <span>HỌC VẤN &amp; CỘT MỐC NỔI BẬT</span>
            </div>
            <h2>Thành Tựu &amp; Nền Tảng Đào Tạo</h2>

            <div className="sv-edu-highlight-box">
              {member.educationLogo ? (
                <div className="sv-edu-logo-pill">
                  <img
                    src={member.educationLogo}
                    alt={member.education}
                    loading="lazy"
                  />
                </div>
              ) : (
                <GraduationCap size={22} />
              )}
              <div>
                <strong>{member.education}</strong>
                <span>Chuyên môn công nghệ &amp; ứng dụng thực tiễn</span>
              </div>
            </div>

            <ul className="sv-achievement-list">
              {member.achievements.map((ach, idx) => (
                <li key={idx}>
                  <Sparkles size={15} />
                  <span>{ach}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* =====================================================
            EXPLORE OTHER SKILLVERSE TEAM MEMBERS
           ===================================================== */}
        <section className="sv-other-members-section">
          <div className="sv-other-header">
            <h2>Khám Phá Các Thành Viên Khác Của SkillVerse</h2>
          </div>

          <div className="sv-other-members-grid">
            {otherMembers.map((other) => (
              <Link
                key={other.slug}
                to={`/team/${other.slug}`}
                className="sv-other-member-pill"
              >
                <div className="sv-other-avatar">
                  {other.portraitImage ? (
                    <img src={other.portraitImage} alt={other.name} />
                  ) : (
                    <span>{other.initials}</span>
                  )}
                </div>
                <div className="sv-other-meta">
                  <strong>{other.name}</strong>
                  <span>{other.shortRole}</span>
                </div>
                <ArrowUpRight size={17} className="sv-other-arrow" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TeamMemberPortfolioPage;
