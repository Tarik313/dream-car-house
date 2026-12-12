"use client";

import React from "react";
import Image from "next/image";
import type { PublicVisualChroniclesItem } from "@/lib/types";
import { SocialPlatformGlyph, type SocialPlatformKey } from "./SocialPlatformIcon";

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

  const platforms: {
    key: SocialPlatformKey;
    label: string;
    url: string;
    size?: number;
  }[] = [
    { key: "facebook", label: "Watch on Facebook", url: normalizeSocialUrl(item.facebook_url) },
    { key: "instagram", label: "Watch on Instagram", url: normalizeSocialUrl(item.instagram_url) },
    { key: "youtube", label: "Watch on YouTube", url: normalizeSocialUrl(item.youtube_url), size: 19 },
    { key: "tiktok", label: "Watch on TikTok", url: normalizeSocialUrl(item.tiktok_url) },
    { key: "threads", label: "Watch on Threads", url: normalizeSocialUrl(item.threads_url) },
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
                    <SocialPlatformGlyph platform={platform.key} size={platform.size || 18} />
                  </a>
                ) : (
                  <span
                    key={platform.key}
                    className={`atelier-social-icon-btn is-disabled is-${platform.key}`}
                    aria-disabled="true"
                    title={`${platform.label} (Coming soon)`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <SocialPlatformGlyph platform={platform.key} size={platform.size || 18} />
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
