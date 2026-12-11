"use client";

import React from "react";
import Image from "next/image";
import type { PublicVisualChroniclesItem } from "@/lib/types";

interface MediaGalleryCardProps {
  item: PublicVisualChroniclesItem;
  variantClass: "tile-hero" | "tile-portrait" | "tile-tri" | "tile-gallery";
  isFlipped: boolean;
  onToggleFlip: () => void;
  fallbackImage?: string;
}

function normalizeSocialUrl(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export default function MediaGalleryCard({
  item,
  variantClass,
  isFlipped,
  onToggleFlip,
  fallbackImage = "/assets/dch-night-showroom.webp",
}: MediaGalleryCardProps) {
  const imageSrc = item.image || fallbackImage;

  const platforms = [
    {
      key: "facebook",
      label: "Watch on Facebook",
      url: normalizeSocialUrl(item.facebook_url),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      key: "instagram",
      label: "Watch on Instagram",
      url: normalizeSocialUrl(item.instagram_url),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      key: "youtube",
      label: "Watch on YouTube",
      url: normalizeSocialUrl(item.youtube_url),
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      key: "tiktok",
      label: "Watch on TikTok",
      url: normalizeSocialUrl(item.tiktok_url),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
        </svg>
      ),
    },
    {
      key: "threads",
      label: "Watch on Threads",
      url: normalizeSocialUrl(item.threads_url),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12a7 7 0 1 0-2.05 4.95" />
          <path d="M16 12a4 4 0 1 0-4 4c2.2 0 4-1.2 4-4v-1a3 3 0 0 0-6 0" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className={`atelier-flip-card ${variantClass} group ${isFlipped ? "is-flipped" : ""}`}
      onClick={onToggleFlip}
      role="button"
      tabIndex={0}
      aria-label={item.title}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleFlip();
        }
      }}
    >
      <div className="atelier-flip-inner">
        {/* Front Face: Pure Clean Photography (No badge text overlay) */}
        <div className="atelier-flip-front">
          <Image
            src={imageSrc}
            alt={item.front_alt || item.title}
            width={1200}
            height={800}
            loading="lazy"
            unoptimized
          />
          <div className="atelier-front-overlay"></div>
        </div>

        {/* Back Face: Title + Watch More + 5 Social Platform Icons */}
        <div className="atelier-flip-back atelier-flip-back-clean">
          <div className="atelier-back-social-stage">
            <h3 className="atelier-back-title atelier-back-title-centered">
              {item.title}
            </h3>

            <div className="atelier-watch-divider" aria-hidden="true" />

            <span className="atelier-watch-label">WATCH MORE</span>

            <div className="atelier-social-links-row">
              {platforms.map((platform) =>
                platform.url ? (
                  <a
                    key={platform.key}
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`atelier-social-icon-btn is-active is-${platform.key}`}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={platform.label}
                    title={platform.label}
                  >
                    {platform.icon}
                  </a>
                ) : (
                  <span
                    key={platform.key}
                    className={`atelier-social-icon-btn is-disabled is-${platform.key}`}
                    aria-disabled="true"
                    title={`${platform.label} (Coming soon)`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {platform.icon}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
