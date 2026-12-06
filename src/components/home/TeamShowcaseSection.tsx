import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { TEAM_MEMBERS } from "../../data/teamMembersData";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./TeamShowcaseSection.css";

const TeamShowcaseSection: React.FC = () => {
  return (
    <section
      className="sv-team-section"
      id="doi-ngu-phat-trien"
      aria-labelledby="sv-team-heading"
    >
      <div className="section-container">
        {/* Clean, Crisp Section Header HUD */}
        <SectionHeaderHUD
          id="sv-team-heading"
          indexLabel="07"
          eyebrow="BAN SÁNG LẬP & ĐIỀU HÀNH"
          titlePrefix="Đội Ngũ Kiến Tạo"
          titleHighlight="SkillVerse"
          icon={<Users size={24} />}
        />

        {/* Unified 2x2 Executive Team Cards Grid (Same Portrait Design for All Members) */}
        <div className="sv-founders-grid">
          {TEAM_MEMBERS.map((member) => (
            <Link
              key={member.slug}
              to={`/team/${member.slug}`}
              className="sv-founder-card"
              style={
                {
                  "--member-accent": member.accentColor,
                } as React.CSSProperties
              }
            >
              <div className="sv-founder-holo-corner tl" aria-hidden="true" />
              <div className="sv-founder-holo-corner br" aria-hidden="true" />

              {/* Left Portrait Frame (Consistent across all members) */}
              <div className="sv-founder-photo-frame">
                {member.portraitImage ? (
                  <>
                    <img
                      src={member.portraitImage}
                      alt={`${member.name} – ${member.roleTitle}`}
                      className="sv-founder-studio-img"
                      loading="lazy"
                    />
                    <div
                      className="sv-founder-photo-vignette"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <div className="sv-founder-monogram-stage">
                    <div className="sv-monogram-grid" aria-hidden="true" />
                    <div className="sv-monogram-orb">
                      <span>{member.initials}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Executive Info */}
              <div className="sv-founder-content">
                <span className="sv-member-tier-badge">
                  <ShieldCheck size={13} />
                  {member.badge}
                </span>

                <h3 className="sv-founder-name">{member.name}</h3>
                <p className="sv-founder-role">{member.roleTitle}</p>

                <div className="sv-member-edu-row">
                  <GraduationCap size={15} />
                  <span>{member.education}</span>
                </div>

                <p className="sv-founder-summary">{member.cardSummary}</p>

                {/* Original Transparent Organization & University Logos */}
                {member.affiliationLogos && member.affiliationLogos.length > 0 && (
                  <div className="sv-founder-org-logos">
                    {member.affiliationLogos.map((logo) => (
                      <div
                        key={logo.name}
                        className="sv-org-logo-chip"
                        title={logo.name}
                      >
                        <img src={logo.src} alt={logo.name} loading="lazy" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="sv-founder-cta-row">
                  <span className="sv-member-portfolio-cta">
                    <span>Xem Portfolio chi tiết</span>
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamShowcaseSection;
