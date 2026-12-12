import React from "react";
import {
  Image as ImageIcon,
  Layers,
  Newspaper,
  Rocket,
  Search,
  ShieldCheck,
} from "lucide-react";
import "./MentorBrandOnboardingModal.css";

interface MentorBrandOnboardingModalProps {
  isOpen: boolean;
  mentorName?: string;
  onStartSetup: () => void;
  onRemindLater: () => void;
}

const MentorBrandOnboardingModal: React.FC<MentorBrandOnboardingModalProps> = ({
  isOpen,
  mentorName,
  onStartSetup,
  onRemindLater,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="mbo-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mbo-heading"
    >
      <div className="mbo-modal">
        <span className="mbo-badge">
          <ShieldCheck size={14} />
          <span>Xác thực CCCD đã được duyệt</span>
        </span>

        <h2 id="mbo-heading" className="mbo-title">
          Chào mừng {mentorName || "Mentor"} — Thiết lập trang thương hiệu cá nhân của bạn
        </h2>

        <p className="mbo-desc">
          Hồ sơ định danh CCCD của bạn đã được kích hoạt thành công. Hãy xây dựng ngay{" "}
          <strong>Trang thương hiệu cá nhân Mentor (Landing Page)</strong> chuẩn SEO để học viên tin tưởng và đặt lịch đồng hành cùng bạn — hoàn toàn tách biệt với mẫu CV xin việc thông thường.
        </p>

        <div className="mbo-features">
          <div className="mbo-feature-chip">
            <ImageIcon size={18} />
            <div>
              <strong>Ảnh xóa nền &amp; ảnh bìa</strong>
              <span>Nổi bật với ảnh mặc vest tách nền trên sân khấu Neon Tech</span>
            </div>
          </div>
          <div className="mbo-feature-chip">
            <Layers size={18} />
            <div>
              <strong>Kéo thả bố cục tự do</strong>
              <span>Sắp xếp vị trí ảnh, clip, câu chuyện, dự án &amp; chứng chỉ</span>
            </div>
          </div>
          <div className="mbo-feature-chip">
            <Newspaper size={18} />
            <div>
              <strong>Báo chí &amp; thành tích</strong>
              <span>Gắn bài báo về bản thân, giải thưởng &amp; triết lý dẫn dắt</span>
            </div>
          </div>
          <div className="mbo-feature-chip">
            <Search size={18} />
            <div>
              <strong>Chuẩn SEO chuyên nghiệp</strong>
              <span>Đường dẫn riêng /mentors/ten-cua-ban &amp; xem trước Google</span>
            </div>
          </div>
        </div>

        <div className="mbo-actions">
          <button
            type="button"
            className="mbo-btn-later"
            onClick={onRemindLater}
          >
            Để sau
          </button>
          <button
            type="button"
            className="mbo-btn-primary"
            onClick={onStartSetup}
          >
            <Rocket size={17} />
            <span>Thiết lập trang thương hiệu ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MentorBrandOnboardingModal;
