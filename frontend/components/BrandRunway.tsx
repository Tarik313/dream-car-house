"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ALL_RUNWAY_BRANDS } from "@/lib/showroomData";
import type { PublicBrand } from "@/lib/types";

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

  // 3-copy duplicated dataset for mathematically seamless infinite marquee
  const marqueeBrands = useMemo(() => {
    if (activeBrandList.length === 0) return [];
    return [...activeBrandList, ...activeBrandList, ...activeBrandList];
  }, [activeBrandList]);

  const trackRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const singleWidthRef = useRef(0);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const autoSpeedRef = useRef(-0.75); // Matches Current Inventory smooth pace
  const isTouchHorizontalRef = useRef<boolean | null>(null);
  const touchStartYRef = useRef(0);

  const [isGrabbing, setIsGrabbing] = useState(false);

  const measureWidth = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const singleWidth = track.scrollWidth / 3;
    if (singleWidth > 0) {
      singleWidthRef.current = singleWidth;
      if (posRef.current === 0) {
        posRef.current = -singleWidth;
        track.style.transform = `translate3d(${posRef.current}px, 0, 0)`;
      }
    }
  }, []);

  useEffect(() => {
    measureWidth();
    const t1 = setTimeout(measureWidth, 120);
    const t2 = setTimeout(measureWidth, 450);
    const t3 = setTimeout(measureWidth, 1000);
    window.addEventListener("resize", measureWidth);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("resize", measureWidth);
    };
  }, [measureWidth, marqueeBrands.length]);

  // Continuous 60fps auto-motion + inertia loop matching InventoryCarousel
  useEffect(() => {
    let animId: number;

    const tick = () => {
      const track = trackRef.current;
      let singleWidth = singleWidthRef.current;

      if (track && singleWidth <= 0 && track.scrollWidth > 0) {
        singleWidth = track.scrollWidth / 3;
        singleWidthRef.current = singleWidth;
        if (posRef.current === 0) {
          posRef.current = -singleWidth;
          track.style.transform = `translate3d(${posRef.current}px, 0, 0)`;
        }
      }

      if (track && singleWidth > 0 && !isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.08) {
          posRef.current += velocityRef.current;
          velocityRef.current *= 0.94;
        } else {
          velocityRef.current = 0;
          if (!isHoveredRef.current) {
            posRef.current += autoSpeedRef.current;
          }
        }

        while (posRef.current < -2 * singleWidth) {
          posRef.current += singleWidth;
        }
        while (posRef.current > -singleWidth) {
          posRef.current -= singleWidth;
        }

        track.style.transform = `translate3d(${posRef.current}px, 0, 0)`;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const wrapWhileDragging = (deltaX: number) => {
    posRef.current = dragStartPosRef.current + deltaX;
    const singleWidth = singleWidthRef.current;
    if (singleWidth > 0) {
      while (posRef.current < -2 * singleWidth) {
        posRef.current += singleWidth;
        dragStartPosRef.current += singleWidth;
      }
      while (posRef.current > -singleWidth) {
        posRef.current -= singleWidth;
        dragStartPosRef.current -= singleWidth;
      }
    }
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${posRef.current}px, 0, 0)`;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;

    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    lastPointerXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    setIsGrabbing(true);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = moveEvent.clientX - dragStartXRef.current;
      if (Math.abs(deltaX) > 5) {
        hasDraggedRef.current = true;
      }
      wrapWhileDragging(deltaX);

      const now = performance.now();
      const dt = now - lastTimeRef.current;
      if (dt > 8) {
        const instantVel = ((moveEvent.clientX - lastPointerXRef.current) / dt) * 16.67;
        velocityRef.current = velocityRef.current * 0.35 + instantVel * 0.65;
        lastPointerXRef.current = moveEvent.clientX;
        lastTimeRef.current = now;
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      setIsGrabbing(false);
      velocityRef.current = Math.max(-28, Math.min(28, velocityRef.current));
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 70);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    isTouchHorizontalRef.current = null;
    dragStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    dragStartPosRef.current = posRef.current;
    lastPointerXRef.current = e.touches[0].clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const deltaX = currentX - dragStartXRef.current;
    const deltaY = currentY - touchStartYRef.current;

    if (isTouchHorizontalRef.current === null && (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6)) {
      isTouchHorizontalRef.current = Math.abs(deltaX) >= Math.abs(deltaY);
    }
    if (isTouchHorizontalRef.current !== true) return;

    hasDraggedRef.current = true;
    wrapWhileDragging(deltaX);

    const now = performance.now();
    const dt = now - lastTimeRef.current;
    if (dt > 8) {
      const instantVel = ((currentX - lastPointerXRef.current) / dt) * 16.67;
      velocityRef.current = velocityRef.current * 0.35 + instantVel * 0.65;
      lastPointerXRef.current = currentX;
      lastTimeRef.current = now;
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    isTouchHorizontalRef.current = null;
    velocityRef.current = Math.max(-28, Math.min(28, velocityRef.current));
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 70);
  };

  const filterByBrand = (brandName: string) => {
    if (hasDraggedRef.current) return;
    router.push(`/inventory/?brand=${encodeURIComponent(brandName)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent, brandName: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      filterByBrand(brandName);
    }
  };

  const displayHeading = (heading ?? "Prestigious Automotive Marques").trim();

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

        {/* Continuous Flowing Brand Logo Marquee (No Square Cards, Matches Inventory Motion) */}
        <div
          className="runway-track-wrapper"
          id="runway-track-wrapper"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
        >
          <div
            className={`brand-carousel-viewport ${isGrabbing ? "is-grabbing" : ""}`}
            onDragStart={(e) => e.preventDefault()}
            role="region"
            aria-label="Luxury Automotive Brands"
          >
            <div
              ref={trackRef}
              className={`brand-carousel-track ${isGrabbing ? "is-grabbing" : ""}`}
              id="brand-runway-row"
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
            >
              {marqueeBrands.map((brand, idx) => (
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
                    title={brand.name}
                    aria-label={brand.name}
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
                          className="brand-logo-img"
                        />
                      ) : (
                        <span className="brand-placeholder-badge">{brand.name.slice(0, 2)}</span>
                      )}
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
