"use client";

import React from "react";
import type { PublicVisualChroniclesSection, PublicVisualChroniclesItem } from "@/lib/types";
import MediaShowcaseSection from "./MediaShowcaseSection";

const DEFAULT_CHRONICLES_ITEMS: PublicVisualChroniclesItem[] = [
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

export default function VisualChronicles({
  chronicles,
  totalGalleryPhotos,
}: {
  chronicles?: PublicVisualChroniclesSection | null;
  totalGalleryPhotos?: number;
} = {}) {
  return (
    <MediaShowcaseSection
      section={chronicles}
      sectionId="socials"
      maxFeatured={5}
      defaultHeading="Media & Gallery"
      defaultTagBase="SHOWROOM ARCHIVE EDITIONS"
      defaultCtaLabel="See All Gallery & Media"
      defaultCtaUrl="/gallery"
      defaultArchiveDescription="Explore high-definition exterior profiles, handcrafted cockpits, and delivery chronicles."
      fallbackItems={chronicles?.items && chronicles.items.length > 0 ? DEFAULT_CHRONICLES_ITEMS : []}
      hideWhenUnpublished
      overrideTotalCount={totalGalleryPhotos}
    />
  );
}
