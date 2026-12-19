# Dream Car House — Client Work Log (Starting 2026-12-11)

This log tracks every task and update implemented from **2026-12-11 (19:38 BST)** onward so an accurate, copy-paste-ready summary can be shared with the client anytime.

---

## 2026-12-11
1. **EMI Calculator Alignment with WhatsApp/Pricing Card (`350px`) & Full Responsive Polish**
   - **What was done:**
     - Restored the desktop `.dch-story-financing-grid` right column width to `350px` (`minmax(0, 1fr) 350px`, matching the `350px` Pricing/WhatsApp sidebar directly above it) while keeping `Description` wide with its `9rem` left heading rail and the 3 EMI summary amounts stacked vertically.
     - Added responsive safeguards (`min-width: 0; flex: 1;` on `.dch-calc-number-input`, `flex-wrap: wrap` on `.dch-calc-label-row`, and compact `1rem` card padding on `<= 480px` mobile) alongside clean stacking at `<= 1024px`.
     - Preserved all Day Mode (`[data-theme="light"]`) legibility/contrast improvements and Night Mode (`#000000`) styling without affecting any other sections.
   - **Files:** `frontend/app/dream-car-house.css`

2. **Media & Gallery (Visual Chronicles) — 5-Card Equal Top Row (`6 + 6` Columns)**
   - **What was done:**
     - Kept all 5 cards in the homepage Media & Gallery (`Visual Chronicles`) grid (`2` top cards + `3` bottom cards).
     - Updated the 12-column desktop grid so Card 1 and Card 2 are strictly equal width (`grid-column: span 6` + `grid-column: span 6`, same `520px` height) instead of `7 + 5`, with Cards 3, 4, and 5 below at `span 4` each (`4 + 4 + 4`).
     - Updated Tablet (`640px`–`1023px`) 6-column grid to `span 3 + span 3` for Card 1 and Card 2 (`span 2` × 3 below) and kept single-column stacking on Mobile (`<= 639px`).
   - **Files:** `frontend/app/dream-car-house.css`, `frontend/components/VisualChronicles.tsx`

