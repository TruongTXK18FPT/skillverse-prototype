import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
} from 'lucide-react';

/**
 * Extracts all unique image URLs from sanitized HTML + optional thumbnailUrl,
 * and returns clean HTML with embedded <img> / empty <figure> tags removed so
 * all post images render cleanly in the unified Facebook-style media gallery.
 */
export function extractPostMedia(
  sanitizedHtml: string,
  thumbnailUrl?: string,
): { cleanHtml: string; images: string[] } {
  const imageSet = new Set<string>();
  if (thumbnailUrl && thumbnailUrl.trim()) {
    imageSet.add(thumbnailUrl.trim());
  }

  let cleanHtml = sanitizedHtml || '';
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined' && cleanHtml) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<div>${cleanHtml}</div>`, 'text/html');
      const root = doc.body.firstElementChild;
      if (root) {
        const imgs = Array.from(root.querySelectorAll('img'));
        imgs.forEach((img) => {
          const src = img.getAttribute('src')?.trim();
          if (src) {
            imageSet.add(src);
          }
          const parent = img.parentElement;
          img.remove();
          if (
            parent &&
            (parent.tagName === 'FIGURE' || parent.tagName === 'P') &&
            parent.children.length === 0 &&
            !(parent.textContent || '').trim()
          ) {
            parent.remove();
          }
        });
        cleanHtml = root.innerHTML;
      }
    } catch {
      // Fallback regex extraction
      const regex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(cleanHtml)) !== null) {
        if (match[1]) imageSet.add(match[1].trim());
      }
      cleanHtml = cleanHtml.replace(regex, '');
    }
  }

  return {
    cleanHtml,
    images: Array.from(imageSet),
  };
}

interface PostMediaGalleryProps {
  images: string[];
  altPrefix?: string;
}

const PostMediaGallery: React.FC<PostMediaGalleryProps> = ({
  images,
  altPrefix = 'Ảnh bài viết',
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, originX: 0, originY: 0 });

  const isOpen = lightboxIndex !== null;

  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const openAt = (idx: number) => {
    setLightboxIndex(idx);
    resetZoom();
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    resetZoom();
  };

  const goPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + images.length) % images.length);
    resetZoom();
  };

  const goNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % images.length);
    resetZoom();
  };

  const handleZoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === '+' || e.key === '=') handleZoomIn();
      if (e.key === '-') handleZoomOut();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  if (!images || images.length === 0) return null;

  const displayImages = images.slice(0, 2);
  const extraCount = images.length > 2 ? images.length - 2 : 0;

  return (
    <>
      <div
        className={`fb-media-gallery ${
          displayImages.length === 1 ? 'fb-media-gallery--single' : 'fb-media-gallery--double'
        }`}
      >
        {displayImages.map((src, idx) => {
          const isOverflowTile = idx === 1 && extraCount > 0;
          return (
            <button
              key={`${src}-${idx}`}
              type="button"
              className="fb-media-tile"
              onClick={() => openAt(idx)}
              aria-label={`Xem ảnh ${idx + 1} / ${images.length}`}
            >
              <img src={src} alt={`${altPrefix} ${idx + 1}`} loading="lazy" />
              {isOverflowTile && (
                <div className="fb-media-more-overlay">
                  <span>+{extraCount}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {isOpen &&
        lightboxIndex !== null &&
        ReactDOM.createPortal(
          <div
            className="fb-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh bài viết"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            {/* Top Toolbar */}
            <div className="fb-lightbox-toolbar">
              <span className="fb-lightbox-counter">
                {lightboxIndex + 1} / {images.length}
              </span>
              <div className="fb-lightbox-controls">
                <button
                  type="button"
                  className="fb-lightbox-btn"
                  onClick={handleZoomOut}
                  disabled={zoom <= 1}
                  title="Thu nhỏ (-)"
                >
                  <ZoomOut size={18} />
                </button>
                <span className="fb-lightbox-zoom-label">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="fb-lightbox-btn"
                  onClick={handleZoomIn}
                  disabled={zoom >= 3}
                  title="Phóng to (+)"
                >
                  <ZoomIn size={18} />
                </button>
                <button
                  type="button"
                  className="fb-lightbox-btn"
                  onClick={resetZoom}
                  disabled={zoom === 1 && offset.x === 0 && offset.y === 0}
                  title="Đặt lại 100%"
                >
                  <RotateCcw size={17} />
                </button>
                <button
                  type="button"
                  className="fb-lightbox-btn fb-lightbox-btn--close"
                  onClick={closeLightbox}
                  title="Đóng (Esc)"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Stage */}
            <div
              className="fb-lightbox-stage"
              onWheel={(e) => {
                e.preventDefault();
                if (e.deltaY < 0) {
                  setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
                } else {
                  setZoom((z) => {
                    const next = Math.max(1, Number((z - 0.25).toFixed(2)));
                    if (next <= 1) setOffset({ x: 0, y: 0 });
                    return next;
                  });
                }
              }}
              onMouseDown={(e) => {
                if (zoom <= 1) return;
                e.preventDefault();
                setIsDragging(true);
                dragStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  originX: offset.x,
                  originY: offset.y,
                };
              }}
              onMouseMove={(e) => {
                if (!isDragging || zoom <= 1) return;
                setOffset({
                  x: dragStartRef.current.originX + (e.clientX - dragStartRef.current.x),
                  y: dragStartRef.current.originY + (e.clientY - dragStartRef.current.y),
                });
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              {images.length > 1 && (
                <button
                  type="button"
                  className="fb-lightbox-nav fb-lightbox-nav--prev"
                  onClick={goPrev}
                  aria-label="Ảnh trước"
                >
                  <ChevronLeft size={26} />
                </button>
              )}

              <img
                src={images[lightboxIndex]}
                alt={`${altPrefix} ${lightboxIndex + 1}`}
                className={`fb-lightbox-image ${zoom > 1 ? 'is-zoomed' : ''} ${
                  isDragging ? 'is-dragging' : ''
                }`}
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                }}
                onClick={() => {
                  if (zoom === 1) {
                    setZoom(2);
                  } else if (!isDragging) {
                    resetZoom();
                  }
                }}
                draggable={false}
              />

              {images.length > 1 && (
                <button
                  type="button"
                  className="fb-lightbox-nav fb-lightbox-nav--next"
                  onClick={goNext}
                  aria-label="Ảnh tiếp theo"
                >
                  <ChevronRight size={26} />
                </button>
              )}
            </div>

            {/* Bottom Thumbnail Strip */}
            {images.length > 1 && (
              <div className="fb-lightbox-thumbs">
                {images.map((src, idx) => (
                  <button
                    key={`thumb-${idx}`}
                    type="button"
                    className={`fb-lightbox-thumb ${idx === lightboxIndex ? 'active' : ''}`}
                    onClick={() => openAt(idx)}
                  >
                    <img src={src} alt={`Thu nhỏ ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
};

export default PostMediaGallery;
