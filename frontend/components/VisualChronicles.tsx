"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PublicVisualChroniclesSection, PublicVisualChroniclesItem } from "@/lib/types";
import MediaGalleryCard from "./MediaGalleryCard";

export default function VisualChronicles({
  chronicles,
  totalGalleryPhotos,
}: {
  chronicles?: PublicVisualChroniclesSection | null;
  totalGalleryPhotos?: number;
} = {}) {
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const toggleFlip = (id: number) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const heading = chronicles?.heading || "Media & Gallery";
  const rawSubtitle = chronicles?.subtitle || "";
  const subtitle = rawSubtitle.includes("Curated high-resolution photography") ? "" : rawSubtitle;

  const hasSectionRecord = Boolean(chronicles);
  const archiveDesc = hasSectionRecord
    ? (chronicles?.archive_description ?? "").trim()
    : "Explore high-definition exterior profiles, handcrafted cockpits, and delivery chronicles.";
  const archiveUrl = (chronicles?.archive_cta_url || "/gallery").trim() || "/gallery";

  const defaultItems: PublicVisualChroniclesItem[] = [
    {
      id: 1,
      card_type: "hero",
      order: 1,
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1600&q=85",
      front_alt: "Mercedes-Maybach S 680",
      front_badge: "",
      back_pill: "",
      back_number: "01",
      title: "Mercedes-Maybach S 680 Bi-Turbo V12",
      description: "",
      specs: [],
      cta_label: "",
      cta_url: "/gallery",
      is_featured: true,
    },
    {
      id: 2,
      card_type: "portrait",
      order: 2,
      image: "https://images.unsplash.com/photo-1631295868223-63265b40d9e4?auto=format&fit=crop&w=1200&q=95",
      front_alt: "Rolls-Royce Ghost Extended",
      front_badge: "",
      back_pill: "",
      back_number: "02",
      title: "Rolls-Royce Ghost Extended",
      description: "",
      specs: [],
      cta_label: "",
      cta_url: "/gallery",
      is_featured: true,
    },
    {
      id: 3,
      card_type: "tri",
      order: 3,
      image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=95",
      front_alt: "Porsche 911 Carrera GTS",
      front_badge: "",
      back_pill: "",
      back_number: "03",
      title: "Porsche 911 Carrera GTS",
      description: "",
      specs: [],
      cta_label: "",
      cta_url: "/gallery",
      is_featured: true,
    },
    {
      id: 4,
      card_type: "tri",
      order: 4,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=95",
      front_alt: "Executive Cockpit Craftsmanship",
      front_badge: "",
      back_pill: "",
      back_number: "04",
      title: "Bespoke Lounge Cockpit",
      description: "",
      specs: [],
      cta_label: "",
      cta_url: "/gallery",
      is_featured: true,
    },
    {
      id: 5,
      card_type: "tri",
      order: 5,
      image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=95",
      front_alt: "Range Rover SV Autobiography",
      front_badge: "",
      back_pill: "",
      back_number: "05",
      title: "Range Rover SV Autobiography",
      description: "",
      specs: [],
      cta_label: "",
      cta_url: "/gallery",
      is_featured: true,
    },
  ];

  const sourceItems =
    chronicles?.items && chronicles.items.length > 0
      ? chronicles.items
      : defaultItems;
  // Exactly up to 5 featured cards: first 2 equal 6+6 top row, next 3 bottom row
  const featuredFive = sourceItems.slice(0, 5);

  const dynamicPhotoCount =
    typeof chronicles?.total_count === "number" && chronicles.total_count > 0
      ? chronicles.total_count
      : typeof totalGalleryPhotos === "number" && totalGalleryPhotos > 0
      ? totalGalleryPhotos
      : sourceItems.length;

  const rawTag = hasSectionRecord
    ? (chronicles?.archive_tag ?? "").trim()
    : "SHOWROOM ARCHIVE EDITIONS";
  const cleanTagBase = rawTag
    .replace(/\{count\}/gi, "")
    .replace(/^\d+\+?\s*/, "")
    .trim();
  const archiveTag = cleanTagBase ? `${dynamicPhotoCount} ${cleanTagBase}` : "";

  const rawCta = hasSectionRecord
    ? (chronicles?.archive_cta_label ?? "").trim()
    : "See All Gallery & Media";
  const cleanCtaBase = rawCta
    .replace(/\(\s*(?:\{count\}|\d+\+?)\s*Photos?\s*\)/gi, "")
    .replace(/\{count\}/gi, "")
    .trim();
  const archiveCta = cleanCtaBase ? `${cleanCtaBase} (${dynamicPhotoCount} Photos)` : "";
  const hasFooterInfo = Boolean(archiveTag || archiveDesc);
  const showFooterBar = Boolean(hasFooterInfo || archiveCta);

  return (
    <section className="socials-section w-full" id="socials">
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        <div className="socials-header">
          <div className="socials-header-text">
            <h2 className="section-h2" style={{ marginBottom: "0.35rem" }}>
              {heading}
            </h2>
            {subtitle ? <p className="socials-subtitle">{subtitle}</p> : null}
          </div>
        </div>

        {/* 5 Featured Media Cards: First 2 equal 6+6, Next 3 equal 4+4+4 */}
        <div className="atelier-mosaic-grid">
          {featuredFive.map((item, idx) => {
            const variantClass =
              idx === 0
                ? "tile-hero"
                : idx === 1
                ? "tile-portrait"
                : "tile-tri";

            return (
              <MediaGalleryCard
                key={item.id || idx + 1}
                item={item}
                variantClass={variantClass}
                isFlipped={!!flippedCards[item.id || idx + 1]}
                onToggleFlip={() => toggleFlip(item.id || idx + 1)}
                fallbackImage={defaultItems[idx]?.image || "/assets/dch-night-showroom.webp"}
              />
            );
          })}
        </div>

        {/* Atelier Media Footer (hides cleared fields dynamically) */}
        {showFooterBar ? (
          <div className={`atelier-media-footer ${!hasFooterInfo ? "atelier-media-footer--cta-only" : ""}`}>
            {hasFooterInfo ? (
              <div className="media-footer-info">
                {archiveTag ? (
                  <div className="media-live-status">
                    <span className="media-count-tag">{archiveTag}</span>
                  </div>
                ) : null}
                {archiveDesc ? <p className="media-footer-desc">{archiveDesc}</p> : null}
              </div>
            ) : null}
            {archiveCta ? (
              <div className="media-footer-action">
                <Link href={archiveUrl} className="atelier-see-all-cta">
                  <span>{archiveCta}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
