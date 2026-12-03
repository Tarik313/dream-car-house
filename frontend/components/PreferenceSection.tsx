"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Vehicle, VEHICLE_DATA } from "@/lib/showroomData";
import { PublicVehicle, PublicPreferenceSection } from "@/lib/types";
import VehicleCard from "./VehicleCard";

interface PreferenceSectionProps {
  vehicles?: (PublicVehicle | Vehicle)[];
  sectionData?: PublicPreferenceSection | null;
}

export default function PreferenceSection({
  vehicles,
  sectionData,
}: PreferenceSectionProps = {}) {
  const [activeTab, setActiveTab] = useState<"BRAND_NEW" | "PRE_OWNED" | "RECONDITIONED">("BRAND_NEW");

  const sourceCars = Array.isArray(vehicles) && vehicles.length > 0 ? vehicles : VEHICLE_DATA;

  const headingText = sectionData?.heading || "Choose per your preference";

  const brandNewCategory = sectionData?.categories?.find(
    (c) => c.category_key === "BRAND_NEW"
  );
  const reconditionedCategory = sectionData?.categories?.find(
    (c) => c.category_key === "RECONDITIONED"
  );
  const preOwnedCategory = sectionData?.categories?.find(
    (c) => c.category_key === "PRE_OWNED"
  );

  const fallbackBrandNew = VEHICLE_DATA.filter((c) => c.car_type === "BRAND_NEW");
  const fallbackReconditioned = VEHICLE_DATA.filter((c) => c.car_type === "RECONDITIONED");
  const fallbackPreOwned = VEHICLE_DATA.filter((c) => c.car_type === "PRE_OWNED");

  const autoBrandNew = sourceCars.filter((c) => c.car_type === "BRAND_NEW");
  const autoReconditioned = sourceCars.filter((c) => c.car_type === "RECONDITIONED");
  const autoPreOwned = sourceCars.filter((c) => c.car_type === "PRE_OWNED");

  const buildCategoryCars = (
    featured: (PublicVehicle | Vehicle)[] | undefined,
    autoList: (PublicVehicle | Vehicle)[],
    fallbackList: (PublicVehicle | Vehicle)[]
  ) => {
    const curated = Array.isArray(featured) ? featured : [];
    const basePool = autoList.length > 0 ? autoList : curated.length > 0 ? [] : fallbackList;
    if (curated.length === 0) return basePool;
    const curatedIds = new Set(curated.map((c) => c.id));
    return [...curated, ...basePool.filter((c) => !curatedIds.has(c.id))];
  };

  const brandNewCars = buildCategoryCars(
    brandNewCategory?.featured_vehicles,
    autoBrandNew,
    fallbackBrandNew
  );

  const reconditionedCars = buildCategoryCars(
    reconditionedCategory?.featured_vehicles,
    autoReconditioned,
    fallbackReconditioned
  );

  const preOwnedCars = buildCategoryCars(
    preOwnedCategory?.featured_vehicles,
    autoPreOwned,
    fallbackPreOwned
  );

  const currentList =
    activeTab === "BRAND_NEW"
      ? brandNewCars
      : activeTab === "RECONDITIONED"
      ? reconditionedCars
      : preOwnedCars;
  // Render up to 10 units (2 columns x 5 rows on mobile/small screens); CSS caps desktop (>=1024px) to 3 units.
  const showcaseCars = currentList.slice(0, 10);

  const brandNewLabel = brandNewCategory?.label || "Brand New";
  const reconditionedLabel = reconditionedCategory?.label || "Reconditioned";
  const preOwnedLabel = preOwnedCategory?.label || "Pre-Owned";

  return (
    <section className="preference-section w-full">
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        <div className="preference-header-wrap">
          <div>
            <h2 className="section-h2" style={{ margin: 0 }}>
              {headingText}
            </h2>
          </div>

          {/* Segment Switcher Controller (3 tabs: Brand New, Reconditioned, Pre-Owned) */}
          <div className="segment-switcher" role="tablist">
            <button
              id="tab-brand-new"
              className={`segment-btn ${activeTab === "BRAND_NEW" ? "active" : ""}`}
              onClick={() => setActiveTab("BRAND_NEW")}
              role="tab"
              aria-selected={activeTab === "BRAND_NEW"}
            >
              <span className="segment-label">{brandNewLabel}</span>
              <span className="segment-count" id="count-brand-new">
                {brandNewCars.length}
              </span>
            </button>
            <button
              id="tab-reconditioned"
              className={`segment-btn ${activeTab === "RECONDITIONED" ? "active" : ""}`}
              onClick={() => setActiveTab("RECONDITIONED")}
              role="tab"
              aria-selected={activeTab === "RECONDITIONED"}
            >
              <span className="segment-label">{reconditionedLabel}</span>
              <span className="segment-count" id="count-reconditioned">
                {reconditionedCars.length}
              </span>
            </button>
            <button
              id="tab-pre-owned"
              className={`segment-btn ${activeTab === "PRE_OWNED" ? "active" : ""}`}
              onClick={() => setActiveTab("PRE_OWNED")}
              role="tab"
              aria-selected={activeTab === "PRE_OWNED"}
            >
              <span className="segment-label">{preOwnedLabel}</span>
              <span className="segment-count" id="count-pre-owned">
                {preOwnedCars.length}
              </span>
            </button>
          </div>
        </div>

        {/* Dynamic Vehicle Showcase Grid */}
        <div id="preference-cars-grid" className="preference-showcase-grid preference-home-grid">
          {showcaseCars.map((car) => (
            <VehicleCard key={car.id} car={car} layout="grid" />
          ))}
        </div>

        {/* Bottom View All CTA */}
        <div className="preference-bottom-cta">
          <Link
            id="preference-view-all-btn"
            href={`/inventory?type=${activeTab}`}
            className="preference-all-link"
          >
            <span>
              {activeTab === "BRAND_NEW"
                ? `Explore All ${brandNewLabel} Collection (${brandNewCars.length} Units)`
                : activeTab === "RECONDITIONED"
                  ? `Explore All ${reconditionedLabel} Collection (${reconditionedCars.length} Units)`
                  : `Explore All ${preOwnedLabel} Collection (${preOwnedCars.length} Units)`}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
