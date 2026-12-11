"use client";

import React from "react";
import Image from "next/image";
import { useUI } from "@/lib/UIContext";
import type { PublicExperienceSection, PublicExperiencePillar } from "@/lib/types";

function extractYoutubeEmbedUrl(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.toLowerCase();
    let videoId = "";

    if (host.includes("youtu.be")) {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      if (parsed.searchParams.get("v")) {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        const markerIdx = parts.findIndex((seg) =>
          ["embed", "shorts", "live", "v"].includes(seg)
        );
        if (markerIdx !== -1 && parts[markerIdx + 1]) {
          videoId = parts[markerIdx + 1];
        }
      }
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    }

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
  } catch {
    return null;
  }

  return null;
}

export default function ExperiencePillars({
  experience,
}: {
  experience?: PublicExperienceSection | null;
} = {}) {
  const { openAppointmentModal, openVideoModal } = useUI();

  const title = experience?.title || "Inside Our Showrooms";

  const defaultPillars: PublicExperiencePillar[] = [
    {
      id: 1,
      pillar_number: "01",
      badge: "MAIN FLAGSHIP",
      title: "Kakrail Flagship Showroom",
      description: "18, Shaheed Captain Monsur Ali Soroni, Kakrail, Dhaka",
      image: "/assets/dch-night-showroom.webp",
      youtube_url: "",
      tags: ["Main Display Floor", "Handover Vault"],
      order: 1,
    },
    {
      id: 2,
      pillar_number: "02",
      badge: "GULSHAN AVENUE",
      title: "Gulshan Avenue Showroom",
      description: "House #07, Road #127, Gulshan Avenue, Dhaka",
      image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=85",
      youtube_url: "",
      tags: ["Executive Consultation", "VIP Coffee Bar"],
      order: 2,
    },
  ];

  // Exactly 2 showroom cards
  const rawPillars =
    experience?.pillars && experience.pillars.length > 0
      ? experience.pillars
      : defaultPillars;
  const pillars = rawPillars.slice(0, 2);

  const handleCardActivate = (pillar: PublicExperiencePillar) => {
    const embedUrl = extractYoutubeEmbedUrl(pillar.youtube_url);
    if (embedUrl) {
      openVideoModal(embedUrl);
      return;
    }
    const isGulshan = pillar.title.toLowerCase().includes("gulshan");
    const isKakrail = pillar.title.toLowerCase().includes("kakrail");
    const branchId = isGulshan ? "gulshan" : isKakrail ? "kakrail" : undefined;
    openAppointmentModal({
      branchId,
      carName: `${pillar.title} Visit`,
    });
  };

  return (
    <section className="experience-section w-full" id="experience">
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        <div className="experience-header">
          <div className="experience-header-text">
            <h2 className="experience-title">{title}</h2>
          </div>
        </div>

        {/* 2 Photographic Showroom Showcase Cards */}
        <div className="showroom-showcase-grid">
          {pillars.map((pillar) => {
            const hasVideo = Boolean(extractYoutubeEmbedUrl(pillar.youtube_url));

            return (
              <div
                key={pillar.id}
                className="showroom-photo-card"
                onClick={() => handleCardActivate(pillar)}
                role="button"
                tabIndex={0}
                aria-label={
                  hasVideo ? `Play ${pillar.title} video` : pillar.title
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardActivate(pillar);
                  }
                }}
              >
                <div className="showroom-photo-wrap">
                  <Image
                    src={pillar.image || "/assets/dch-night-showroom.webp"}
                    alt={pillar.title}
                    width={1200}
                    height={800}
                    loading="lazy"
                    unoptimized
                    className="showroom-img"
                  />
                  <div className="showroom-photo-gradient"></div>
                  {hasVideo ? (
                    <div className="showroom-play-badge" aria-hidden="true">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        style={{ marginLeft: "2px" }}
                      >
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
