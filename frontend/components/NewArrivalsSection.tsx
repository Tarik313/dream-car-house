"use client";

import React from "react";
import type { PublicVisualChroniclesSection } from "@/lib/types";
import MediaShowcaseSection from "./MediaShowcaseSection";

export default function NewArrivalsSection({
  arrivals,
}: {
  arrivals?: PublicVisualChroniclesSection | null;
} = {}) {
  return (
    <MediaShowcaseSection
      section={arrivals}
      sectionId="new-arrivals"
      maxFeatured={2}
      defaultHeading="New Arrival"
      defaultTagBase=""
      defaultCtaLabel="See All New Arrivals"
      defaultCtaUrl="/new-arrivals"
      defaultArchiveDescription=""
      hideWhenUnpublished={true}
    />
  );
}
