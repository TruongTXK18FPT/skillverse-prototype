import React, { useEffect, useRef, useState } from 'react';

interface VirtualizedFeedItemProps {
  children: React.ReactNode;
  estimatedHeight?: number;
  overscanMargin?: string;
}

/**
 * Windowing / offscreen-unmount wrapper for long feeds (1000+ posts).
 * - Keeps posts near the viewport mounted and interactive.
 * - Unmounts posts scrolled far above/below the viewport while preserving
 *   their exact measured height so scrolling stays smooth with zero layout jump.
 */
const VirtualizedFeedItem: React.FC<VirtualizedFeedItemProps> = ({
  children,
  estimatedHeight = 460,
  overscanMargin = '1000px 0px',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [measuredHeight, setMeasuredHeight] = useState<number>(estimatedHeight);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting) {
          const currentHeight = el.getBoundingClientRect().height;
          if (currentHeight > 60) {
            setMeasuredHeight(Math.round(currentHeight));
          }
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      },
      { rootMargin: overscanMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [overscanMargin]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isVisible || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect?.height;
      if (h && h > 60) {
        setMeasuredHeight(Math.round(h));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={containerRef}
      className="fb-virtual-slot"
      style={!isVisible ? { minHeight: `${measuredHeight}px` } : undefined}
    >
      {isVisible ? children : null}
    </div>
  );
};

export default VirtualizedFeedItem;
