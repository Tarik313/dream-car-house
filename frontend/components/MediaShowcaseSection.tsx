"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PublicVisualChroniclesSection, PublicVisualChroniclesItem } from "@/lib/types";
import MediaGalleryCard from "./MediaGalleryCard";

interface MediaShowcaseSectionProps {
  section?: PublicVisualChroniclesSection | null;
  sectionId: string;
  maxFeatured: number;
  defaultHeading: string;
  defaultTagBase: string;
  defaultCtaLabel: string;
  defaultCtaUrl: string;
  defaultArchiveDescription?: string;
  fallbackItems?: PublicVisualChroniclesItem[];
  overrideTotalCount?: number;
  hideWhenUnpublished?: boolean;
}

export default function MediaShowcaseSection({
  section,
  sectionId,
  maxFeatured,
  defaultHeading,
  defaultTagBase,
  defaultCtaLabel,
  defaultCtaUrl,
  defaultArchiveDescription = "",
  fallbackItems = [],
  overrideTotalCount,
  hideWhenUnpublished = false,
}: MediaShowcaseSectionProps) {
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  if (hideWhenUnpublished && section === null) {
    return null;
  }

  const toggleFlip = (id: number) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const heading = section?.heading || defaultHeading;
  const rawSubtitle = section?.subtitle || "";
  const subtitle = rawSubtitle.includes("Curated high-resolution photography") ? "" : rawSubtitle;

  const hasSectionRecord = Boolean(section);
  const archiveDesc = hasSectionRecord
    ? (section?.archive_description ?? "").trim()
    : defaultArchiveDescription;
  const archiveUrl = (section?.archive_cta_url || defaultCtaUrl).trim() || defaultCtaUrl;

  const sourceItems =
    section?.items && section.items.length > 0 ? section.items : fallbackItems;
  if (hideWhenUnpublished && sourceItems.length === 0) {
    return null;
  }

  const featuredCards = sourceItems.slice(0, maxFeatured);

  const dynamicPhotoCount =
    typeof section?.total_count === "number" && section.total_count > 0
      ? section.total_count
      : typeof overrideTotalCount === "number" && overrideTotalCount > 0
      ? overrideTotalCount
      : sourceItems.length;

  const rawTag = hasSectionRecord
    ? (section?.archive_tag ?? "").trim()
    : defaultTagBase;
  const cleanTagBase = rawTag
    .replace(/\{count\}/gi, "")
    .replace(/^\d+\+?\s*/, "")
    .trim();
  const archiveTag = cleanTagBase ? `${dynamicPhotoCount} ${cleanTagBase}` : "";

  const rawCta = hasSectionRecord
    ? (section?.archive_cta_label ?? "").trim()
    : defaultCtaLabel;
  const cleanCtaBase = rawCta
    .replace(/\(\s*(?:\{count\}|\d+\+?)\s*Photos?\s*\)/gi, "")
    .replace(/\{count\}/gi, "")
    .trim();
  const archiveCta = cleanCtaBase ? `${cleanCtaBase} (${dynamicPhotoCount} Photos)` : "";
  const hasFooterInfo = Boolean(archiveTag || archiveDesc);
  const showFooterBar = Boolean(hasFooterInfo || archiveCta);

  return (
    <section className="socials-section w-full" id={sectionId}>
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        <div className="socials-header">
          <div className="socials-header-text">
            <h2 className="section-h2" style={{ marginBottom: "0.35rem" }}>
              {heading}
            </h2>
            {subtitle ? <p className="socials-subtitle">{subtitle}</p> : null}
          </div>
        </div>

        <div className="atelier-mosaic-grid">
          {featuredCards.map((item, idx) => {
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
                fallbackImage={fallbackItems[idx]?.image || "/assets/dch-night-showroom.webp"}
              />
            );
          })}
        </div>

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
