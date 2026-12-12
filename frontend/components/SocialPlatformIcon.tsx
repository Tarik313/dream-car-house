"use client";

import React from "react";
import type { PublicSocialMedia } from "@/lib/types";

export type SocialPlatformKey =
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "threads";

export const SOCIAL_PLATFORM_META: {
  key: SocialPlatformKey;
  label: string;
  footerClass: string;
  fallbackUrl: string;
}[] = [
  {
    key: "facebook",
    label: "Facebook",
    footerClass: "social-fb",
    fallbackUrl: "https://facebook.com",
  },
  {
    key: "instagram",
    label: "Instagram",
    footerClass: "social-ig",
    fallbackUrl: "https://instagram.com",
  },
  {
    key: "youtube",
    label: "YouTube",
    footerClass: "social-yt",
    fallbackUrl: "https://youtube.com",
  },
  {
    key: "tiktok",
    label: "TikTok",
    footerClass: "social-tt",
    fallbackUrl: "https://tiktok.com",
  },
  {
    key: "threads",
    label: "Threads",
    footerClass: "social-th",
    fallbackUrl: "https://threads.net",
  },
];

export function resolveSiteSocialLinks(social?: PublicSocialMedia | null) {
  return SOCIAL_PLATFORM_META.map((meta) => {
    const raw = social?.[meta.key];
    const url = raw && raw.trim() ? raw.trim() : meta.fallbackUrl;
    return { ...meta, url };
  });
}

export function SocialPlatformGlyph({
  platform,
  size = 18,
}: {
  platform: SocialPlatformKey;
  size?: number;
}) {
  switch (platform) {
    case "facebook":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="#ffffff"
          aria-hidden="true"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );

    case "instagram":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );

    case "youtube":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="#ffffff"
          aria-hidden="true"
        >
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );

    case "tiktok":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <g transform="translate(-0.7, -0.5)">
            <path
              fill="#25F4EE"
              d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z"
            />
          </g>
          <g transform="translate(0.7, 0.5)">
            <path
              fill="#FE2C55"
              d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z"
            />
          </g>
          <path
            fill="#ffffff"
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z"
          />
        </svg>
      );

    case "threads":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12a7 7 0 1 0-2.05 4.95" />
          <path d="M16 12a4 4 0 1 0-4 4c2.2 0 4-1.2 4-4v-1a3 3 0 0 0-6 0" />
        </svg>
      );
  }
}
