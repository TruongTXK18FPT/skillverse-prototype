import React, { useEffect, useRef, useState } from "react";
import { Radio, ExternalLink, Tv } from "lucide-react";
import mediaLogo from "../../assets/award/media.png";
import tiktokIcon from "../../assets/social/tiktok.png";
import facebookIcon from "../../assets/social/facebook.png";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./SocialTvBroadcastSection.css";

const SocialTvBroadcastSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isPoweredOn, setIsPoweredOn] = useState(false);

  // Auto-power on & play immediately when user scrolls to/past the TV section
  useEffect(() => {
    if (typeof window === "undefined") return;
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsPoweredOn(true);
          }
        });
      },
      {
        threshold: 0.18,
        rootMargin: "100px 0px",
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="social-media-section sv-tv-broadcast-section"
      id="kenh-truyen-thong"
      aria-labelledby="social-tv-heading"
    >
      <div className="social-media-stars" aria-hidden="true" />

      <div className="section-container">
        <SectionHeaderHUD
          id="social-tv-heading"
          indexLabel="05"
          eyebrow="KÊNH PHÁT SÓNG CHÍNH THỨC"
          titlePrefix="Kênh truyền hình số"
          titleHighlight="SkillVerse"
          imageIconSrc={mediaLogo}
          imageIconAlt="Biểu tượng Kênh truyền thông số SkillVerse"
          imageFrameless={true}
        />

        {/* Dual Broadcast TVs Grid */}
        <div className="sv-dual-tv-stage">
          {/* =========================================
              TV 01: TIKTOK BROADCAST TELEVISION
             ========================================= */}
          <article className="sv-tv-unit sv-tv-unit--tiktok">
            {/* Cyber Antenna */}
            <div className="sv-tv-antenna" aria-hidden="true">
              <span className="sv-antenna-rod left" />
              <span className="sv-antenna-hub" />
              <span className="sv-antenna-rod right" />
            </div>

            {/* TV Outer Cabinet */}
            <div className={`sv-tv-cabinet ${isPoweredOn ? "powered-on" : ""}`}>
              {/* Top Broadcast Bar */}
              <div className="sv-tv-topbar">
                <div className="sv-tv-channel-id">
                  <img
                    src={tiktokIcon}
                    alt="TikTok"
                    className="sv-tv-platform-logo"
                  />
                  <div>
                    <strong>CH-01 • TIKTOK OFFICIAL</strong>
                    <span>@skillverse.vn • AI Career Tips</span>
                  </div>
                </div>

                <div className="sv-tv-live-indicator">
                  <span className="sv-on-air-badge">
                    <span className="sv-on-air-dot" />
                    {isPoweredOn ? "ON AIR" : "STANDBY"}
                  </span>
                  <div className="sv-eq-bars" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>

              {/* CRT / Hologram Screen Viewport */}
              <div className="sv-tv-screen-bezel">
                <div className="sv-tv-glass-glare" aria-hidden="true" />
                {isPoweredOn ? (
                  <div className="sv-tv-crt-boot sv-tv-viewport--portrait">
                    <iframe
                      height="578"
                      width="325"
                      src="https://www.tiktok.com/player/v1/7573943741975678215?embed_from=webapp_share&music_info=1&description=1&autoplay=1&muted=1"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                      title="Bạn chưa biết học gì – làm gì? Vào đây thử AI định hướng nghề miễn phí 👉 skillverse.vn #skillverse #dinhhuongnghenghiep #careerpath #AIlearning #xuhuong"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="sv-tv-standby-screen">
                    <Tv size={36} />
                    <span>ĐANG DÒ TÍN HIỆU PHÁT SÓNG...</span>
                  </div>
                )}
              </div>

              {/* Bottom Tactile TV Control Panel */}
              <div className="sv-tv-control-deck">
                <div className="sv-tv-speaker-grille" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="sv-tv-controls-right">
                  <a
                    href="https://www.tiktok.com/@skillverse.vn/video/7573943741975678215"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sv-tv-external-btn"
                  >
                    <span>Mở TikTok</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            </div>

            {/* TV Stand Pedestal */}
            <div className="sv-tv-pedestal" aria-hidden="true">
              <div className="sv-tv-neck" />
              <div className="sv-tv-base" />
            </div>
          </article>

          {/* =========================================
              TV 02: FACEBOOK REEL BROADCAST TELEVISION
             ========================================= */}
          <article className="sv-tv-unit sv-tv-unit--facebook">
            {/* Cyber Antenna */}
            <div className="sv-tv-antenna" aria-hidden="true">
              <span className="sv-antenna-rod left" />
              <span className="sv-antenna-hub" />
              <span className="sv-antenna-rod right" />
            </div>

            {/* TV Outer Cabinet */}
            <div className={`sv-tv-cabinet ${isPoweredOn ? "powered-on" : ""}`}>
              {/* Top Broadcast Bar */}
              <div className="sv-tv-topbar">
                <div className="sv-tv-channel-id">
                  <img
                    src={facebookIcon}
                    alt="Facebook"
                    className="sv-tv-platform-logo"
                  />
                  <div>
                    <strong>CH-02 • FACEBOOK REEL</strong>
                    <span>SkillVerse Official • Hành trình Khởi nghiệp</span>
                  </div>
                </div>

                <div className="sv-tv-live-indicator">
                  <span className="sv-on-air-badge">
                    <span className="sv-on-air-dot" />
                    {isPoweredOn ? "ON AIR" : "STANDBY"}
                  </span>
                  <div className="sv-eq-bars" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>

              {/* CRT / Hologram Screen Viewport */}
              <div className="sv-tv-screen-bezel sv-tv-screen-bezel--fb">
                <div className="sv-tv-glass-glare" aria-hidden="true" />
                {isPoweredOn ? (
                  <div className="sv-tv-crt-boot sv-tv-viewport--fb">
                    <iframe
                      src="https://www.facebook.com/plugins/video.php?height=314&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1247854700504466%2F&show_text=true&width=560&t=0&autoplay=true"
                      width="560"
                      height="429"
                      style={{ border: "none", overflow: "hidden" }}
                      scrolling="no"
                      frameBorder="0"
                      allowFullScreen={true}
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      title="SkillVerse Facebook Reel Broadcast"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="sv-tv-standby-screen">
                    <Radio size={36} />
                    <span>ĐANG DÒ TÍN HIỆU PHÁT SÓNG...</span>
                  </div>
                )}

                {/* Broadcast Ticker Sub-panel to harmonize height with TikTok TV */}
                <div className="sv-fb-tv-caption-box">
                  <div className="sv-fb-signal-tag">
                    <Radio size={14} />
                    <span>TIÊU ĐIỂM PHÁT SÓNG SKILLVERSE</span>
                  </div>
                  <p>
                    Khám phá cách hệ sinh thái AI SkillVerse đồng hành cùng sinh
                    viên định hướng lộ trình học cá nhân hóa, rèn luyện kỹ năng
                    thực tế và sẵn sàng chinh phục nhà tuyển dụng.
                  </p>
                </div>
              </div>

              {/* Bottom Tactile TV Control Panel */}
              <div className="sv-tv-control-deck">
                <div className="sv-tv-speaker-grille" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="sv-tv-controls-right">
                  <a
                    href="https://www.facebook.com/reel/1247854700504466/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sv-tv-external-btn"
                  >
                    <span>Mở Facebook</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            </div>

            {/* TV Stand Pedestal */}
            <div className="sv-tv-pedestal" aria-hidden="true">
              <div className="sv-tv-neck" />
              <div className="sv-tv-base" />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default SocialTvBroadcastSection;
