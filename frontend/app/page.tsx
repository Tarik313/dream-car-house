import type { Metadata } from "next";
import type {
  PublicHeroSlider,
  PublicVehicle,
  PublicPreferenceSection,
  PublicBrand,
  PublicExperienceSection,
  PublicVisualChroniclesSection,
} from "@/lib/types";
import Hero from "@/components/Hero";
import InventoryCarousel from "@/components/InventoryCarousel";
import PreferenceSection from "@/components/PreferenceSection";
import BrandRunway from "@/components/BrandRunway";
import ExperiencePillars from "@/components/ExperiencePillars";
import VisualChronicles from "@/components/VisualChronicles";
import {
  getHeroSlider,
  getFeaturedInventory,
  getPublicInventory,
  getPreferenceSection,
  getRunwayBrands,
  getExperienceSection,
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
  let chroniclesData: PublicVisualChroniclesSection | null = null;

  try {
    const [hero, featured, inventory, preference, brands, experience, chronicles] =
      await Promise.all([
        getHeroSlider().catch(() => null),
        getFeaturedInventory().catch(() => []),
        getPublicInventory().catch(() => ({ items: [] })),
        getPreferenceSection().catch(() => null),
        getRunwayBrands().catch(() => []),
        getExperienceSection().catch(() => null),
        getVisualChroniclesSection().catch(() => null),
      ]);
    heroData = hero;
    featuredCars = featured;
    allPublishedCars = inventory.items;
    preferenceSectionData = preference;
    runwayBrands = brands;
    experienceData = experience;
    chroniclesData = chronicles;
  } catch (error) {
    console.error("[HomePage] Failed to fetch homepage data:", error);
  }

  const carouselVehicles = featuredCars.length > 0 ? featuredCars : allPublishedCars;

  let totalGalleryPhotos =
    chroniclesData?.items?.filter((item) => Boolean(item.image)).length ?? 0;
  for (const car of allPublishedCars) {
    if (car.image) totalGalleryPhotos += 1;
    if (Array.isArray(car.images)) {
      totalGalleryPhotos += car.images.filter(
        (img) => Boolean(img.url) && img.url !== car.image
      ).length;
    }
  }

  return (
    <div id="view-home">
      {/* 1. Hero Flagship Cinema */}
      <Hero initialData={heroData} />

      {/* 2. Current Inventory Carousel */}
      <InventoryCarousel vehicles={carouselVehicles} />

      {/* 3. Studio Preference Switcher (Brand New vs Pre-Owned) */}
      <PreferenceSection
        vehicles={allPublishedCars}
        sectionData={preferenceSectionData}
      />

      {/* 4. Prestigious Automotive Marques Runway */}
      <BrandRunway brands={runwayBrands} />

      {/* 5. Inside Our Showrooms: Experience Pillars */}
      <ExperiencePillars experience={experienceData} />

      {/* 6. Showroom Atelier Visual Chronicles (Interactive 3D Flip Cards) */}
      <VisualChronicles
        chronicles={chroniclesData}
        totalGalleryPhotos={totalGalleryPhotos}
      />
    </div>
  );
}

