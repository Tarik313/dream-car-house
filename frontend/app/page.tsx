import type { Metadata } from "next";
import type {
  PublicHeroSlider,
  PublicVehicle,
  PublicPreferenceSection,
  PublicBrand,
  PublicExperienceSection,
  PublicVisualChroniclesSection,
  PublicSiteSettings,
} from "@/lib/types";
import Hero from "@/components/Hero";
import InventoryCarousel from "@/components/InventoryCarousel";
import PreferenceSection from "@/components/PreferenceSection";
import BrandRunway from "@/components/BrandRunway";
import ExperiencePillars from "@/components/ExperiencePillars";
import NewArrivalsSection from "@/components/NewArrivalsSection";
import VisualChronicles from "@/components/VisualChronicles";
import {
  getHeroSlider,
  getFeaturedInventory,
  getPublicInventory,
  getPreferenceSection,
  getRunwayBrands,
  getExperienceSection,
  getNewArrivalSection,
  getVisualChroniclesSection,
  getPageSEO,
  getSiteSettings,
  defaultSiteSettings,
  buildMetadataFromSEO,
} from "@/lib/server/api";
import { buildCleanPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [hero, seo, settings] = await Promise.all([
    getHeroSlider().catch(() => null),
    getPageSEO("home").catch(() => null),
    getSiteSettings().catch(() => defaultSiteSettings),
  ]);

  const fallbackTitle = hero?.heading
    ? hero.heading
    : "The Pinnacle of Luxury Automobiles";
  const description =
    "Explore luxury cars in Bangladesh with DREAM CAR HOUSE. Browse our exclusive range of brand new, reconditioned, and pre-owned premium vehicles in Kakrail and Gulshan, Dhaka.";
  const ogDescription =
    "Experience dedicated automotive advisory across our Kakrail and Gulshan showrooms.";

  const fallback = buildCleanPageMetadata({
    title: fallbackTitle,
    description,
    ogTitle: fallbackTitle,
    ogDescription,
    ogImage: "/assets/dch-og-preview.jpg",
    twitterTitle: fallbackTitle,
    twitterDescription: ogDescription,
    path: "/",
    settings,
  });

  return buildMetadataFromSEO(seo, fallback, settings);
}

export default async function HomePage() {
  let heroData: PublicHeroSlider | null = null;
  let featuredCars: PublicVehicle[] = [];
  let allPublishedCars: PublicVehicle[] = [];
  let preferenceSectionData: PublicPreferenceSection | null = null;
  let runwayBrands: PublicBrand[] = [];
  let experienceData: PublicExperienceSection | null = null;
  let newArrivalsData: PublicVisualChroniclesSection | null = null;
  let chroniclesData: PublicVisualChroniclesSection | null = null;
  let siteSettingsData: PublicSiteSettings = defaultSiteSettings;

  try {
    const [hero, featured, inventory, preference, brands, experience, newArrivals, chronicles, siteSettings] =
      await Promise.all([
        getHeroSlider().catch(() => null),
        getFeaturedInventory().catch(() => []),
        getPublicInventory().catch(() => ({ items: [] })),
        getPreferenceSection().catch(() => null),
        getRunwayBrands().catch(() => []),
        getExperienceSection().catch(() => null),
        getNewArrivalSection().catch(() => null),
        getVisualChroniclesSection().catch(() => null),
        getSiteSettings().catch(() => defaultSiteSettings),
      ]);
    heroData = hero;
    featuredCars = featured;
    allPublishedCars = inventory.items;
    preferenceSectionData = preference;
    runwayBrands = brands;
    experienceData = experience;
    newArrivalsData = newArrivals;
    chroniclesData = chronicles;
    siteSettingsData = siteSettings || defaultSiteSettings;
  } catch (error) {
    console.error("[HomePage] Failed to fetch homepage data:", error);
  }

  const carouselVehicles = featuredCars.length > 0 ? featuredCars : allPublishedCars;

  const totalGalleryPhotos =
    typeof chroniclesData?.total_count === "number" && chroniclesData.total_count > 0
      ? chroniclesData.total_count
      : chroniclesData?.all_items?.length || chroniclesData?.items?.length || 0;

  return (
    <div id="view-home">
      {/* 1. Hero Flagship Cinema */}
      <Hero initialData={heroData} />

      {/* 2. Prestigious Automotive Marques Runway (Directly Below Hero) */}
      <BrandRunway
        brands={runwayBrands}
        heading={siteSettingsData.brand_runway_title}
      />

      {/* 3. Current Inventory Carousel */}
      {carouselVehicles.length > 0 && <InventoryCarousel vehicles={carouselVehicles} />}

      {/* 4. Studio Preference Switcher (Brand New vs Pre-Owned) */}
      {allPublishedCars.length > 0 && (
        <PreferenceSection
          vehicles={allPublishedCars}
          sectionData={preferenceSectionData}
        />
      )}

      {/* 5. Inside Our Showrooms: Experience Pillars */}
      <ExperiencePillars experience={experienceData} />

      {/* 6. New Arrival Showcase (2 Featured Cards, Identical Design Above Media & Gallery) */}
      <NewArrivalsSection arrivals={newArrivalsData} />

      {/* 7. Showroom Atelier Media & Gallery (5 Featured Cards) */}
      <VisualChronicles
        chronicles={chroniclesData}
        totalGalleryPhotos={totalGalleryPhotos}
      />
    </div>
  );
}

