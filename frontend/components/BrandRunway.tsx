"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ALL_RUNWAY_BRANDS } from "@/lib/showroomData";
import type { PublicBrand } from "@/lib/types";

const STEP_ANIMATION_MS = 1600;
const SNAP_ANIMATION_MS = 700;
const CYCLE_INTERVAL_MS = 5000; // 1.6s glide + 3.4s pause (matches gari-import.com.bd)

function getColsAndGap(width: number): { cols: number; gap: number } {
  if (width < 640) return { cols: 3, gap: 8 };
  if (width < 1024) return { cols: 6, gap: 10 };
  return { cols: 8, gap: 12 };
}

export default function BrandRunway({
  brands = [],
  heading,
}: {
  brands?: PublicBrand[];
  heading?: string;
} = {}) {
  const router = useRouter();

  const activeBrandList = useMemo(() => {
    const svgMap: Record<string, string> = {};
    ALL_RUNWAY_BRANDS.forEach((b) => {
      svgMap[b.name.toLowerCase()] = b.svg;
    });
    if (svgMap["mercedes"]) {
      svgMap["mercedes-benz"] = svgMap["mercedes"];
    }
    svgMap["nissan"] =
      `<svg viewBox="0 0 64 48" class="brand-svg-wide"><path d="M16 18 A18 18 0 0 1 48 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M48 30 A18 18 0 0 1 16 30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="8" y1="20" x2="56" y2="20" stroke="currentColor" stroke-width="1.6"/><line x1="8" y1="28" x2="56" y2="28" stroke="currentColor" stroke-width="1.6"/><text x="32" y="26.5" text-anchor="middle" fill="currentColor" font-size="7.5" font-family="sans-serif" font-weight="800" letter-spacing="2.2">NISSAN</text></svg>`;
    ALL_RUNWAY_BRANDS.forEach((b) => {
      const fb = b.filterBrand.toLowerCase();
      if (!svgMap[fb]) {
        svgMap[fb] = b.svg;
      }
    });

    const source = brands && brands.length > 0 ? brands : ALL_RUNWAY_BRANDS;
    return source.map((b, idx) => {
      const name = b.name;
      const filterBrand =
        "filterBrand" in b && typeof b.filterBrand === "string"
          ? b.filterBrand
          : b.name;
      const svg =
        "svg" in b && typeof b.svg === "string"
          ? b.svg
          : svgMap[name.toLowerCase()] ||
            svgMap[filterBrand.toLowerCase()] ||
            "";
      const image = "image" in b && typeof b.image === "string" ? b.image : "";
      return {
        id: "id" in b ? b.id : idx,
        name: name.toUpperCase(),
        filterBrand,
        svg,
        image,
        originalIndex: idx,
      };
    });
  }, [brands]);

  const count = activeBrandList.length;
  // Triple-cloned track so infinite left/right gliding & manual dragging never hit an edge
  const clonedBrands = useMemo(() => {
    if (count === 0) return [];
    return [...activeBrandList, ...activeBrandList, ...activeBrandList];
  }, [activeBrandList, count]);

  const [currentIndex, setCurrentIndex] = useState<number>(count);
  const [transitionMs, setTransitionMs] = useState<number>(0);
  const [transitionTiming, setTransitionTiming] = useState<string>("ease");
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<number>(count);
  const pointerDownRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const startXRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const dragLockedAxisRef = useRef<"x" | "y" | null>(null);
  const didDragRef = useRef<boolean>(false);
  const dragDeltaRef = useRef<number>(0);

  // Sync currentIndex if brand count changes
  useEffect(() => {
    indexRef.current = count;
    setTransitionMs(0);
    setCurrentIndex(count);
  }, [count]);

  const getStepPx = useCallback(() => {
    const el = viewportRef.current;
    if (!el || typeof window === "undefined") return 140;
    const { cols, gap } = getColsAndGap(window.innerWidth);
    return (el.clientWidth + gap) / cols;
  }, []);

  // Normalize index silently into the middle copy [count, 2*count - 1]
  const normalizeIndex = useCallback(
    (idx: number) => {
      if (count <= 0) return;
      if (idx >= count * 2 || idx < count) {
        const wrapped = count + (((idx % count) + count) % count);
        indexRef.current = wrapped;
        setTransitionMs(0);
        setCurrentIndex(wrapped);
      }
    },
    [count]
  );

  // Step-and-pause auto advance (1 card every 5s: 1.6s smooth ease slide + 3.4s pause)
  useEffect(() => {
    if (count <= 1 || isDragging) return;
    const timer = setInterval(() => {
      const next = indexRef.current + 1;
      indexRef.current = next;
      setTransitionTiming("ease");
      setTransitionMs(STEP_ANIMATION_MS);
      setCurrentIndex(next);
    }, CYCLE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [count, isDragging]);

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    normalizeIndex(indexRef.current);
  };

  // Pointer & touch swipe handlers (touch-action: pan-y preserves vertical page scroll)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (count <= 1) return;

    // Normalize immediately if pointer grabs mid-loop boundary
    normalizeIndex(indexRef.current);

    pointerDownRef.current = true;
    activePointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    dragLockedAxisRef.current = null;
    didDragRef.current = false;
    dragDeltaRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || activePointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (!dragLockedAxisRef.current) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) >= Math.abs(dy)) {
        dragLockedAxisRef.current = "x";
        didDragRef.current = true;
        setIsDragging(true);
        setTransitionMs(0);
        if (viewportRef.current) {
          try {
            viewportRef.current.setPointerCapture(e.pointerId);
          } catch {
            // Fallback if synthetic pointer cannot be captured
          }
        }
      } else {
        dragLockedAxisRef.current = "y";
        pointerDownRef.current = false;
        return;
      }
    }

    if (dragLockedAxisRef.current === "x") {
      // Clamp maximum continuous drag to one full set width so cloned items always stay visible
      const maxDrag = Math.max(200, count * getStepPx() * 0.85);
      const clampedDx = Math.max(-maxDrag, Math.min(maxDrag, dx));
      dragDeltaRef.current = clampedDx;
      setDragOffsetPx(clampedDx);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;

    if (viewportRef.current && activePointerIdRef.current !== null) {
      try {
        if (viewportRef.current.hasPointerCapture(activePointerIdRef.current)) {
          viewportRef.current.releasePointerCapture(activePointerIdRef.current);
        }
      } catch {
        // Ignore capture release errors
      }
    }
    activePointerIdRef.current = null;

    if (dragLockedAxisRef.current === "x") {
      const dx = dragDeltaRef.current;
      const stepPx = getStepPx();
      const threshold = Math.min(40, stepPx * 0.25);

      let deltaSteps = 0;
      if (Math.abs(dx) > threshold) {
        const raw = -dx / stepPx;
        deltaSteps = raw > 0 ? Math.max(1, Math.round(raw)) : Math.min(-1, Math.round(raw));
      }

      const target = Math.max(0, Math.min(clonedBrands.length - 1, indexRef.current + deltaSteps));
      indexRef.current = target;
      setIsDragging(false);
      setDragOffsetPx(0);
      dragDeltaRef.current = 0;
      setTransitionTiming("cubic-bezier(0.22, 1, 0.36, 1)");
      setTransitionMs(SNAP_ANIMATION_MS);
      setCurrentIndex(target);

      // Keep didDrag true briefly to suppress click firing right after swipe release
      setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    } else {
      setIsDragging(false);
      setDragOffsetPx(0);
      dragDeltaRef.current = 0;
    }
  };

  const filterByBrand = (brandName: string) => {
    if (didDragRef.current) return;
    router.push(`/inventory/?brand=${encodeURIComponent(brandName)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent, brandName: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      filterByBrand(brandName);
    }
  };

  useEffect(() => {
    const cancelOnWindowRelease = () => {
      if (pointerDownRef.current && dragLockedAxisRef.current !== "x") {
        pointerDownRef.current = false;
        activePointerIdRef.current = null;
      }
    };
    window.addEventListener("pointerup", cancelOnWindowRelease);
    window.addEventListener("pointercancel", cancelOnWindowRelease);
    return () => {
      window.removeEventListener("pointerup", cancelOnWindowRelease);
      window.removeEventListener("pointercancel", cancelOnWindowRelease);
    };
  }, []);

  const displayHeading = (heading ?? "Prestigious Automotive Marques").trim();

  const trackTransform = `translate3d(calc(${-currentIndex} * ((100% + var(--runway-gap)) / var(--runway-cols)) + ${dragOffsetPx}px), 0, 0)`;

  return (
    <section className="brand-strip-section" id="brand-runway-section">
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        {displayHeading ? (
          <div className="runway-header">
            <h2 className="section-h2" style={{ marginBottom: "0.35rem" }}>
              {displayHeading}
            </h2>
          </div>
        ) : null}

        {/* Luxury Step-Pause & Swipeable Brand Carousel (matches gari-import interaction) */}
        <div className="runway-track-wrapper" id="runway-track-wrapper">
          <div
            ref={viewportRef}
            className={`brand-carousel-viewport ${isDragging ? "is-dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onDragStart={(e) => e.preventDefault()}
            role="region"
            aria-label="Luxury Automotive Brands Carousel"
          >
            <div
              className="brand-carousel-track"
              id="brand-runway-row"
              onTransitionEnd={handleTransitionEnd}
              style={{
                transform: trackTransform,
                transition:
                  transitionMs > 0
                    ? `transform ${transitionMs}ms ${transitionTiming}`
                    : "none",
              }}
            >
              {clonedBrands.map((brand, idx) => (
                <div
                  key={`${brand.name}-${idx}`}
                  className="brand-carousel-slide"
                >
                  <div
                    className="runway-brand-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => filterByBrand(brand.filterBrand)}
                    onKeyDown={(e) => handleKeyDown(e, brand.filterBrand)}
                    title={`View ${brand.name} Collection`}
                  >
                    <div className="brand-badge-inner">
                      {brand.svg ? (
                        <div
                          style={{ display: "contents" }}
                          dangerouslySetInnerHTML={{ __html: brand.svg }}
                        />
                      ) : brand.image ? (
                        <img
                          src={brand.image}
                          alt={brand.name}
                          draggable={false}
                          className="brand-svg"
                          style={{ objectFit: "contain", maxWidth: "48px", maxHeight: "36px" }}
                        />
                      ) : (
                        <span className="brand-placeholder-badge">{brand.name.slice(0, 2)}</span>
                      )}
                      <span className="runway-brand-name">{brand.name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
