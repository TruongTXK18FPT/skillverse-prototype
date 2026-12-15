import React, { useEffect, useState } from "react";
import { RankTier } from "../../services/gamificationService";
import { useUserProgression } from "../../context/UserProgressionContext";
import "../../styles/UserProgressionHud.css";

interface LevelTagProps {
  level: number;
  tier?: RankTier;
  size?: "xs" | "sm" | "md" | "lg";
  animateOnGain?: boolean;
  className?: string;
}

const inferTier = (level: number): RankTier => {
  if (level >= 30) return "LEGEND";
  if (level >= 20) return "DIAMOND";
  if (level >= 16) return "PLATINUM";
  if (level >= 12) return "GOLD";
  if (level >= 5) return "SILVER";
  return "BRONZE";
};

export const LevelTag: React.FC<LevelTagProps> = ({
  level,
  tier,
  size = "sm",
  animateOnGain = true,
  className = "",
}) => {
  const { levelSurgeKey, lastXpDelta } = useUserProgression();
  const [surging, setSurging] = useState(false);

  useEffect(() => {
    if (!animateOnGain || levelSurgeKey === 0) return;
    setSurging(true);
    const timer = window.setTimeout(() => setSurging(false), 1450);
    return () => window.clearTimeout(timer);
  }, [animateOnGain, levelSurgeKey]);

  const resolvedTier = tier || inferTier(level);

  return (
    <span
      className={`sv-lvl-tag sv-lvl-tag--${size} sv-lvl-tag--${resolvedTier} ${
        surging ? "sv-lvl-tag--surging" : ""
      } ${className}`.trim()}
      title={`Cấp độ ${level}`}
    >
      <span className="sv-lvl-tag__pixel-dot" aria-hidden="true" />
      <span>LV.{level}</span>
      {surging && lastXpDelta > 0 && (
        <span className="sv-lvl-tag__delta" aria-hidden="true">
          +{lastXpDelta} XP
        </span>
      )}
    </span>
  );
};

export default LevelTag;
