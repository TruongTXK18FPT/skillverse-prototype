import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Rocket, Compass, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./WhatIsSkillverseSection.css";

const WhatIsSkillverseSection: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const stats = [
    {
      value: "45+",
      label: "Lộ trình nghề nghiệp",
      sub: "Thuộc 12 lĩnh vực trọng điểm",
    },
    {
      value: "3",
      label: "Trụ cột khép kín",
      sub: "Học đúng – Luyện thật – Làm được",
    },
    {
      value: "1:1",
      label: "Mentor xác thực",
      sub: "Chuyên gia đồng hành thực chiến",
    },
    {
      value: "1-Click",
      label: "Portfolio & AI CV",
      sub: "Chứng minh năng lực tức thì",
    },
  ];

  return (
    <section
      className="what-is-sv-section"
      id="skillverse-la-gi"
      aria-labelledby="what-is-sv-heading"
    >
      <div className="section-container what-is-sv-container">
        {/* Hologram Overview Card - Balanced & Centered */}
        <motion.div
          className="what-is-sv-holo-panel"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
        >
          <div className="what-is-sv-corner top-left" aria-hidden="true" />
          <div className="what-is-sv-corner top-right" aria-hidden="true" />
          <div className="what-is-sv-corner bottom-left" aria-hidden="true" />
          <div className="what-is-sv-corner bottom-right" aria-hidden="true" />

          <div className="what-is-sv-badge">
            <Compass size={15} />
            <span className="sv-sec-hud-index">01</span>
            <span className="sv-sec-hud-beacon" aria-hidden="true" />
            <span>HỆ SINH THÁI GIÁO DỤC &amp; NGHỀ NGHIỆP AI</span>
          </div>

          <h2 id="what-is-sv-heading" className="what-is-sv-title">
            <span className="what-is-sv-title-neon">SkillVerse</span> là gì?
          </h2>

          <p className="what-is-sv-tagline-en">
            Learn Fast. Fail Smart. Improve Constantly.
          </p>
          <p className="what-is-sv-tagline-vi">
            Học đúng lộ trình – Luyện dự án thật – Chạm cơ hội thật
          </p>

          <p className="what-is-sv-lead">
            <strong>SkillVerse</strong> là hệ sinh thái AI toàn diện đồng hành
            cùng sinh viên và người trẻ trên suốt hành trình phát triển sự
            nghiệp — từ <em>khám phá bản thân, định hướng nghề nghiệp</em>, học
            theo <em>lộ trình cá nhân hóa cùng Mentor xác thực</em> cho đến xây
            dựng <em>Portfolio thông minh</em> và kết nối việc làm thực tế trong
            một vòng lặp duy nhất.
          </p>

          <div className="what-is-sv-highlights" role="list">
            <span className="what-is-sv-pill" role="listitem">
              <CheckCircle2 size={15} /> Lộ trình học rõ ràng từng bước
            </span>
            <span className="what-is-sv-pill" role="listitem">
              <CheckCircle2 size={15} /> Chuyên gia AI &amp; trợ lý Meowl hỗ trợ 24/7
            </span>
            <span className="what-is-sv-pill" role="listitem">
              <CheckCircle2 size={15} /> Xác thực kỹ năng thực chất
            </span>
          </div>

          <div className="what-is-sv-actions">
            <Link
              to={isAuthenticated ? "/journey" : "/register"}
              className="what-is-sv-btn what-is-sv-btn--primary"
            >
              <Rocket size={18} />
              <span>
                {isAuthenticated
                  ? "Khám phá lộ trình của bạn"
                  : "Bắt đầu lộ trình miễn phí"}
              </span>
            </Link>
          </div>
        </motion.div>

        {/* Stats Strip */}
        <div className="what-is-sv-stats-grid">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              className="what-is-sv-stat-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06, duration: 0.4 }}
            >
              <span className="what-is-sv-stat-value">{stat.value}</span>
              <span className="what-is-sv-stat-label">{stat.label}</span>
              <span className="what-is-sv-stat-sub">{stat.sub}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhatIsSkillverseSection;