3. **Remove `19+ Curated Masterpieces` Badge & Make Gallery Photo Counts 100% Dynamic**
   - **What was done:**
     - Removed the top-right `19+ / Curated Masterpieces` stats badge from the homepage `Media & Gallery` (`VisualChronicles`) section and dashboard form.
     - Replaced all static `19+` strings in both the footer archive tag and `"See All Gallery & Media"` CTA button with the live dynamic photo count calculated directly from active Visual Chronicles items and published inventory images (`totalGalleryPhotos`, matching `/gallery`'s live photo count).
     - Cleaned static `19+` strings from database record, seed command, and dashboard placeholders.
   - **Files:** `frontend/app/page.tsx`, `frontend/components/VisualChronicles.tsx`, `dashboard/app/workspace/content/visual-chronicles/chronicles-client.tsx`, `backend/apps/home/management/commands/seed_chronicles_sanctuary.py`

4. **Showrooms Section ("Inside Our Showrooms") — Side-by-Side Image Upload + Click-to-Play YouTube Video Support**
   - **What was done:**
     - **Backend:** Added `youtube_url` field & migration (`0043_experiencepillar_youtube_url.py`) to `ExperiencePillar`, exposed it in both public & management serializers, and fixed a bug in `ExperiencePillarManagementSerializer.validate_image` where a missing `return value` prevented uploaded images from saving.
     - **Dashboard (`/workspace/content/experience`):** Renamed sidebar item & added a Workspace Overview card labeled `"Inside Our Showrooms"` so it is immediately easy to find. Rebuilt the management page cleanly using the dashboard's native UI styling with a side-by-side layout for both Showroom cards, drag-and-drop/click photo upload with instant `16:10` preview, live YouTube link validator + `"Test Video"` preview, single/batch save buttons, and automatic homepage cache revalidation.
     - **Frontend:** Updated `ExperiencePillars` and `getExperienceSection()` (allowing 2+ active pillars) so clicking either Showroom photo launches its linked YouTube video directly inside the cinema video modal (`openVideoModal`), with a clean centered play button indicator when a video link is configured.
   - **Files:** `backend/apps/home/models/experience_model.py`, `backend/apps/home/migrations/0043_experiencepillar_youtube_url.py`, `backend/apps/home/serializers.py`, `backend/apps/dashboard_api/serializers.py`, `backend/apps/dashboard_api/views.py`, `frontend/components/ExperiencePillars.tsx`, `frontend/app/dream-car-house.css`, `frontend/lib/types.ts`, `frontend/lib/server/api.ts`, `dashboard/lib/navigation.ts`, `dashboard/app/workspace/page.tsx`, `dashboard/lib/types.ts`, `dashboard/app/actions/consultation_experience.ts`, `dashboard/app/workspace/content/experience/page.tsx`, `dashboard/app/workspace/content/experience/experience-client.tsx`

5. **Fix `Show on Homepage` Toggle for Showrooms Section**
   - **What was done:**
     - Removed static `defaultPillars` fallback rendering from `ExperiencePillars.tsx` when the section is unpublished (`experience === null`), so turning OFF `Show on Homepage` genuinely hides the Showrooms section instead of showing fallback dummy images.
     - Updated the `Show on Homepage` switch in `/workspace/content/experience` to auto-save and immediately update the homepage live.
   - **Files:** `frontend/components/ExperiencePillars.tsx`, `dashboard/app/workspace/content/experience/experience-client.tsx`

6. **Media & Gallery Unified Card Redesign, 5 Social Platform Links, 5 Featured Toggle & `/gallery` Sync**
   - **What was done:**
     - **Card Design (Identical A-to-Z on Homepage & `/gallery`):** Created shared `MediaGalleryCard` component: clean full-bleed photo on the front with zero floating text badges; on hover/flip back displays only the **Card Title**, **WATCH MORE** label, and **5 circular platform icons (Facebook, Instagram, YouTube, TikTok, Threads)**—removed description paragraphs, top back pills (`First-Class Commission`, `Grand Tourer`), index numbers, and `Explore Available Inventory` / `View Media Spotlight` buttons.
     - **Backend & Migration (`0044_visualchronicles_social_featured`):** Added `is_featured`, `facebook_url`, `instagram_url`, `youtube_url`, `tiktok_url`, `threads_url` fields on `VisualChroniclesItem`, auto-marked the initial 5 cards as featured, enforced max 5 featured items in serializer validation, and returned `all_items` + `total_count` cleanly.
     - **Dashboard (`/workspace/content/visual-chronicles` -> "Media & Gallery"):** Renamed sidebar & Workspace overview card to `"Media & Gallery"`, rebuilt the page in clean native enterprise styling with drag-and-drop photo upload, all 5 social platform URL fields, one-click `Feature on Homepage (5/5)` toggle per card (rest appear in `/gallery`), and automatic frontend revalidation on `/` and `/gallery/`.
   - **Files:** `backend/apps/home/models/visual_chronicles_model.py`, `backend/apps/home/migrations/0044_visualchronicles_social_featured.py`, `backend/apps/home/serializers.py`, `backend/apps/dashboard_api/serializers.py`, `frontend/components/MediaGalleryCard.tsx`, `frontend/components/VisualChronicles.tsx`, `frontend/app/page.tsx`, `frontend/app/gallery/page.tsx`, `frontend/app/gallery/GalleryClient.tsx`, `frontend/app/dream-car-house.css`, `frontend/lib/types.ts`, `frontend/lib/server/api.ts`, `dashboard/lib/navigation.ts`, `dashboard/app/workspace/page.tsx`, `dashboard/lib/types.ts`, `dashboard/app/actions/chronicles_sanctuary.ts`, `dashboard/app/workspace/content/visual-chronicles/page.tsx`, `dashboard/app/workspace/content/visual-chronicles/chronicles-client.tsx`





7. **Clean Up `/gallery` Header & Bottom Banner Copy**
   - **What was done:**
     - Removed `SHOWROOM MEDIA ARCHIVE` eyebrow badge, `Curated automotive spotlights and social media features from our Kakrail & Gulshan showrooms.` subtitle, and `Private viewings, mechanical diagnostic inspections, and trade-in valuations available daily across our Kakrail and Gulshan showrooms.` paragraph from `/gallery` (`GalleryClient.tsx`), and zeroed bottom title margins for balanced alignment.
   - **Files:** `frontend/app/gallery/GalleryClient.tsx`, `frontend/app/dream-car-house.css`
8. **Unified Responsive Inventory & Category Grids Across Mobile, Tablet/iPad, and Desktop**
   - **What was done:**
     - Replaced the legacy portrait `.inventory-card-box` markup inside `InventoryClient.tsx` (`/inventory/` and `/cars/`) with the shared `VehicleCard` component (`layout="grid"`), matching the Homepage `"Choose per your preference"` card layout across every listing route (`/inventory/`, `/cars/`, `/cars/brand-new/`, `/cars/reconditioned/`, `/cars/pre-owned/`, `/byd-cars/`, `/cars/brand/[brandSlug]/`, and detail page similar vehicles).
     - Unified `.cars-grid-layout` and `.preference-showcase-grid` in `dream-car-house.css` to use identical device breakpoints: 2 compact columns (`gap: 0.5rem`, compact typography/specs/WhatsApp button) on Mobile (`<= 639px`), 2 columns (`gap: 1.5rem`) on Tablet/iPad (`640px–1023px`), and 3 columns (`gap: 1.75rem`) on Desktop (`>= 1024px`) while still displaying all matching inventory items.
   - **Files:** `frontend/app/inventory/InventoryClient.tsx`, `frontend/app/dream-car-house.css`
9. **Fix Dashboard & Homepage Persistence for Cleared Media & Gallery Footer Fields**
   - **What was done:**
     - **Backend (`0045_visualchroniclessection_blank_footer`):** Added `blank=True` to `VisualChroniclesSection` footer fields (`archive_tag`, `archive_description`, `archive_cta_label`, `archive_cta_url`, `stats_number`, `stats_label`) and `allow_blank=True` in `VisualChroniclesSectionManagementSerializer`.
     - **Dashboard (`chronicles_sanctuary.ts` & `chronicles-client.tsx`):** Updated `updateVisualChroniclesSectionAction` to submit JSON instead of multipart `FormData`, replaced `||` fallbacks with nullish coalescing (`??`) so empty fields stay blank after page reload, and synced form inputs directly from saved API responses.
     - **Frontend (`VisualChronicles.tsx` & `dream-car-house.css`):** Stopped forcing hardcoded default footer texts (`SHOWROOM ARCHIVE EDITIONS`, `Explore high-definition...`) when the database record intentionally stores empty strings; hides `.media-live-status` / `.media-footer-desc` individually when cleared, and cleanly centers the `See All Gallery & Media` CTA button when both footer text fields are empty.
   - **Files:** `backend/apps/home/models/visual_chronicles_model.py`, `backend/apps/home/migrations/0045_visualchroniclessection_blank_footer.py`, `backend/apps/dashboard_api/serializers.py`, `dashboard/app/actions/chronicles_sanctuary.ts`, `dashboard/app/workspace/content/visual-chronicles/chronicles-client.tsx`, `frontend/components/VisualChronicles.tsx`, `frontend/app/dream-car-house.css`
10. **Footer CTA `"one step"` Highlight & Car Details Matching WhatsApp / `Call Us` Buttons**
    - **What was done:**
      - Updated `renderCtaTitle()` in `Footer.tsx` to dynamically highlight `"one step"`, `"one message"`, `"one call"`, `"one click"`, etc. using `.footer-cta-em` (preserving the warm gold italic accent `#e6cfa3` / `#b45309`).
      - Updated the Footer CTA buttons in `Footer.tsx` and `dream-car-house.css` to match the Car Details sidebar buttons (`#25d366` solid green WhatsApp button with `#08140c` dark ink/icon and light `400` font-weight, plus `"Call Us"` outline button instead of displaying the raw phone number, styled cleanly in both Night & Day modes).
    - **Files:** `frontend/components/Footer.tsx`, `frontend/app/dream-car-house.css`
11. **Remove Unused `CTA Eyebrow` Field from Dashboard Site Settings**
    - **What was done:**
      - Removed the unused `CTA Eyebrow` (`footer_cta_tagline`) input field from `Site Settings` -> `Footer Call-to-Action Banner` in `site-settings-client.tsx` (leaving cleanly aligned `CTA Main Heading` and `WhatsApp Button Text` fields).
    - **Files:** `dashboard/app/workspace/site-settings/site-settings-client.tsx`
12. **Car Details `View Facebook` Button & Per-Car Facebook URL Management**
    - **What was done:**
      - **Backend (`0044_inventory_facebook_url`):** Added `facebook_url` (`URLField`, optional) on `Inventory` model and exposed it in `InventoryDetailSerializer` and `InventoryDetailManagementSerializer`.
      - **Dashboard (`form-client.tsx` & `types.ts`):** Added a `Facebook URL` input inside **Inventory → Edit/Add Car → Media & Gallery** tab right below `Youtube Video URL` so each vehicle can have its own specific Facebook post/video URL (falling back to **Social Links** Facebook URL if left blank).
      - **Frontend (`VehicleDetailClient.tsx` & `dream-car-house.css`):** Added the Facebook-branded `#1877f2` **`View Facebook`** button directly below **`Call Us`** (under `CHAT ON WHATSAPP`) in the right sidebar across both Night & Day modes.
    - **Files:** `backend/apps/inventory/models/inventory_model.py`, `backend/apps/inventory/migrations/0044_inventory_facebook_url.py`, `backend/apps/inventory/serializers.py`, `backend/apps/dashboard_api/serializers.py`, `dashboard/lib/types.ts`, `dashboard/app/workspace/inventory/new/form-client.tsx`, `frontend/lib/types.ts`, `frontend/lib/showroomData.ts`, `frontend/lib/server/api.ts`, `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
13. **Fix Dashboard Mobile, Tablet (`768px`), & Wide Desktop Layout Overflow & Tab Shift**
    - **What was done:**
      - **Shell (`shell.tsx` & `globals.css`):** Removed inline `display: inline-flex` from `.mobile-menu` so the mobile hamburger menu hides properly on desktop (`> 900px`) and expands cleanly on mobile/tablet (`<= 900px`); centered `main` (`max-width: 1280px; margin: 0 auto;`) on ultra-wide screens and switched `overflow-x: hidden` to `overflow-x: clip` to prevent horizontal focus-scroll shifts.
      - **Tabs & Upload Hint (`globals.css` & `Upload.tsx`):** Enabled `flex-wrap: wrap` on `.ui-tablist` so tabs in Inventory Edit never clip or push content `-144px` offscreen on Mobile (`390px`) or Tablet (`768px`); formatted long MIME accept strings cleanly in `Upload.tsx` with `overflow-wrap: anywhere` so `Site Settings` upload dropzones stay inside card boundaries.
      - **Responsive Form Grids (`form-client.tsx` & `site-settings-client.tsx`):** Updated fixed multi-column inline grids (`1fr 1fr`, `1fr 1fr 1fr`, `2fr 1fr`, `minmax(320px, 1fr)`) to responsive `repeat(auto-fit, minmax(min(100%, ...), 1fr))` and enabled `flexWrap: "wrap"` on gallery action bars.
    - **Files:** `dashboard/components/shell.tsx`, `dashboard/components/ui/Upload.tsx`, `dashboard/app/globals.css`, `dashboard/app/workspace/inventory/new/form-client.tsx`, `dashboard/app/workspace/site-settings/site-settings-client.tsx`
14. **Dedicated `New Arrival` Homepage Showcase, `/new-arrivals` Archive Page & Dashboard Manager**
    - **What was done:**
      - **Backend (`0046_new_arrival_section_and_items`):** Created `NewArrivalSection` and `NewArrivalItem` models (`tbl_new_arrival_section`, `tbl_new_arrival_item`) with initial seed data (2 featured cards), public endpoint `/api/v1/home/new-arrivals/`, and dashboard CRUD endpoints (`/api/v1/dashboard/new-arrivals/` and `/items/`) enforcing a maximum of 2 featured homepage cards.
      - **Frontend (`NewArrivalsSection.tsx`, `MediaShowcaseSection.tsx`, `MediaArchiveClient.tsx`, `/new-arrivals/page.tsx`):** Placed the new `New Arrival` (`#new-arrivals`) section directly above `Media & Gallery` (`#socials`) on the homepage with 2 side-by-side flip cards matching Media & Gallery A-to-Z (photo front, Card Name + `WATCH MORE` + 5 social platform icons on back) and a `See All New Arrivals` CTA linking to `/new-arrivals`. Created the dedicated `/new-arrivals` archive page reusing the identical flip-card grid layout.
      - **Dashboard (`/workspace/content/new-arrivals`):** Added `New Arrival` to the sidebar navigation and Workspace overview, backed by `ChroniclesClient` (`mode="new-arrivals"`) to manage section settings, unlimited arrival cards, 5 social URLs, and 2 homepage featured selections.
    - **Files:** `backend/apps/home/models/new_arrival_model.py`, `backend/apps/home/models/__init__.py`, `backend/apps/home/migrations/0046_new_arrival_section_and_items.py`, `backend/apps/home/serializers.py`, `backend/apps/home/views.py`, `backend/apps/home/urls.py`, `backend/apps/dashboard_api/serializers.py`, `backend/apps/dashboard_api/views.py`, `backend/apps/dashboard_api/urls.py`, `frontend/lib/server/api.ts`, `frontend/components/MediaShowcaseSection.tsx`, `frontend/components/NewArrivalsSection.tsx`, `frontend/components/VisualChronicles.tsx`, `frontend/components/MediaArchiveClient.tsx`, `frontend/app/gallery/GalleryClient.tsx`, `frontend/app/new-arrivals/page.tsx`, `frontend/app/page.tsx`, `dashboard/lib/navigation.ts`, `dashboard/components/shell.tsx`, `dashboard/app/workspace/page.tsx`, `dashboard/lib/server/inventory.ts`, `dashboard/app/actions/chronicles_sanctuary.ts`, `dashboard/app/workspace/content/visual-chronicles/chronicles-client.tsx`, `dashboard/app/workspace/content/new-arrivals/page.tsx`
15. **Restore Full-Screen `100svh` Responsive Hero Across Desktop, Tablet & Mobile (Matching Beg Autos)**
    - **What was done:**
      - Updated `.hero-showcase-section` in `dream-car-house.css` from the cropped `aspect-ratio: 1920 / 738` banner sizing back to full-viewport `100vh` / `100svh` across Desktop, Tablet (`<= 1024px`), and Mobile (`<= 768px`, `<= 480px`) so the Hero section occupies the complete first screen on every device and `Current Inventory` stays cleanly below the fold until scrolling (matching Beg Autos).
      - Refined `.hero-content` and `.hero-pill-btn` sizing/wrapping on mobile (`<= 768px`, `<= 480px`) in both Night & Day modes (removed conflicting `letter-spacing: 0.14em !important` in Day Mode and prevented edge overflow via `max-width: calc(100% - 24px)`), and centered `object-position: center center` on Hero `<video>` elements in `Hero.tsx`.
    - **Files:** `frontend/app/dream-car-house.css`, `frontend/components/Hero.tsx`
16. **Equal-Sized & Centered Footer CTA Buttons (`Chat on WhatsApp` & `Call Us`) Across All Devices**
    - **What was done:**
      - Converted `.footer-cta-actions` in `dream-car-house.css` to an equal-column CSS Grid (`repeat(2, minmax(0, 1fr))` side-by-side on tablet/desktop, `1fr` stacked full-width on `<= 540px` mobile) with `width: 100%`, `min-height: 46px`, balanced horizontal padding (`0.72rem 1.1rem`), and centered content (`justify-content: center; text-align: center;`) on both `.footer-cta-btn-wa` and `.footer-cta-btn-phone`.
    - **Files:** `frontend/app/dream-car-house.css`
17. **Single-Line Fluid Scaling for Footer CTA Heading Across All Viewports**
    - **What was done:**
      - Updated `.footer-cta-title` and `.footer-cta-text-wrap` in `dream-car-house.css` with fluid viewport-scaled typography (`clamp(0.75rem, 4.35vw, 2.05rem)` on mobile/tablet and `clamp(1.25rem, 2.15vw, 2.15rem)` at `>= 992px`), `white-space: nowrap`, and `min-width: 0` on the flex wrapper so `"Your dream car is one step away."` scales down proportionally on smaller screens and stays on one clean line without overflow.
    - **Files:** `frontend/app/dream-car-house.css`
18. **Move Brand Runway Below Hero, Make Section Heading Editable & Fix Swapped Brand/Nissan Logos**
    - **What was done:**
      - **Homepage Section Order (`page.tsx`):** Moved `<BrandRunway />` (`#brand-runway-section`) directly below `<Hero />` (above `Current Inventory`).
      - **Editable Section Heading (`SiteSettings.brand_runway_title` + `0047_sitesettings_brand_runway_title`):** Added `brand_runway_title` (default `"Prestigious Automotive Marques"`) across backend `SiteSettings`, `PublicSiteSettingsSerializer`, `SiteSettingsManagementSerializer`, and Dashboard (`Brands` top `Homepage Section Heading` editor card + `Site Settings` field) with instant `/` revalidation on save.
      - **Fix Brand Runway & Nissan Logos (`BrandRunway.tsx`, `showroomData.ts`, DB Brand #25):**
        - Fixed the SVG lookup map overwrite bug in `BrandRunway.tsx` so Batch 3's `MAYBACH` and `RANGE ROVER` no longer overwrite `MERCEDES-BENZ` or `LAND ROVER`, fixed `RANGE ROVER` SVG clipping (`viewBox="0 0 72 32"`), and added a dedicated crisp `NISSAN` emblem SVG.
        - Replaced the mistakenly uploaded BMW roundel image (`BMW.svg-...webp`) on live Brand `#25` (`Nissan`) with an authentic `nissan.svg` emblem logo.
    - **Files:** `backend/apps/home/models/site_settings_model.py`, `backend/apps/home/migrations/0047_sitesettings_brand_runway_title.py`, `backend/apps/home/serializers.py`, `backend/apps/dashboard_api/serializers.py`, `frontend/lib/types.ts`, `frontend/lib/server/api.ts`, `frontend/lib/showroomData.ts`, `frontend/components/BrandRunway.tsx`, `frontend/app/page.tsx`, `dashboard/lib/types.ts`, `dashboard/app/actions/settings.ts`, `dashboard/app/workspace/brands/page.tsx`, `dashboard/app/workspace/brands/brand-client.tsx`, `dashboard/app/workspace/site-settings/site-settings-client.tsx`
19. **Allow Blank Brand Runway Heading to Persist & Hide Cleanly**
    - **What was done:**
      - Replaced falsy `|| "Prestigious Automotive Marques"` fallbacks with nullish coalescing (`??`) and explicit blank-string preservation across `BrandListClient` (`brand-client.tsx`), `BrandsPage` (`brands/page.tsx`), `SiteSettingsClient` (`site-settings-client.tsx`), and `BrandRunway.tsx`.
      - When `Homepage Section Heading` is cleared and saved from Dashboard (`Brands` or `Site Settings`), `""` persists across reloads and `.runway-header` hides cleanly on the homepage rather than reverting to `"Prestigious Automotive Marques"`.
    - **Files:** `dashboard/app/workspace/brands/brand-client.tsx`, `dashboard/app/workspace/brands/page.tsx`, `dashboard/app/workspace/site-settings/site-settings-client.tsx`, `frontend/components/BrandRunway.tsx`
20. **Gari-Import Style Step-Pause & Swipeable Brand Carousel (No Animated Cars)**
    - **What was done:**
      - Replaced the sweeper/deployer car animations and dissolve effects in `BrandRunway.tsx` and `dream-car-house.css` with a smooth infinite step-and-pause brand carousel matching `gari-import.com.bd` (`1` brand card advances over `1.6s ease`, pauses for `3.4s`, `5s` per cycle).
      - Implemented full touch-swipe and desktop pointer drag (`touch-action: pan-y` to preserve vertical scroll, 1:1 pointer tracking, magnetic snap-to-card on release, drag threshold so clicks still navigate cleanly to `/inventory/?brand=<name>`).
      - Preserved all existing brand card designs/logos and responsive visible counts (`8` Desktop, `6` Tablet, `3` Mobile) in both Night & Day modes.
    - **Files:** `frontend/components/BrandRunway.tsx`, `frontend/app/dream-car-house.css`
21. **Expand Footer & Dashboard Social Links to 5 Platforms in Official Company Brand Colors**
    - **What was done:**
      - **Backend (`0048_socialmedia_tiktok_threads`):** Added `tiktok` and `threads` URL fields to `SocialMedia` (`tbl_socialmedia`) and exposed them across `SocialMediaSerializer` and `SocialMediaManagementSerializer` with shared optional-URL validation.
      - **Dashboard (`/workspace/content/social-media`):** Updated `SocialMediaClient`, `SocialMediaItem`, and actions (`createSocialMediaAction`, `updateSocialMediaAction`, `deleteSocialMediaAction`) to manage all 5 platforms (`Facebook`, `Instagram`, `YouTube`, `TikTok`, `Threads`) with instant frontend revalidation.
      - **Frontend (`SocialPlatformIcon.tsx`, `Footer.tsx`, `NavDrawer.tsx`, `MediaGalleryCard.tsx`, `dream-car-house.css`):** Unified all 5 social platform icons (`Facebook` `#1877F2`, `Instagram` gradient, `YouTube` `#FF0000`, `TikTok` `#010101` with cyan/crimson/white note, `Threads` `#000000` with white `@`) in permanent official company brand colors across Footer, Navigation Drawer, and Media & Gallery / New Arrival flip cards in both Night & Day modes.
    - **Files:** `backend/apps/home/models/socialmedia_model.py`, `backend/apps/home/migrations/0048_socialmedia_tiktok_threads.py`, `backend/apps/home/serializers.py`, `backend/apps/dashboard_api/serializers.py`, `dashboard/lib/types.ts`, `dashboard/app/actions/inventory.ts`, `dashboard/app/workspace/content/social-media/social-media-client.tsx`, `frontend/lib/types.ts`, `frontend/lib/server/api.ts`, `frontend/components/SocialPlatformIcon.tsx`, `frontend/components/Footer.tsx`, `frontend/components/NavDrawer.tsx`, `frontend/components/MediaGalleryCard.tsx`, `frontend/app/dream-car-house.css`
22. **Compact EMI Calculator Redesign (Mixed-Case 1-Line Heading, Down Payment % Box, Months/Years Boxes, Unified Result Box)**
    - **What was done:**
      - **1-Line Mixed-Case Header:** Updated the calculator title from uppercase `ESTIMATED MONTHLY INSTALLMENT (EMI)` to single-line Title Case `Estimated Monthly Installment`.
      - **Clean Compact Inputs (No Spinner Arrows / No Sliders / No Preset Pills):**
        - `Vehicle Price` box with live `BDT ...` badge and manual entry (`inputMode="numeric"`), removing all up/down stepper buttons and helper Crore/Lakh lines.
        - Added side-by-side **Down Payment (%)** input and read-only **Remaining Loan Amount (`Vehicle Price - X%`)** display box used directly as loan principal.
        - Replaced preset pills and arrows with two side-by-side **Months** and **Years** inputs (entering `5` in Months calculates 5 months; entering `2` in Years converts internally to 24 months).
        - Converted **Bank Interest Rate** to a clean decimal input box only (removing range slider and up/down stepper arrows).
      - **Single Unified Results Box:** Combined `Estimated Monthly Installment`, `Total Repayment`, and `Total Extra Cost (Interest)` into one compact card separated by subtle dividers across both Night & Day modes.
    - **Files:** `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
23. **Vehicle Details Button Label ("View on Facebook") & Ultra-Compact 2-Row EMI Calculator**
    - **What was done:**
      - Renamed the Facebook concierge CTA button from `View Facebook` to `View on Facebook`.
      - Renamed the financing section heading to `EMI Calculator`.
      - Redesigned the calculator into 2 ultra-compact 3-column rows starting empty on load with labels placed cleanly inside each field (zero external labels, price badges, `Mos`/`Yrs` suffixes, or `% p.a.` suffixes):
        - **Row 1:** `Loan Amount` | `Down Payment %` | `Vehicle Price` (reverse-calculates `Vehicle Price = Loan Amount / (1 - Down Payment %)` while EMI computes directly on `Loan Amount`).
        - **Row 2:** `Years` | `Months` | `Interest %` (side by side, mutually exclusive duration calculation).
      - Unified bottom results into one compact card displaying `Estimated Monthly Installment`, `Total Extra Cost (Interest)`, and `Total Repayment`.
    - **Files:** `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
24. **EMI Calculator Result Labels (`Interest`, `EMI`, `Amount`) & Tall-Slim Numeric Typography (`Barlow Condensed`)**
    - **What was done:**
      - Replaced verbose result labels (`Estimated Monthly Installment`, `Total Extra Cost (Interest)`, `Total Repayment`) cleanly with `Interest`, `EMI`, and `Amount` inside the unified compact result box.
      - Loaded `Barlow Condensed` (weights `300`–`600`) in `layout.tsx` and applied it (`font-weight: 400`, `tabular-nums`, tall slim condensed proportions) to all EMI numeric values and typed calculator figures in both Night & Day modes.
    - **Files:** `frontend/app/layout.tsx`, `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
25. **Restore Bold Responsive Serif Price & Upgrade EMI Calculator to Colorful Calculator Layout**
    - **What was done:**
      - Moved the `Share` button onto the far right of the vehicle title row (`.dch-vehicle-headline-box`) with larger pill sizing (`0.56rem 1.25rem`, `0.94rem`), and enlarged `.dch-sidebar-price-amount` in bold `Playfair Display` (`clamp(1.45rem, 10.6cqi, 2.25rem)`, `white-space: nowrap`) across mobile, tablet, and desktop so the price stands out prominently on one single line.
      - Styled `#financing-calculator` as a bespoke **Gold & Wine** luxury financial calculator with a centered Gold-Wine gradient `EMI Calculator` heading, dot-free alternating Gold/Wine accented cell headers above all 6 inputs across Night & Day modes, and a deep wine-obsidian recessed digital readout screen (`Interest Rate`, `EMI`, `Amount`).
      - Reordered Row 1 (`Vehicle Price` on Left auto-populated with car price | `Upto %` in Middle | `Loan Amount` on Right computing `Vehicle Price × Upto %`) and Row 2 (`Years` | `Months` | `Interest %`).
    - **Files:** `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
26. **Continuous Inventory-Style Brand Logo Marquee (Borderless Cardless Logos)**
    - **What was done:**
      - Replaced the step-pause carousel in `BrandRunway.tsx` with the same continuous 60fps `requestAnimationFrame` infinite marquee, hover pause, desktop drag + mobile swipe momentum inertia, and seamless 3-copy wrap as `InventoryCarousel.tsx`.
      - Removed the square `.runway-brand-card` boxes, borders, shadows, and text labels across both Night & Day modes so only clean floating brand logos glide across the runway (`click` still filters `/inventory/?brand=<name>`).
    - **Files:** `frontend/components/BrandRunway.tsx`, `frontend/app/dream-car-house.css`
27. **Vibrant Button-Inspired Colorful EMI Calculator (Night & Day) & Label/Order Update**
    - **What was done:**
      - Restyled the EMI Calculator across both Night & Day modes with vivid, solid-color header pills and color-tinted input cells inspired by the `Chat on WhatsApp` (`#25d366`) and `View on Facebook` (`#1877f2`) buttons above it (`Emerald`, `Royal Blue`, `Amber`, `Violet`, `Cyan`, `Rose`).
      - Renamed the 6th input label from `Interest %` to `Interest Rate`.
      - Renamed the result item label from `Interest Rate` to `Interest` and reordered the unified readout screen to `EMI`, `Interest`, and `Amount` with vivid colored badges in both Night & Day modes.
    - **Files:** `frontend/app/cars/[slug]/VehicleDetailClient.tsx`, `frontend/app/dream-car-house.css`
