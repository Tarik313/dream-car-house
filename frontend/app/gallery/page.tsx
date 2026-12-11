import type { Metadata } from "next";
import GalleryClient from "./GalleryClient";
import {
  resolveSeoPageMetadata,
  getVisualChroniclesSection,
} from "@/lib/server/api";
import type { PublicVisualChroniclesItem } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return resolveSeoPageMetadata({
    key: "gallery",
    kind: "page",
    fallback: {
      title: "Showroom Media Gallery & Atelier Chronicles",
      description:
        "Explore high-definition photography and social media showcases of exotic, flagship, and rare luxury vehicles at DREAM CAR HOUSE Kakrail and Gulshan showrooms.",
      path: "/gallery/",
    },
  });
}

export default async function GalleryPage() {
  let mediaItems: PublicVisualChroniclesItem[] = [];

  try {
    const chronicles = await getVisualChroniclesSection().catch(() => null);
    const list = chronicles?.all_items?.length
      ? chronicles.all_items
      : chronicles?.items || [];
    mediaItems = list.filter((item) => Boolean(item.image));
  } catch (err) {
    console.error("[GalleryPage] Failed to fetch gallery media:", err);
  }

  return <GalleryClient initialItems={mediaItems} />;
}
