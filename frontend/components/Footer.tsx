"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { SHOWROOM_BRANCHES } from "@/lib/showroomData";
import { useUI } from "@/lib/UIContext";
import type { PublicSiteSettings, PublicShowroomBranch } from "@/lib/types";
import { parseShowroomHours } from "@/lib/utils/openingHours";

export default function Footer({
  settings,
  branches,
}: {
  settings?: PublicSiteSettings;
  branches?: PublicShowroomBranch[];
} = {}) {
  const { openCompareModal } = useUI();
  const [activeBranch, setActiveBranch] = useState<"kakrail" | "gulshan">("kakrail");

  // Fallback branch config
  const kakrailBranch =
    branches?.find(
      (b) =>
        b.branch_id?.toLowerCase() === "kakrail" ||
        b.id === 1 ||
        b.name?.toLowerCase().includes("kakrail")
    ) || SHOWROOM_BRANCHES["kakrail"];

  const gulshanBranch =
    branches?.find(
      (b) =>
        b.branch_id?.toLowerCase() === "gulshan" ||
        b.id === 2 ||
        b.name?.toLowerCase().includes("gulshan")
    ) || SHOWROOM_BRANCHES["gulshan"];

  const currentBranch = activeBranch === "kakrail" ? kakrailBranch : gulshanBranch;

  const hotline = settings?.hotline || "01615-121312";
  const email = settings?.email || "dreamcarhouse101@gmail.com";
  const hours =
    (currentBranch && currentBranch.hours ? currentBranch.hours : null) ||
    (activeBranch === "gulshan"
      ? "Sat – Fri : 10:00 AM – 10:00 PM"
      : settings?.opening_hours_text || "Sat – Fri : 10:00 AM – 11:00 PM");
  const hoursMatch = hours.match(/\(([^)]+)\)/);
  const mainHours = hoursMatch ? hours.replace(/\s*\([^)]*\)/g, "").trim() : hours;
  const subHours = hoursMatch ? hoursMatch[0] : "";
  const tagline = settings?.footer_tagline || "Where Extraordinary Dreams Meet The Road";
  const footerLogoNight =
    settings?.logo_footer ||
    settings?.logo ||
    "/assets/dch-logo.webp";
  const footerLogoDay =
    settings?.logo_footer_light ||
    settings?.logo_light ||
    footerLogoNight;
  const fbUrl = settings?.social_media?.facebook || "https://facebook.com";
  const igUrl = settings?.social_media?.instagram || "https://instagram.com";
  const ytUrl = settings?.social_media?.youtube || "https://youtube.com";

  const ctaTitle = settings?.footer_cta_title || "Your dream car is one message away.";
  const ctaBtnText = settings?.footer_cta_btn_text || "Chat on WhatsApp";

  const renderCtaTitle = () => {
    const match = ctaTitle.match(/\b(one\s+(?:message|step|call|click|visit|touch|tap)|[a-z]+\s+step)\b/i);
    if (match && typeof match.index === "number") {
      const idx = match.index;
      const matched = match[0];
      const before = ctaTitle.slice(0, idx);
      const after = ctaTitle.slice(idx + matched.length);
      return (
        <>
          {before}
          <em className="footer-cta-em">{matched}</em>
          {after}
        </>
      );
    }
    return ctaTitle;
  };

  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const evaluate = () => {
      const parsed = parseShowroomHours(hours);
      setIsOpen(parsed.isOpen);
    };
    evaluate();
    const interval = setInterval(evaluate, 30000);
    return () => clearInterval(interval);
  }, [hours]);

  // WhatsApp configuration
  const rawWa = settings?.whatsapp || settings?.social_media?.whatsapp || hotline;
  const waClean = rawWa.replace(/[^0-9]/g, "");
  let waNumber = waClean;
  if (waNumber.startsWith("0")) {
    waNumber = "88" + waNumber;
  } else if (!waNumber.startsWith("880") && waNumber.length === 10) {
    waNumber = "880" + waNumber;
  }
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        "Hello DREAM CAR HOUSE VIP Concierge, I would like to inquire about your luxury vehicle collection."
      )}`
    : "https://wa.me/8801615121312";

  return (
    <footer className="site-footer" id="contact">
      <div className="luxury-container px-4 sm:px-6 lg:px-8">
        {/* Dream Car House Bespoke Luxury Call-to-Action Banner */}
        <div className="footer-cta-banner">
          <div className="footer-cta-text-wrap">
            <h2 className="footer-cta-title">
              {renderCtaTitle()}
            </h2>
          </div>

          <div className="footer-cta-actions">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-cta-btn-wa"
              aria-label={ctaBtnText}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>{ctaBtnText}</span>
            </a>

            <a
              href={`tel:${hotline.replace(/[^0-9]/g, "")}`}
              className="footer-cta-btn-phone"
              aria-label="Call Us"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>Call Us</span>
            </a>
          </div>
        </div>

        {/* Main 3-Column Architecture: Col 1 (Map/Logo) | Col 2 (Discovery) | Col 3 (Direct Inquiries) */}
        <div className="footer-grid-3col">
          {/* Col 1 (Left): Brand Logo, Tagline & Showroom Black Map */}
          <div className="footer-col-map">
            <div className="footer-brand-head">
              <Link href="/" aria-label="DREAM CAR HOUSE Homepage" className="footer-logo-link">
                {/* Night Mode Footer Logo (Default / Dark Theme) */}
                <Image
                  src={footerLogoNight}
                  alt="DREAM CAR HOUSE Logo"
                  width={1020}
                  height={350}
                  className="footer-brand-logo-img footer-logo-dark"
                  unoptimized
                />
                {/* Day Mode Footer Logo (Light Theme) */}
                <Image
                  src={footerLogoDay}
                  alt="DREAM CAR HOUSE Logo"
                  width={1020}
                  height={350}
                  className="footer-brand-logo-img footer-logo-light"
                  unoptimized
                />
              </Link>
              <p className="footer-brand-tagline">{tagline}</p>
            </div>

            {/* Showroom Map Tabs (Kakrail Showroom & Gulshan Showroom - No Flagship text) */}
            <div className="footer-branch-tabs">
              <button
                type="button"
                className={`footer-branch-tab ${activeBranch === "kakrail" ? "active" : ""}`}
                onClick={() => setActiveBranch("kakrail")}
              >
                Kakrail Showroom
              </button>
              <button
                type="button"
                className={`footer-branch-tab ${activeBranch === "gulshan" ? "active" : ""}`}
                onClick={() => setActiveBranch("gulshan")}
              >
                Gulshan Showroom
              </button>
            </div>

            {/* Beg Autos Style Black Map with Prominent Red Location Marker */}
            <div className="map-embed-wrapper-modern">
              <iframe
                src={
                  currentBranch?.embed_map ||
                  (activeBranch === "kakrail"
                    ? "https://maps.google.com/maps?width=600&height=400&hl=en&q=Dream%20Car%20House%20Kakrail%20Dhaka&t=&z=15&ie=UTF8&iwloc=B&output=embed"
                    : "https://maps.google.com/maps?width=600&height=400&hl=en&q=Dream%20Car%20House%20Gulshan%20Dhaka&t=&z=15&ie=UTF8&iwloc=B&output=embed")
                }
                loading="lazy"
                title={`DREAM CAR HOUSE Showroom Location - ${currentBranch.name}`}
                allowFullScreen
              />
              <div className="map-glow-border"></div>

              {/* Prominent Red Pin Marker Sign */}
              <div className="map-red-marker-overlay">
                <span className="map-marker-pulse"></span>
                <div className="map-marker-pin">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#ef4444">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                    <circle cx="12" cy="9" r="2.8" fill="#ffffff" />
                  </svg>
                </div>
                <span className="map-marker-label">
                  DREAM CAR HOUSE • {activeBranch === "kakrail" ? "Kakrail" : "Gulshan"}
                </span>
              </div>
            </div>

            <div className="map-actions-row">
              <a
                href={
                  currentBranch?.map_link ||
                  (activeBranch === "kakrail"
                    ? "https://maps.google.com/?q=Dream+Car+House+Kakrail+Dhaka"
                    : "https://maps.google.com/?q=Dream+Car+House+Gulshan+Dhaka")
                }
                target="_blank"
                rel="noopener noreferrer"
                className="map-directions-btn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                <span>Get Live Directions</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2 (Middle): Discovery (Shifted gracefully right) */}
          <div className="footer-col-links footer-col-discovery">
            <h3 className="footer-heading">Discovery</h3>
            <ul className="footer-shortcut-list">
              <li>
                <Link href="/">
                  <span className="shortcut-arrow">›</span> Home
                </Link>
              </li>
              <li>
                <Link href="/inventory/" prefetch={true}>
                  <span className="shortcut-arrow">›</span> Inventory
                </Link>
              </li>
              <li>
                <Link href="/gallery/" prefetch={true}>
                  <span className="shortcut-arrow">›</span> Gallery & Media
                </Link>
              </li>
              <li>
                <Link href="/about/" prefetch={true}>
                  <span className="shortcut-arrow">›</span> About Us
                </Link>
              </li>
              <li>
                <Link href="/contact/" prefetch={true}>
                  <span className="shortcut-arrow">›</span> Contact
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCompareModal}
                  className="footer-compare-btn"
                >
                  <span className="shortcut-arrow">›</span> Compare Cars
                </button>
              </li>
              <li>
                <Link href="/sell/" prefetch={true}>
                  <span className="shortcut-arrow">›</span> Sell Your Car
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 (Right): Inquiries & Minimal Social Media Circles */}
          <div className="footer-col-contact">
            <h3 className="footer-heading">Inquiries</h3>

            <div className="footer-contact-clean-wrap">
              {/* Hotline Item */}
              <div className="contact-clean-item">
                <div className="contact-clean-icon text-amber-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <div className="contact-clean-body">
                  <a href={`tel:${hotline.replace(/[^0-9]/g, "")}`} className="contact-clean-val">
                    {hotline}
                  </a>
                </div>
              </div>

              {/* Email Item */}
              <div className="contact-clean-item">
                <div className="contact-clean-icon text-amber-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div className="contact-clean-body">
                  <a href={`mailto:${email}`} className="contact-clean-val">
                    {email}
                  </a>
                </div>
              </div>

              {/* Showroom Hours & Status */}
              <div className="contact-clean-item">
                <div className="contact-clean-icon text-emerald-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="contact-clean-body">
                  <div className="contact-clean-val hours-val">
                    <span>{mainHours}</span>
                    {subHours ? <span className="hours-subtext">{subHours}</span> : null}
                    <span className={`status-open-pill ${isOpen ? "open" : "closed"}`}>
                      {isOpen ? "Showroom Open" : "Showroom Closed"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Official Social Media Marque Icons (Minimal Glass Circles on the Right) */}
            <div className="footer-social-icons-row" aria-label="Social Media Links">
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dream Car House on Facebook"
                title="Facebook"
                className="social-icon-circle social-fb"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dream Car House on Instagram"
                title="Instagram"
                className="social-icon-circle social-ig"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              <a
                href={ytUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dream Car House on YouTube"
                title="YouTube"
                className="social-icon-circle social-yt"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Clean Luxury Bottom Copyright Bar (Plain Back to Top link replaced by Floating Supercar) */}
        <div className="footer-bottom-modern">
          <div className="footer-copy-text">
            © {new Date().getFullYear()} <strong>DREAM CAR HOUSE</strong>. All rights reserved.
            <span className="agency-credit-sep">•</span>
            <span className="agency-credit">
              Crafted by{" "}
              <a
                href="https://terrafusionz.com"
                target="_blank"
                rel="noopener noreferrer"
                className="agency-credit-link"
              >
                Terra Fusion
              </a>
            </span>
          </div>
          <div className="footer-sub-links">
            <span className="footer-sub-label">Confidential Private Concierge Advisory</span>
            <span className="sep">•</span>
            <Link href="/about/" prefetch={true} className="footer-sub-link">
              Showroom Heritage
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
