"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PublicVisualChroniclesItem } from "@/lib/types";
import { useUI } from "@/lib/UIContext";
import MediaGalleryCard from "@/components/MediaGalleryCard";

interface MediaArchiveClientProps {
  initialItems?: PublicVisualChroniclesItem[];
  pageTitle?: string;
  breadcrumbLabel?: string;
  counterLabel?: string;
  emptyText?: string;
}

export default function MediaArchiveClient({
  initialItems = [],
  pageTitle = "Media & Gallery",
  breadcrumbLabel = "Media & Gallery",
  counterLabel = "Total Media",
  emptyText = "No media items available yet.",
}: MediaArchiveClientProps) {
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
          <span className="gallery-breadcrumb-current">{breadcrumbLabel}</span>
        </div>

        <div className="gallery-header-main">
          <div>
            <h1 className="gallery-hero-title">{pageTitle}</h1>
          </div>

          <div className="gallery-stats-counter">
            <span className="gallery-counter-num" id="gallery-counter-badge">
              {initialItems.length}
            </span>
            <span className="gallery-counter-label">{counterLabel}</span>
          </div>
        </div>
      </div>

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
            {emptyText}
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

      <div className="gallery-invitation-banner">
        <div className="gallery-invite-text">
          <h3 className="gallery-invite-title">Experience These Masterpieces In Person</h3>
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
