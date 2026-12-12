"use client";

import React from "react";
import type { PublicVisualChroniclesItem } from "@/lib/types";
import MediaArchiveClient from "@/components/MediaArchiveClient";

export default function GalleryClient({
  initialItems = [],
}: {
  initialItems?: PublicVisualChroniclesItem[];
} = {}) {
  return (
    <MediaArchiveClient
      initialItems={initialItems}
      pageTitle="Media & Gallery"
      breadcrumbLabel="Media & Gallery"
      counterLabel="Total Media"
      emptyText="No media items available yet."
    />
  );
}
