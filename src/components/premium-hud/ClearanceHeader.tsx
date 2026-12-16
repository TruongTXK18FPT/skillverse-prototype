import React from "react";
import { Sparkles } from "lucide-react";
import "./rank-styles.css";

interface ClearanceHeaderProps {
  badge?: string;
  title?: string;
  subtitle?: string;
}

const ClearanceHeader: React.FC<ClearanceHeaderProps> = ({
  badge = "SkillVerse Premium",
  title = "Chọn gói phù hợp cho hành trình của bạn",
  subtitle = "Mở khóa cố vấn nghề nghiệp AI, lộ trình học cá nhân hóa, Portfolio tự động và đặc quyền kết nối việc làm.",
}) => {
  return (
    <div className="clearance-header">
      <div className="clearance-header-content">
        <div className="clearance-pill">
          <Sparkles size={14} aria-hidden="true" />
          <span>{badge}</span>
        </div>
        <h1 className="clearance-title">{title}</h1>
        <p className="clearance-subtitle">{subtitle}</p>
      </div>
    </div>
  );
};

export default ClearanceHeader;
