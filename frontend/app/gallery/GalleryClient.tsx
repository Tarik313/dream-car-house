"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PublicVisualChroniclesItem } from "@/lib/types";
import { useUI } from "@/lib/UIContext";
import MediaGalleryCard from "@/components/MediaGalleryCard";

export default function GalleryClient({
  initialItems = [],
}: {
  initialItems?: PublicVisualChroniclesItem[];
} = {}) {
  const { openAppointmentModal } = useUI();
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const toggleFlip = (id: number) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="inventory-page-wrap max-w-7xl">
      {/* Gallery Page Header */}
      <div className="gallery-page-header">
        <div className="gallery-breadcrumb-row">
          <Link href="/" className="gallery-back-btn">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Return to Home</span>
          </Link>
          <span className="gallery-breadcrumb-sep">/</span>
          <span className="gallery-breadcrumb-current">Media &amp; Gallery</span>
        </div>

        <div className="gallery-header-main">
          <div>
            <div className="gallery-eyebrow">
              <span className="experience-pulse-dot"></span>
              <span>SHOWROOM MEDIA ARCHIVE</span>
            </div>
            <h1 className="gallery-hero-title">Media &amp; Gallery</h1>
            <p className="gallery-hero-desc">
              Curated automotive spotlights and social media features from our Kakrail &amp; Gulshan showrooms.
            </p>
          </div>

          <div className="gallery-stats-counter">
            <span className="gallery-counter-num" id="gallery-counter-badge">
              {initialItems.length}
            </span>
            <span className="gallery-counter-label">Total Media</span>
          </div>
        </div>
      </div>

      {/* Unified Flip Cards Grid (Identical A to Z to Homepage Media & Gallery) */}
      <div id="gallery-grid" className="gallery-grid-layout">
        {initialItems.length === 0 ? (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "4rem 1rem",
              color: "#9ca3af",
            }}
          >
            No media items available yet.
          </div>
        ) : (
          initialItems.map((item, idx) => (
            <MediaGalleryCard
              key={item.id || idx + 1}
              item={item}
              variantClass="tile-gallery"
              isFlipped={!!flippedCards[item.id || idx + 1]}
              onToggleFlip={() => toggleFlip(item.id || idx + 1)}
            />
          ))
        )}
      </div>

      {/* Bottom Studio Invitation Banner */}
      <div className="gallery-invitation-banner">
        <div className="gallery-invite-text">
          <h3 className="gallery-invite-title">Experience These Masterpieces In Person</h3>
          <p className="gallery-invite-desc">
            Private viewings, mechanical diagnostic inspections, and trade-in valuations
            available daily across our Kakrail and Gulshan showrooms.
          </p>
        </div>
        <div className="gallery-invite-actions">
          <button
            type="button"
            className="consult-primary-btn"
            onClick={() => openAppointmentModal()}
          >
            <span>Schedule Private Viewing</span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
          <Link href="/inventory" className="gallery-btn-secondary">
            <span>Browse Available Inventory →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
