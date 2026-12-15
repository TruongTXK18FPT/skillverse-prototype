import React, { useState } from "react";
import "./pilot-styles.css";

interface PilotIdentityFormProps {
  data: {
    fullName: string;
    phone: string;
    address: string;
    bio: string;
  };
  onChange: (field: string, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const PHONE_REGEX = /^[0-9+\-\s()]{8,16}$/;

const PilotIdentityForm: React.FC<PilotIdentityFormProps> = ({
  data,
  onChange,
  onSave,
  onCancel,
  loading,
}) => {
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = data.fullName.trim();
    if (!trimmedName) {
      setValidationError("Họ và tên không được để trống.");
      return;
    }
    if (trimmedName.length > 100) {
      setValidationError("Họ và tên không vượt quá 100 ký tự.");
      return;
    }
    const trimmedPhone = data.phone.trim();
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
      setValidationError("Số điện thoại không hợp lệ (8–16 chữ số).");
      return;
    }
    if (data.bio.length > 500) {
      setValidationError("Giới thiệu bản thân không vượt quá 500 ký tự.");
      return;
    }
    setValidationError("");
    onSave();
  };

  return (
    <form className="pilot-section" onSubmit={handleSubmit} noValidate>
      <h2 className="pilot-section-title">Chỉnh sửa thông tin cá nhân</h2>

      {validationError && (
        <div
          role="alert"
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.5)",
            borderRadius: "4px",
            color: "#fca5a5",
            fontSize: "0.86rem",
          }}
        >
          {validationError}
        </div>
      )}

      <div className="pilot-form-grid">
        <div className="pilot-input-group">
          <label className="pilot-label" htmlFor="pilot-fullname">
            Họ và tên *
          </label>
          <input
            id="pilot-fullname"
            name="fullName"
            type="text"
            autoComplete="name"
            maxLength={100}
            className="pilot-input"
            value={data.fullName}
            onChange={(e) => onChange("fullName", e.target.value)}
            placeholder="Nhập họ và tên của bạn"
            required
          />
        </div>

        <div className="pilot-input-group">
          <label className="pilot-label" htmlFor="pilot-phone">
            Số điện thoại
          </label>
          <input
            id="pilot-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            className="pilot-input"
            value={data.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            placeholder="VD: 0912 345 678"
          />
        </div>

        <div className="pilot-input-group" style={{ gridColumn: "1 / -1" }}>
          <label className="pilot-label" htmlFor="pilot-address">
            Địa chỉ
          </label>
          <input
            id="pilot-address"
            name="address"
            type="text"
            autoComplete="street-address"
            maxLength={250}
            className="pilot-input"
            value={data.address}
            onChange={(e) => onChange("address", e.target.value)}
            placeholder="Nhập thành phố hoặc địa chỉ hiện tại"
          />
        </div>

        <div className="pilot-input-group" style={{ gridColumn: "1 / -1" }}>
          <label className="pilot-label" htmlFor="pilot-bio">
            Giới thiệu bản thân ({data.bio.length}/500)
          </label>
          <textarea
            id="pilot-bio"
            name="bio"
            maxLength={500}
            className="pilot-textarea"
            value={data.bio}
            onChange={(e) => onChange("bio", e.target.value)}
            placeholder="Chia sẻ mục tiêu học tập hoặc kỹ năng bạn đang theo đuổi..."
          />
        </div>
      </div>

      <div
        style={{
          marginTop: "1.5rem",
          display: "flex",
          gap: "0.75rem",
          justifyContent: "flex-end",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="pilot-btn pilot-btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Hủy
        </button>
        <button type="submit" className="pilot-btn" disabled={loading}>
          {loading ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
};

export default PilotIdentityForm;
