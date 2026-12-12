import React from "react";
import { RotateCcw, Users } from "lucide-react";
import MeowlKuruLoader from "../kuru-loader/MeowlKuruLoader";
import "./mentorship-modern.css";

interface UplinkGridProps {
  loading: boolean;
  isEmpty: boolean;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  children: React.ReactNode;
}

const UplinkGrid: React.FC<UplinkGridProps> = ({
  loading,
  isEmpty,
  onResetFilters,
  hasActiveFilters = false,
  children,
}) => {
  if (loading) {
    return (
      <div className="ms-state-box" role="status" aria-live="polite">
        <MeowlKuruLoader size="medium" text="" />
        <p>Đang tải danh sách chuyên gia cố vấn...</p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="ms-state-box">
        <div className="ms-state-icon">
          <Users size={28} />
        </div>
        <h3>Chưa tìm thấy mentor phù hợp</h3>
        <p>
          Thử đổi từ khóa tìm kiếm, mở rộng lĩnh vực chuyên môn hoặc tắt bớt bộ
          lọc để xem thêm các mentor sẵn sàng đồng hành.
        </p>
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            className="ms-btn-secondary ms-state-reset-btn"
            onClick={onResetFilters}
          >
            <RotateCcw size={14} />
            <span>Xem tất cả Mentor</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="ms-grid" aria-label="Danh sách Mentor">
      {children}
    </section>
  );
};

export default UplinkGrid;
