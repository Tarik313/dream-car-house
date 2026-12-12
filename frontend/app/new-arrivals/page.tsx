import type { Metadata } from "next";
import MediaArchiveClient from "@/components/MediaArchiveClient";
import {
  resolveSeoPageMetadata,
  getNewArrivalSection,
} from "@/lib/server/api";
import type { PublicVisualChroniclesItem } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return resolveSeoPageMetadata({
    key: "new-arrivals",
    kind: "page",
    fallback: {
      title: "New Arrival Showcase | DREAM CAR HOUSE",
      description:
        "Explore the latest luxury automotive arrivals and social spotlights at DREAM CAR HOUSE Kakrail and Gulshan showrooms.",
      path: "/new-arrivals/",
    },
  });
}

export default async function NewArrivalsPage() {
  let arrivalItems: PublicVisualChroniclesItem[] = [];
  let pageTitle = "New Arrival";

  try {
    const arrivals = await getNewArrivalSection().catch(() => null);
    if (arrivals?.heading) {
      pageTitle = arrivals.heading;
    }
    const list = arrivals?.all_items?.length
      ? arrivals.all_items
      : arrivals?.items || [];
    arrivalItems = list.filter((item) => Boolean(item.image));
  } catch (err) {
    console.error("[NewArrivalsPage] Failed to fetch new arrivals:", err);
  }

  return (
    <MediaArchiveClient
      initialItems={arrivalItems}
      pageTitle={pageTitle}
      breadcrumbLabel={pageTitle}
      counterLabel="Total Arrivals"
      emptyText="No new arrival items available yet."
    />
  );
}
