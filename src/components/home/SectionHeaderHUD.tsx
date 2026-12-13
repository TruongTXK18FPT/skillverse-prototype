import React from "react";
import "./SectionHeaderHUD.css";

interface SectionHeaderHUDProps {
  id: string;
  indexLabel: string;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  icon?: React.ReactNode;
  imageIconSrc?: string;
  imageIconAlt?: string;
  imageFrameless?: boolean;
  microNote?: string;
}

const SectionHeaderHUD: React.FC<SectionHeaderHUDProps> = ({
  id,
  indexLabel,
  eyebrow,
  titlePrefix,
  titleHighlight,
  titleSuffix = "",
  icon,
  imageIconSrc,
  imageIconAlt = "",
  imageFrameless = false,
  microNote,
}) => {
  return (
    <header className="sv-sec-hud-header">
      {/* Top Tech Index Line with Glowing Neon Diamond Beacon (no //) */}
      <div className="sv-sec-hud-kicker-row">
        <span className="sv-sec-hud-line left" aria-hidden="true" />
        <div className="sv-sec-hud-kicker-pill">
          <span className="sv-sec-hud-index">{indexLabel}</span>
          <span className="sv-sec-hud-beacon" aria-hidden="true" />
          <span className="sv-sec-hud-eyebrow">{eyebrow}</span>
        </div>
        <span className="sv-sec-hud-line right" aria-hidden="true" />
      </div>

      {/* Single-Row Title + Inline Emblem/Logo */}
      <div className="sv-sec-hud-title-row">
        {(icon || imageIconSrc) && (
          <div
            className={`sv-sec-hud-emblem ${imageFrameless ? "is-frameless" : ""}`}
            aria-hidden="true"
          >
            {imageIconSrc ? (
              <img
                src={imageIconSrc}
                alt={imageIconAlt}
                className={`sv-sec-hud-emblem-img ${imageFrameless ? "is-frameless" : ""}`}
                loading="lazy"
                decoding="async"
              />
            ) : (
              icon
            )}
          </div>
        )}
        <h2 id={id} className="sv-sec-hud-title">
          {titlePrefix && <span>{titlePrefix} </span>}
          <span className="sv-sec-hud-highlight">{titleHighlight}</span>
          {titleSuffix && <span> {titleSuffix}</span>}
        </h2>
      </div>

      {/* Precision Segmented Neon Accent Bar */}
      <div className="sv-sec-hud-divider" aria-hidden="true">
        <span className="sv-div-tick" />
        <span className="sv-div-core" />
        <span className="sv-div-tick" />
      </div>

      {microNote && <p className="sv-sec-hud-micro-note">{microNote}</p>}
    </header>
  );
};

export default SectionHeaderHUD;
