import React, { useEffect, useRef, useState } from "react";
import "./ShootingStarsLayer.css";

interface ShootingStar {
  id: number;
  top: number; // vh
  left: number; // vw
  angle: number; // deg
  length: number; // px
  duration: number; // ms
  distance: number; // px
  variant: "cyan" | "white" | "indigo";
}

const VARIANTS: ShootingStar["variant"][] = ["cyan", "white", "cyan", "indigo"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Ultra-lightweight GPU-composited shooting stars overlay for Home / Landing page.
 * Spawns at most 1-2 stars occasionally on a randomized interval, pauses when tab is hidden,
 * and respects prefers-reduced-motion. Zero canvas loops, zero layout thrashing.
 */
const ShootingStarsLayer: React.FC = () => {
  const [stars, setStars] = useState<ShootingStar[]>([]);
  const nextIdRef = useRef(1);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reducedMotion?.matches) return;

    let cancelled = false;

    const spawnStar = () => {
      if (cancelled || document.hidden) return;

      const id = nextIdRef.current++;
      const duration = Math.round(rand(1100, 1750));
      const newStar: ShootingStar = {
        id,
        top: rand(4, 48),
        left: rand(18, 92),
        angle: rand(28, 42),
        length: Math.round(rand(110, 185)),
        duration,
        distance: Math.round(rand(360, 620)),
        variant: VARIANTS[Math.floor(Math.random() * VARIANTS.length)],
      };

      setStars((prev) => [...prev.slice(-2), newStar]);

      // Safety cleanup in case animationend doesn't fire (e.g. tab switch)
      window.setTimeout(() => {
        if (!cancelled) {
          setStars((prev) => prev.filter((s) => s.id !== id));
        }
      }, duration + 250);
    };

    const scheduleNext = (initial = false) => {
      if (cancelled) return;
      const delay = initial ? rand(1800, 3200) : rand(3800, 7800);
      timerRef.current = window.setTimeout(() => {
        spawnStar();
        // ~22% chance of a gentle twin meteor shortly after
        if (Math.random() < 0.22) {
          window.setTimeout(() => spawnStar(), rand(350, 750));
        }
        scheduleNext(false);
      }, delay);
    };

    scheduleNext(true);

    return () => {
      cancelled = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (stars.length === 0) {
    return <div className="sv-shooting-stars-layer" aria-hidden="true" />;
  }

  return (
    <div className="sv-shooting-stars-layer" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className={`sv-shooting-star sv-shooting-star--${star.variant}`}
          style={
            {
              top: `${star.top}vh`,
              left: `${star.left}vw`,
              "--star-angle": `${star.angle}deg`,
              "--star-length": `${star.length}px`,
              "--star-duration": `${star.duration}ms`,
              "--star-distance": `${star.distance}px`,
            } as React.CSSProperties
          }
          onAnimationEnd={() =>
            setStars((prev) => prev.filter((s) => s.id !== star.id))
          }
        />
      ))}
    </div>
  );
};

export default ShootingStarsLayer;
