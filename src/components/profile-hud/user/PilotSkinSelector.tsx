import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  DoorClosed,
  DoorOpen,
  Hand,
  LockOpen,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import "./FuturisticProfileVault.css";
import "../../../styles/UserProgressionHud.css";

interface Skin {
  id: string;
  nameVi: string;
  image: string;
  isPremium?: boolean;
}

interface PilotSkinSelectorProps {
  currentSkin?: string;
  skins?: Skin[];
  onSelectSkin?: (skinId: string) => void;
}

const PilotSkinSelector: React.FC<PilotSkinSelectorProps> = ({
  currentSkin = "default",
  skins = [],
  onSelectSkin,
}) => {
  const navigate = useNavigate();
  const [doorOpen, setDoorOpen] = useState(false);
  const [laserKey, setLaserKey] = useState(0);
  const [previewSkinId, setPreviewSkinId] = useState<string>(currentSkin);

  // Drag-to-scroll carousel state
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    setPreviewSkinId(currentSkin);
  }, [currentSkin]);

  // Auto-open futuristic vault doors smoothly right after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDoorOpen(true);
      setLaserKey((k) => k + 1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, []);

  const previewSkin = useMemo(() => {
    return (
      skins.find((s) => s.id === previewSkinId) ||
      skins.find((s) => s.id === currentSkin) ||
      skins[0] ||
      null
    );
  }, [skins, previewSkinId, currentSkin]);

  const handleToggleDoor = () => {
    setDoorOpen((prev) => {
      const next = !prev;
      if (next) {
        setLaserKey((k) => k + 1);
      }
      return next;
    });
  };

  const scrollTrackBy = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragStateRef.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragStateRef.current.startX;
    if (Math.abs(walk) > 6) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - walk * 1.25;
  };

  const handlePointerUpOrLeave = () => {
    dragStateRef.current.isDown = false;
  };

  const handlePodClick = (skinId: string) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setPreviewSkinId(skinId);
  };

  const isPreviewEquipped = previewSkin ? previewSkin.id === currentSkin : false;

  return (
    <section className="sv-vault-shell" aria-label="Khoang trang phục Meowl">
      <div className="sv-vault-frame">
        {/* Top Armory Control Header */}
        <div className="sv-vault-topbar">
          <div className="sv-vault-topbar__left">
            <span className="sv-vault-eyebrow">
              <Sparkles size={13} />
              <span>KHOANG TRƯNG BÀY MEOWL</span>
            </span>
            <h2 className="sv-vault-title">Khoang Trang Phục Tương Lai</h2>
          </div>

          <div className="sv-vault-topbar__right">
            <span className="sv-vault-status-pill">
              <span
                className={`sv-vault-status-dot ${
                  doorOpen ? "" : "sv-vault-status-dot--locked"
                }`}
              />
              <span>
                {doorOpen ? `ĐÃ MỞ • ${skins.length} TRANG PHỤC` : "ĐANG NIÊM PHONG"}
              </span>
            </span>

            <button
              type="button"
              className="sv-q-btn sv-q-btn--go"
              onClick={handleToggleDoor}
            >
              {doorOpen ? <DoorClosed size={14} /> : <DoorOpen size={14} />}
              <span>{doorOpen ? "Đóng cửa khoang" : "Mở cửa tương lai"}</span>
            </button>
          </div>
        </div>

        {/* Vault Chamber: Dual Doors + Interior */}
        <div className="sv-vault-chamber">
          {/* Futuristic Dual Sliding Blast Doors */}
          <div
            className={`sv-vault-doors ${doorOpen ? "sv-vault-doors--open" : ""}`}
            aria-hidden={doorOpen}
          >
            <div className="sv-vault-door sv-vault-door--left" />
            <div className="sv-vault-door sv-vault-door--right" />

            <div className="sv-vault-lock-core">
              <button
                type="button"
                className="sv-vault-unlock-btn"
                onClick={() => {
                  setDoorOpen(true);
                  setLaserKey((k) => k + 1);
                }}
              >
                <LockOpen size={26} color="#22d3ee" />
                <span>MỞ KHOANG</span>
              </button>
              <span className="sv-vault-lock-caption">
                NHẤN ĐỂ MỞ CÁNH CỬA TRANG PHỤC MEOWL
              </span>
            </div>
          </div>

          {/* Laser Scan Beam */}
          {laserKey > 0 && (
            <div
              key={laserKey}
              className="sv-vault-laser sv-vault-laser--active"
              aria-hidden="true"
            />
          )}

          {/* Interior Showcase */}
          <div className="sv-vault-interior">
            {skins.length === 0 || !previewSkin ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#94a3b8" }}>
                <p style={{ marginBottom: "1rem" }}>
                  Khoang hiện chưa có trang phục Meowl nào. Ghé Meowl Shop để mở khóa thêm!
                </p>
                <button
                  type="button"
                  className="sv-q-btn sv-q-btn--claim"
                  onClick={() => navigate("/meowl-shop")}
                >
                  <ShoppingBag size={14} />
                  <span>Đến Meowl Shop</span>
                </button>
              </div>
            ) : (
              <>
                {/* Central Hologram Pedestal */}
                <div className="sv-vault-stage">
                  <div className="sv-vault-pedestal-box">
                    <div className="sv-vault-beam" aria-hidden="true" />
                    <div className="sv-vault-ring" aria-hidden="true" />
                    <img
                      src={previewSkin.image}
                      alt={previewSkin.nameVi}
                      className="sv-vault-preview-img"
                    />
                  </div>

                  <div className="sv-vault-inspector">
                    <div className="sv-vault-inspector__tags">
                      <span
                        className={`sv-vault-chip ${
                          previewSkin.isPremium
                            ? "sv-vault-chip--premium"
                            : "sv-vault-chip--std"
                        }`}
                      >
                        {previewSkin.isPremium ? "PHIÊN BẢN PREMIUM" : "PHIÊN BẢN TIÊU CHUẨN"}
                      </span>
                      {isPreviewEquipped && (
                        <span className="sv-vault-chip sv-vault-chip--equipped">
                          ĐANG TRANG BỊ
                        </span>
                      )}
                    </div>

                    <h3 className="sv-vault-inspector__name">{previewSkin.nameVi}</h3>
                    <p className="sv-vault-inspector__meta">
                      Mã trang phục: <code style={{ color: "#38bdf8" }}>{previewSkin.id}</code>.
                      Trang phục sẽ đồng bộ trực tiếp lên trợ lý Meowl và khoang đồng hành trên toàn bộ nền tảng SkillVerse.
                    </p>

                    <div className="sv-vault-inspector__actions">
                      {isPreviewEquipped ? (
                        <span className="sv-q-btn sv-q-btn--claimed">
                          <Check size={14} />
                          <span>Đang sử dụng trang phục này</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="sv-q-btn sv-q-btn--claim"
                          onClick={() => onSelectSkin?.(previewSkin.id)}
                        >
                          <Sparkles size={14} />
                          <span>Trang bị ngay</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="sv-q-btn sv-q-btn--go"
                        onClick={() => navigate("/meowl-shop")}
                      >
                        <ShoppingBag size={14} />
                        <span>Mở khóa thêm ở Shop</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Draggable Horizontal Skin Track */}
                <div>
                  <div className="sv-vault-carousel-head">
                    <span className="sv-vault-carousel-hint">
                      <Hand size={13} color="#22d3ee" />
                      <span>Kéo ngang hoặc bấm mũi tên để lựa chọn trang phục ({skins.length})</span>
                    </span>
                    <div className="sv-vault-nav-btns">
                      <button
                        type="button"
                        className="sv-vault-nav-btn"
                        aria-label="Kéo sang trái"
                        onClick={() => scrollTrackBy(-260)}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        className="sv-vault-nav-btn"
                        aria-label="Kéo sang phải"
                        onClick={() => scrollTrackBy(260)}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  <div
                    ref={trackRef}
                    className="sv-vault-track"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUpOrLeave}
                    onPointerLeave={handlePointerUpOrLeave}
                  >
                    {skins.map((skin) => {
                      const isEquipped = skin.id === currentSkin;
                      const isSelected = skin.id === previewSkin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          aria-pressed={isSelected}
                          className={`sv-vault-pod ${
                            isSelected ? "sv-vault-pod--selected" : ""
                          } ${isEquipped ? "sv-vault-pod--equipped" : ""}`}
                          onClick={() => handlePodClick(skin.id)}
                        >
                          {isEquipped && (
                            <span className="sv-vault-pod__badge">ĐANG DÙNG</span>
                          )}
                          <div className="sv-vault-pod__img-wrap">
                            <img src={skin.image} alt={skin.nameVi} draggable={false} />
                          </div>
                          <span className="sv-vault-pod__name">{skin.nameVi}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PilotSkinSelector;
