import React, { useCallback, useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom";
import {
  CheckCircle2,
  Coins,
  Copy,
  Edit3,
  Flame,
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Sparkles,
  Target,
  Trash2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import gamificationService, {
  AdminMissionDefinition,
  AdminMissionFormPayload,
  AdminMissionMeta,
  AdminMissionOverview,
  MissionPeriodType,
} from "../../services/gamificationService";
import { showAppError, showAppSuccess } from "../../context/ToastContext";
import "./MissionManagementTabCosmic.css";
import "../../styles/UserProgressionHud.css";

const QUICK_ROUTES = [
  { label: "Khóa học", url: "/courses" },
  { label: "Mentor", url: "/mentorship" },
  { label: "Viết Blog", url: "/community/create" },
  { label: "Cộng đồng", url: "/community" },
  { label: "Đánh giá Web", url: "/reviews" },
  { label: "Lịch hẹn Mentor", url: "/my-bookings" },
  { label: "Bảng điều khiển", url: "/dashboard" },
];

const DEFAULT_FORM: AdminMissionFormPayload = {
  missionKey: "",
  title: "",
  description: "",
  periodType: "DAILY",
  actionType: "LESSON_COMPLETED",
  targetCount: 1,
  xpReward: 40,
  coinReward: 10,
  actionUrl: "/courses",
  displayOrder: 100,
  isActive: true,
};

const PERIOD_LABELS: Record<MissionPeriodType, string> = {
  DAILY: "Hàng ngày",
  MONTHLY: "Hàng tháng",
  ONE_TIME: "Cột mốc",
};

const MissionManagementTabCosmic: React.FC = () => {
  const [overview, setOverview] = useState<AdminMissionOverview | null>(null);
  const [meta, setMeta] = useState<AdminMissionMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<string>("ALL");
  const [actionFilter, setActionFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMission, setEditingMission] = useState<AdminMissionDefinition | null>(null);
  const [form, setForm] = useState<AdminMissionFormPayload>(DEFAULT_FORM);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminMissionDefinition | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, metaRes] = await Promise.all([
        gamificationService.adminGetMissions(),
        meta ? Promise.resolve(meta) : gamificationService.adminGetMissionMeta(),
      ]);
      setOverview(overviewRes);
      if (metaRes) setMeta(metaRes);
    } catch (err: any) {
      showAppError(
        "Lỗi tải danh sách nhiệm vụ",
        err?.response?.data?.message || err?.message || "Không thể kết nối máy chủ.",
      );
    } finally {
      setLoading(false);
    }
  }, [meta]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const actionLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    meta?.actionTypes.forEach((a) => {
      map[a.code] = a.label;
    });
    return map;
  }, [meta]);

  const filteredMissions = useMemo(() => {
    const list = overview?.missions ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((m) => {
      if (periodFilter !== "ALL" && m.periodType !== periodFilter) return false;
      if (actionFilter !== "ALL" && m.actionType !== actionFilter) return false;
      if (statusFilter === "ACTIVE" && !m.isActive) return false;
      if (statusFilter === "INACTIVE" && m.isActive) return false;
      if (
        q &&
        !m.missionKey.toLowerCase().includes(q) &&
        !m.title.toLowerCase().includes(q) &&
        !m.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [overview, search, periodFilter, actionFilter, statusFilter]);

  const generateSmartKey = (period: MissionPeriodType, action: string, target: number) => {
    const prefix = period === "ONE_TIME" ? "MILESTONE" : period;
    const suffix = target > 1 ? `_${target}` : "";
    return `${prefix}_${action}${suffix}`
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, "_")
      .slice(0, 75);
  };

  const openCreateModal = () => {
    setEditingMission(null);
    const defaultAction = meta?.actionTypes[0];
    setForm({
      missionKey: generateSmartKey("DAILY", defaultAction?.code || "LESSON_COMPLETED", 1),
      title: "",
      description: "",
      periodType: "DAILY",
      actionType: defaultAction?.code || "LESSON_COMPLETED",
      targetCount: 1,
      xpReward: defaultAction?.suggestedXp ?? 40,
      coinReward: defaultAction?.suggestedCoins ?? 10,
      actionUrl: defaultAction?.suggestedActionUrl ?? "/courses",
      displayOrder: (overview?.totalMissions ?? 0) * 10 + 10,
      isActive: true,
    });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (mission: AdminMissionDefinition) => {
    setEditingMission(mission);
    setForm({
      missionKey: mission.missionKey,
      title: mission.title,
      description: mission.description,
      periodType: mission.periodType,
      actionType: mission.actionType,
      targetCount: mission.targetCount,
      xpReward: mission.xpReward,
      coinReward: mission.coinReward,
      actionUrl: mission.actionUrl || "",
      displayOrder: mission.displayOrder,
      isActive: mission.isActive,
    });
    setFormError("");
    setModalOpen(true);
  };

  const openDuplicateModal = (mission: AdminMissionDefinition) => {
    setEditingMission(null);
    setForm({
      missionKey: `${mission.missionKey}_COPY`.slice(0, 80),
      title: `${mission.title} (Bản sao)`,
      description: mission.description,
      periodType: mission.periodType,
      actionType: mission.actionType,
      targetCount: mission.targetCount,
      xpReward: mission.xpReward,
      coinReward: mission.coinReward,
      actionUrl: mission.actionUrl || "",
      displayOrder: mission.displayOrder + 5,
      isActive: true,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleApplyActionPreset = (actionCode: string) => {
    const found = meta?.actionTypes.find((a) => a.code === actionCode);
    setForm((prev) => ({
      ...prev,
      actionType: actionCode,
      actionUrl: found?.suggestedActionUrl ?? prev.actionUrl,
      xpReward: found?.suggestedXp ?? prev.xpReward,
      coinReward: found?.suggestedCoins ?? prev.coinReward,
      missionKey: editingMission
        ? prev.missionKey
        : generateSmartKey(prev.periodType, actionCode, prev.targetCount),
    }));
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = form.missionKey
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, "_");
    if (!cleanedKey) {
      setFormError("Vui lòng nhập mã nhiệm vụ (chỉ gồm chữ IN HOA, số, dấu _).");
      return;
    }
    if (!form.title.trim()) {
      setFormError("Vui lòng nhập tên nhiệm vụ.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Vui lòng nhập mô tả nhiệm vụ.");
      return;
    }
    if (form.targetCount < 1) {
      setFormError("Mục tiêu số lượng tối thiểu phải là 1.");
      return;
    }

    const payload: AdminMissionFormPayload = {
      ...form,
      missionKey: cleanedKey,
      title: form.title.trim(),
      description: form.description.trim(),
      actionUrl: form.actionUrl.trim(),
    };

    setSaving(true);
    setFormError("");
    try {
      if (editingMission) {
        await gamificationService.adminUpdateMission(
          editingMission.missionDefId,
          payload,
        );
        showAppSuccess("Cập nhật thành công", `Đã cập nhật nhiệm vụ ${payload.title}.`);
      } else {
        await gamificationService.adminCreateMission(payload);
        showAppSuccess("Tạo nhiệm vụ thành công", `Đã thêm nhiệm vụ ${payload.title}.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể lưu nhiệm vụ. Vui lòng kiểm tra lại dữ liệu.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (mission: AdminMissionDefinition) => {
    try {
      await gamificationService.adminToggleMission(
        mission.missionDefId,
        !mission.isActive,
      );
      showAppSuccess(
        !mission.isActive ? "Đã bật nhiệm vụ" : "Đã tạm ẩn nhiệm vụ",
        mission.title,
      );
      await loadData();
    } catch (err: any) {
      showAppError("Lỗi cập nhật trạng thái", err?.response?.data?.message || err?.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.missionDefId);
    try {
      await gamificationService.adminDeleteMission(confirmDelete.missionDefId);
      showAppSuccess("Đã xóa nhiệm vụ", confirmDelete.title);
      setConfirmDelete(null);
      await loadData();
    } catch (err: any) {
      showAppError("Không thể xóa nhiệm vụ", err?.response?.data?.message || err?.message);
    } finally {
      setDeletingId(null);
    }
  };

  const selectedActionMeta = meta?.actionTypes.find((a) => a.code === form.actionType);

  return (
    <div className="adm-ms-root">
      {/* Header */}
      <div className="adm-ms-header">
        <div className="adm-ms-header__title-group">
          <span className="adm-ms-header__eyebrow">GAMIFICATION COMMAND MODULE</span>
          <h1 className="adm-ms-header__title">
            <ScrollText size={24} color="#22d3ee" />
            <span>Quản Lý Nhiệm Vụ & Thăng Cấp</span>
          </h1>
          <p className="adm-ms-header__sub">
            Thiết lập nhiệm vụ hàng ngày, hàng tháng, cột mốc hệ thống và cân chỉnh phần thưởng XP / SkillCoin.
          </p>
        </div>

        <div className="adm-ms-header__actions">
          <button
            type="button"
            className="adm-ms-btn adm-ms-btn--ghost"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={15} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            className="adm-ms-btn adm-ms-btn--primary"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            <span>Tạo nhiệm vụ mới</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="adm-ms-kpi-grid">
        <div className="adm-ms-kpi-card">
          <div className="adm-ms-kpi-card__top">
            <span>Tổng nhiệm vụ</span>
            <Target size={15} color="#22d3ee" />
          </div>
          <div className="adm-ms-kpi-card__value">{overview?.totalMissions ?? 0}</div>
          <span className="adm-ms-kpi-card__hint">
            Đang hoạt động: {overview?.activeMissions ?? 0}
          </span>
        </div>

        <div className="adm-ms-kpi-card">
          <div className="adm-ms-kpi-card__top">
            <span>Hàng ngày</span>
            <Flame size={15} color="#38bdf8" />
          </div>
          <div className="adm-ms-kpi-card__value">{overview?.dailyCount ?? 0}</div>
          <span className="adm-ms-kpi-card__hint">Reset 00:00 mỗi ngày</span>
        </div>

        <div className="adm-ms-kpi-card">
          <div className="adm-ms-kpi-card__top">
            <span>Hàng tháng</span>
            <Sparkles size={15} color="#fbbf24" />
          </div>
          <div className="adm-ms-kpi-card__value">{overview?.monthlyCount ?? 0}</div>
          <span className="adm-ms-kpi-card__hint">Reset ngày 01 hàng tháng</span>
        </div>

        <div className="adm-ms-kpi-card">
          <div className="adm-ms-kpi-card__top">
            <span>Cột mốc</span>
            <CheckCircle2 size={15} color="#34d399" />
          </div>
          <div className="adm-ms-kpi-card__value">{overview?.milestoneCount ?? 0}</div>
          <span className="adm-ms-kpi-card__hint">Hoàn thành 1 lần duy nhất</span>
        </div>

        <div className="adm-ms-kpi-card">
          <div className="adm-ms-kpi-card__top">
            <span>Lượt hoàn thành / nhận</span>
            <Zap size={15} color="#fbbf24" />
          </div>
          <div className="adm-ms-kpi-card__value">
            {overview?.totalCompletedRecords ?? 0}
          </div>
          <span className="adm-ms-kpi-card__hint">
            Đã bấm nhận thưởng: {overview?.totalClaimedRecords ?? 0}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="adm-ms-toolbar">
        <div className="adm-ms-search">
          <Search size={15} className="adm-ms-search__icon" />
          <input
            type="text"
            className="adm-ms-input"
            placeholder="Tìm theo mã nhiệm vụ, tiêu đề hoặc mô tả..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="adm-ms-select"
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          aria-label="Lọc theo chu kỳ"
        >
          <option value="ALL">Tất cả chu kỳ</option>
          <option value="DAILY">Hàng ngày (DAILY)</option>
          <option value="MONTHLY">Hàng tháng (MONTHLY)</option>
          <option value="ONE_TIME">Cột mốc (ONE_TIME)</option>
        </select>

        <select
          className="adm-ms-select"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          aria-label="Lọc theo hành động"
        >
          <option value="ALL">Tất cả luồng hành động</option>
          {meta?.actionTypes.map((act) => (
            <option key={act.code} value={act.code}>
              {act.label}
            </option>
          ))}
        </select>

        <select
          className="adm-ms-select"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
          }
          aria-label="Lọc theo trạng thái"
        >
          <option value="ALL">Mọi trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="INACTIVE">Đang tạm ẩn</option>
        </select>
      </div>

      {/* Missions Table */}
      <div className="adm-ms-table-wrap">
        <table className="adm-ms-table">
          <thead>
            <tr>
              <th style={{ width: 62 }}>Thứ tự</th>
              <th>Nhiệm vụ</th>
              <th>Chu kỳ</th>
              <th>Luồng kích hoạt</th>
              <th style={{ width: 88 }}>Mục tiêu</th>
              <th>Phần thưởng</th>
              <th>Tiến độ HV</th>
              <th>Trạng thái</th>
              <th style={{ width: 126 }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                  Đang tải danh sách nhiệm vụ...
                </td>
              </tr>
            ) : filteredMissions.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                  Không tìm thấy nhiệm vụ nào khớp bộ lọc.
                </td>
              </tr>
            ) : (
              filteredMissions.map((mission) => (
                <tr
                  key={mission.missionDefId}
                  className={mission.isActive ? "" : "adm-ms-row--inactive"}
                >
                  <td style={{ fontFamily: "monospace", color: "#94a3b8", fontWeight: 700 }}>
                    #{mission.displayOrder}
                  </td>
                  <td>
                    <span className="adm-ms-key">{mission.missionKey}</span>
                    <div className="adm-ms-title">{mission.title}</div>
                    <p className="adm-ms-desc">{mission.description}</p>
                    {mission.actionUrl && (
                      <span className="adm-ms-url">Route: {mission.actionUrl}</span>
                    )}
                  </td>
                  <td>
                    <span className={`adm-ms-period adm-ms-period--${mission.periodType}`}>
                      {PERIOD_LABELS[mission.periodType]}
                    </span>
                  </td>
                  <td>
                    <span className="adm-ms-action-label">
                      {actionLabelMap[mission.actionType] || mission.actionType}
                    </span>
                    <span className="adm-ms-action-code">{mission.actionType}</span>
                  </td>
                  <td style={{ fontFamily: "monospace", fontWeight: 800, color: "#f8fafc" }}>
                    {mission.targetCount} lần
                  </td>
                  <td>
                    <div className="adm-ms-reward-stack">
                      <span className="sv-q-reward-chip sv-q-reward-chip--xp">
                        <Zap size={11} />+{mission.xpReward} XP
                      </span>
                      <span className="sv-q-reward-chip sv-q-reward-chip--coin">
                        <Coins size={11} />+{mission.coinReward} Xu
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: "0.78rem", color: "#cbd5e1", fontFamily: "monospace" }}>
                      <div>Xong: {mission.completedCount}</div>
                      <div style={{ color: "#34d399" }}>Nhận: {mission.claimedCount}</div>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`adm-ms-toggle ${
                        mission.isActive ? "adm-ms-toggle--on" : "adm-ms-toggle--off"
                      }`}
                      onClick={() => handleToggleStatus(mission)}
                    >
                      {mission.isActive ? "ĐANG BẬT" : "TẠM ẨN"}
                    </button>
                  </td>
                  <td>
                    <div className="adm-ms-row-actions">
                      <button
                        type="button"
                        className="adm-ms-icon-btn"
                        title="Chỉnh sửa nhiệm vụ"
                        onClick={() => openEditModal(mission)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-ms-icon-btn"
                        title="Nhân bản nhiệm vụ"
                        onClick={() => openDuplicateModal(mission)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-ms-icon-btn adm-ms-icon-btn--danger"
                        title="Xóa nhiệm vụ"
                        onClick={() => setConfirmDelete(mission)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen &&
        ReactDOM.createPortal(
          <div
            className="adm-ms-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={editingMission ? "Chỉnh sửa nhiệm vụ" : "Tạo nhiệm vụ mới"}
          >
            <form className="adm-ms-modal" onSubmit={handleSubmitForm}>
              <div className="adm-ms-modal__header">
                <h2 className="adm-ms-modal__title">
                  <ScrollText size={18} color="#22d3ee" />
                  <span>
                    {editingMission
                      ? `Chỉnh sửa nhiệm vụ: ${editingMission.missionKey}`
                      : "Tạo nhiệm vụ hệ thống mới"}
                  </span>
                </h2>
                <button
                  type="button"
                  className="adm-ms-icon-btn"
                  onClick={() => setModalOpen(false)}
                  aria-label="Đóng"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="adm-ms-modal__body">
                {formError && (
                  <div
                    role="alert"
                    style={{
                      padding: "0.7rem 0.9rem",
                      background: "rgba(239, 68, 68, 0.14)",
                      border: "1px solid rgba(239, 68, 68, 0.5)",
                      borderRadius: 4,
                      color: "#fca5a5",
                      fontSize: "0.84rem",
                    }}
                  >
                    {formError}
                  </div>
                )}

                {/* Period Selector */}
                <div className="adm-ms-field">
                  <span className="adm-ms-label">1. Chọn chu kỳ nhiệm vụ *</span>
                  <div className="adm-ms-period-selector">
                    {(meta?.periodTypes ?? [
                      { code: "DAILY" as MissionPeriodType, label: "Hàng ngày", description: "Reset 00:00 mỗi ngày." },
                      { code: "MONTHLY" as MissionPeriodType, label: "Hàng tháng", description: "Reset ngày 01 hàng tháng." },
                      { code: "ONE_TIME" as MissionPeriodType, label: "Cột mốc", description: "Hoàn thành 1 lần duy nhất." },
                    ]).map((p) => (
                      <button
                        key={p.code}
                        type="button"
                        className={`adm-ms-period-card ${
                          form.periodType === p.code ? "adm-ms-period-card--active" : ""
                        }`}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            periodType: p.code,
                            missionKey: editingMission
                              ? prev.missionKey
                              : generateSmartKey(p.code, prev.actionType, prev.targetCount),
                          }))
                        }
                      >
                        <strong>{p.label}</strong>
                        <span>{p.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="adm-ms-form-grid">
                  {/* Action Type */}
                  <div className="adm-ms-field adm-ms-field--full">
                    <label className="adm-ms-label" htmlFor="adm-ms-action">
                      <span>2. Luồng hành động kích hoạt tự động *</span>
                    </label>
                    <select
                      id="adm-ms-action"
                      className="adm-ms-input"
                      value={form.actionType}
                      onChange={(e) => handleApplyActionPreset(e.target.value)}
                    >
                      {meta?.actionTypes.map((act) => (
                        <option key={act.code} value={act.code}>
                          {act.label} ({act.code})
                        </option>
                      ))}
                    </select>
                    {selectedActionMeta && (
                      <span style={{ fontSize: "0.76rem", color: "#94a3b8" }}>
                        {selectedActionMeta.description}
                      </span>
                    )}
                  </div>

                  {/* Mission Key */}
                  <div className="adm-ms-field">
                    <label className="adm-ms-label" htmlFor="adm-ms-key">
                      <span>Mã định danh (Mission Key) *</span>
                      <button
                        type="button"
                        className="adm-ms-chip"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            missionKey: generateSmartKey(
                              prev.periodType,
                              prev.actionType,
                              prev.targetCount,
                            ),
                          }))
                        }
                      >
                        <Wand2 size={11} style={{ marginRight: 3, verticalAlign: "middle" }} />
                        Tự sinh mã
                      </button>
                    </label>
                    <input
                      id="adm-ms-key"
                      type="text"
                      className="adm-ms-input"
                      style={{ fontFamily: "monospace", textTransform: "uppercase" }}
                      value={form.missionKey}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          missionKey: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"),
                        }))
                      }
                      placeholder="VD: DAILY_LESSON_2"
                      maxLength={80}
                      required
                    />
                  </div>

                  {/* Display Order */}
                  <div className="adm-ms-field">
                    <label className="adm-ms-label" htmlFor="adm-ms-order">
                      <span>Thứ tự hiển thị (nhỏ xếp trước)</span>
                    </label>
                    <input
                      id="adm-ms-order"
                      type="number"
                      min={0}
                      className="adm-ms-input"
                      value={form.displayOrder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          displayOrder: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>

                  {/* Title */}
                  <div className="adm-ms-field adm-ms-field--full">
                    <label className="adm-ms-label" htmlFor="adm-ms-title">
                      <span>Tên hiển thị nhiệm vụ *</span>
                      <span>{form.title.length}/150</span>
                    </label>
                    <input
                      id="adm-ms-title"
                      type="text"
                      className="adm-ms-input"
                      maxLength={150}
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="VD: Hoàn thành 2 bài học trong ngày"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="adm-ms-field adm-ms-field--full">
                    <label className="adm-ms-label" htmlFor="adm-ms-desc">
                      <span>Mô tả hướng dẫn cho học viên *</span>
                      <span>{form.description.length}/300</span>
                    </label>
                    <textarea
                      id="adm-ms-desc"
                      className="adm-ms-textarea"
                      maxLength={300}
                      value={form.description}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Mô tả ngắn gọn điều kiện hoàn thành nhiệm vụ..."
                      required
                    />
                  </div>

                  {/* Target Count */}
                  <div className="adm-ms-field">
                    <label className="adm-ms-label" htmlFor="adm-ms-target">
                      <span>Mục tiêu số lượng *</span>
                    </label>
                    <input
                      id="adm-ms-target"
                      type="number"
                      min={1}
                      max={1000}
                      className="adm-ms-input"
                      value={form.targetCount}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          targetCount: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      required
                    />
                    <div className="adm-ms-chips">
                      {[1, 2, 3, 5, 10, 15].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className="adm-ms-chip"
                          onClick={() => setForm((prev) => ({ ...prev, targetCount: n }))}
                        >
                          {n} lần
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rewards */}
                  <div className="adm-ms-field">
                    <span className="adm-ms-label">Phần thưởng (XP & SkillCoin) *</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                      <div>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          className="adm-ms-input"
                          value={form.xpReward}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              xpReward: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          placeholder="XP"
                          aria-label="XP thưởng"
                        />
                        <span style={{ fontSize: "0.7rem", color: "#22d3ee" }}>Điểm XP</span>
                      </div>
                      <div>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          className="adm-ms-input"
                          value={form.coinReward}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              coinReward: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          placeholder="SkillCoin"
                          aria-label="SkillCoin thưởng"
                        />
                        <span style={{ fontSize: "0.7rem", color: "#fbbf24" }}>SkillCoin (Xu)</span>
                      </div>
                    </div>
                  </div>

                  {/* Action URL */}
                  <div className="adm-ms-field adm-ms-field--full">
                    <label className="adm-ms-label" htmlFor="adm-ms-url">
                      <span>Đường dẫn nút "Làm ngay" (tùy chọn)</span>
                    </label>
                    <input
                      id="adm-ms-url"
                      type="text"
                      className="adm-ms-input"
                      style={{ fontFamily: "monospace" }}
                      value={form.actionUrl}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, actionUrl: e.target.value }))
                      }
                      placeholder="/courses"
                    />
                    <div className="adm-ms-chips">
                      {QUICK_ROUTES.map((r) => (
                        <button
                          key={r.url}
                          type="button"
                          className="adm-ms-chip"
                          onClick={() => setForm((prev) => ({ ...prev, actionUrl: r.url }))}
                        >
                          {r.label} ({r.url})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Switch */}
                  <div className="adm-ms-field adm-ms-field--full">
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.86rem", color: "#e2e8f0" }}>
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                        }
                      />
                      <span>Kích hoạt nhiệm vụ này ngay cho học viên</span>
                    </label>
                  </div>
                </div>

                {/* Live Learner Card Preview */}
                <div className="adm-ms-preview-box">
                  <div className="adm-ms-preview-label">
                    Xem trước hiển thị trên Profile & Bảng nhiệm vụ học viên
                  </div>
                  <div className="sv-q-item">
                    <div className="sv-q-item__icon">
                      <Target size={17} />
                    </div>
                    <div className="sv-q-item__body">
                      <div className="sv-q-item__head">
                        <h4 className="sv-q-item__title">
                          {form.title.trim() || "Tên nhiệm vụ mẫu"}
                        </h4>
                        <div className="sv-q-rewards">
                          <span className="sv-q-reward-chip sv-q-reward-chip--xp">
                            <Zap size={11} />+{form.xpReward} XP
                          </span>
                          <span className="sv-q-reward-chip sv-q-reward-chip--coin">
                            <Coins size={11} />+{form.coinReward} Xu
                          </span>
                        </div>
                      </div>
                      <p className="sv-q-item__desc">
                        {form.description.trim() || "Mô tả điều kiện hoàn thành nhiệm vụ sẽ hiển thị tại đây."}
                      </p>
                      <div className="sv-q-item__progress-row">
                        <div className="sv-q-item__bar-wrap">
                          <div className="sv-q-xp-bar sv-q-xp-bar--compact">
                            <div className="sv-q-xp-bar__fill" style={{ width: "35%" }} />
                          </div>
                        </div>
                        <span className="sv-q-item__ratio">0/{form.targetCount}</span>
                      </div>
                    </div>
                    <span className="sv-q-btn sv-q-btn--go">Làm ngay</span>
                  </div>
                </div>
              </div>

              <div className="adm-ms-modal__footer">
                <button
                  type="button"
                  className="adm-ms-btn adm-ms-btn--ghost"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="adm-ms-btn adm-ms-btn--primary"
                  disabled={saving}
                >
                  {saving
                    ? "Đang lưu..."
                    : editingMission
                      ? "Lưu cập nhật"
                      : "Tạo nhiệm vụ"}
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}

      {/* Delete Confirm Modal */}
      {confirmDelete &&
        ReactDOM.createPortal(
          <div className="adm-ms-modal-backdrop" role="dialog" aria-modal="true">
            <div className="adm-ms-modal" style={{ width: "min(440px, 100%)" }}>
              <div className="adm-ms-modal__header">
                <h2 className="adm-ms-modal__title" style={{ color: "#fca5a5" }}>
                  <Trash2 size={18} />
                  <span>Xác nhận xóa nhiệm vụ</span>
                </h2>
              </div>
              <div className="adm-ms-modal__body">
                <p style={{ margin: 0, fontSize: "0.9rem", color: "#cbd5e1", lineHeight: 1.5 }}>
                  Bạn có chắc muốn xóa nhiệm vụ <strong>{confirmDelete.title}</strong> (
                  <code>{confirmDelete.missionKey}</code>)? Toàn bộ bản ghi tiến độ học viên gắn với nhiệm vụ này cũng sẽ bị xóa.
                </p>
              </div>
              <div className="adm-ms-modal__footer">
                <button
                  type="button"
                  className="adm-ms-btn adm-ms-btn--ghost"
                  onClick={() => setConfirmDelete(null)}
                  disabled={deletingId !== null}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="adm-ms-btn adm-ms-btn--danger"
                  onClick={handleConfirmDelete}
                  disabled={deletingId !== null}
                >
                  {deletingId !== null ? "Đang xóa..." : "Xóa vĩnh viễn"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default MissionManagementTabCosmic;
