---
name: GharTak Grocery
colors:
  surface: '#f3fcef'
  surface-dim: '#d4ddd0'
  surface-bright: '#f3fcef'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf6e9'
  surface-container: '#e8f0e4'
  surface-container-high: '#e2ebde'
  surface-container-highest: '#dce5d9'
  on-surface: '#161d16'
  on-surface-variant: '#3e4a3f'
  inverse-surface: '#2a322a'
  inverse-on-surface: '#eaf3e7'
  outline: '#6e7a6e'
  outline-variant: '#becabc'
  surface-tint: '#006d33'
  primary: '#006b32'
  on-primary: '#ffffff'
  primary-container: '#0e8642'
  on-primary-container: '#f7fff3'
  inverse-primary: '#73dc8d'
  secondary: '#1f6b43'
  on-secondary: '#ffffff'
  secondary-container: '#a7f3bf'
  on-secondary-container: '#277148'
  tertiary: '#735c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#cda721'
  on-tertiary-container: '#4e3d00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#8ff9a7'
  primary-fixed-dim: '#73dc8d'
  on-primary-fixed: '#00210b'
  on-primary-fixed-variant: '#005225'
  secondary-fixed: '#a7f3bf'
  secondary-fixed-dim: '#8cd7a5'
  on-secondary-fixed: '#00210f'
  on-secondary-fixed-variant: '#00522e'
  tertiary-fixed: '#ffe087'
  tertiary-fixed-dim: '#ebc23e'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#574500'
  background: '#f3fcef'
  on-background: '#161d16'
  surface-variant: '#dce5d9'
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
  display-lg-mobile:
    fontFamily: Outfit
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 38px
  headline-lg:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-lg-mobile:
    fontFamily: Outfit
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  headline-md:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
  headline-sm:
    fontFamily: Outfit
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  price-lg:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
  price-md:
    fontFamily: Outfit
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
  price-strikethrough:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
  badge-caps:
    fontFamily: Outfit
    fontSize: 10px
    fontWeight: '800'
    lineHeight: 12px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system expresses a high-density, trust-driven quick-commerce experience tailored for Indian households. The brand narrative balances hyper-local immediacy with culinary warmth: fresh produce, authentic pantry staples, and rapid fulfillment.

The design movement combines **Modern High-Density Utility** with **Soft Tactility**:
- **Fresh & Organic Credibility:** Crisp emerald foliage tones balanced against warm dairy and grain neutrals evoke morning freshness and market-direct produce.
- **Speed & Reassurance:** Clear visual signifiers for 15–30 minute delivery SLAs, explicit inventory guarantees, and prominent Indian rupee pricing (`₹`) with high optical legibility.
- **Dual-Pathway Confidence:** Seamless friction-reduction catering to dual consumer types—express UPI digital natives and direct WhatsApp/COD shoppers.
- **Micro-Delight:** Tactile quantity incrementers, floating cart pills, and crisp offer chips delivering continuous retail dopamine without visual clutter.

## Colors

The palette leverages high-vitality greens rooted in nature and agriculture, anchored by a deep forest slate for authority and a golden saffron accent for festive, promotional cues.

- **Primary (`#168A45`):** The primary interaction driver. Used for active states, primary CTA buttons, delivery badges, and in-stock confirmations.
- **Secondary (`#075C35`):** Deep emerald reserve. Utilized for header banners, sticky navigational elements, tier badges, and high-emphasis trust seals.
- **Accent / Saffron (`#FFD54F`):** Used for promotional tags, cashback highlights, festive banners, and delivery speed callouts (e.g., "⚡ 15 Mins").
- **Neutral / Text (`#202820`):** Deep charcoal slate replacing stark black, giving high contrast without eye strain on white surfaces.
- **WhatsApp Action (`#25D366`):** Dedicated utility color reserved strictly for WhatsApp ordering and support CTAs.
- **Surface & Backgrounds:** Base canvas uses soft botanical cream-white (`#F8FAF7`), layered with pure `#FFFFFF` product cards and subtle `#EAF1E8` hairline borders.
- **System States:** Alerts and urgent discounts use `#E53935` (deal countdowns, out-of-stock); stock warnings use `#F57C00`.

## Typography

Typography prioritizes rapid scannability under mobile glare and hurried grocery shopping conditions.

- **Primary Headings (`Outfit`):** Geometric, open apertures with friendly, modern letterforms. Used for store categories, billboard hero titles, and price points.
- **Body & Product Meta (`Inter`):** Systematic neutral grotesque offering absolute clarity for product weights, brand origins, dietary tags (Veg/Non-Veg indicators), and nutritional tables.
- **Rupee Currency Conventions:** The Rupee symbol (`₹`) is rendered alongside values without inter-character spaces (`₹149`). Discounted baseline prices use bold `price-md` in text-main, paired with muted strikethrough typography (`price-strikethrough`) in slate `#64748B`.
- **Badge Type:** Rendered in uppercase bold weights (`badge-caps`) for instant recognition of time-sensitive discounts ("25% OFF", "HARVEST FRESH").

## Layout & Spacing

The layout is built for density and thumb-driven mobile ergonomics. 

- **Grid Architecture:** 
  - Mobile (< 640px): 2-column grid for standard product listings; horizontal continuous snap-carousels for categories and flash deals. Outer canvas margin is `16px` (`margin-mobile`), column gutter is `12px` (`gutter-mobile`).
  - Tablet (640px–1024px): 3 to 4-column dynamic grid with `16px` gutters.
  - Desktop (> 1024px): 5 or 6-column fluid catalog grid, capped at a maximum width of `1280px` with centered auto-margins.
- **Rhythm & Touch Targets:** All touch targets (Add buttons, live steppers, category circles) respect a minimum dimension of `44px × 44px`. Vertical spacing between storefront modules (e.g., "Dairy & Breakfast" to "Trending Vegetables") is kept at `space-xl` (`2.5rem`) on desktop and `space-lg` (`1.5rem`) on mobile.

## Elevation & Depth

The design system achieves elevation through soft, warm-tinted ambient occlusion rather than heavy drop shadows, reinforcing an airy, hygienic grocery atmosphere:

- **Level 0 (Flat / Canvas):** Surface color `#F8FAF7` (subtle cream-tinted off-white). No shadow.
- **Level 1 (Card & Shelf Default):** Pure White `#FFFFFF` with border `1px solid #EAF1E8` and ambient shadow: `box-shadow: 0 2px 6px -1px rgba(7, 92, 53, 0.04), 0 1px 3px -1px rgba(32, 40, 32, 0.03)`.
- **Level 2 (Hover / Active Cards & Floating Steppers):** Elevated on hover or cart addition: `box-shadow: 0 10px 20px -3px rgba(7, 92, 53, 0.08), 0 4px 6px -2px rgba(32, 40, 32, 0.04)`.
- **Level 3 (Sticky Floating Bar / Cart Dock):** Persistent mobile bottom cart and filter anchors: `box-shadow: 0 -4px 16px -2px rgba(7, 92, 53, 0.08), 0 2px 4px 0 rgba(0, 0, 0, 0.04)`.
- **Overlay Level (Modals / Cart Drawers):** High-diffusion blur: `backdrop-filter: blur(8px); background-color: rgba(32, 40, 32, 0.4)`.

## Shapes

The interface embraces a friendly, rounded aesthetic:
- **Base Geometry:** Standard components (inputs, list rows, small chips) employ an 8px (`0.5rem`) border radius.
- **Containers & Product Cards:** Utilize `rounded-xl` (16px / `1rem`) and `rounded-2xl` (20px / `1.25rem`) to create smooth, organic bounds for fresh product photos.
- **Action Pills & Quantity Steppers:** Floating bottom navigation, search pills, and numeric quantity steppers utilize full pill radiuses (`rounded-full` / `9999px`) to invite natural thumb taps.

## Components

### 1. Product Cards
- **Structure:** Vertical orientation with an image viewport aspect ratio of `1:1`, set against an ultra-light tint (`#F9FBF9`).
- **Badging:** Top-left corner houses discount badges (`#FFD54F` background with `#202820` bold text, or `#E53935` for clearance). Top-right features delivery time chip ("⚡ 15 Mins", `#EAF1E8` pill with `#075C35` text).
- **Meta Block:** Quantity/Weight (e.g., "500 g", "1 kg") styled in `body-sm` `#64748B`. Product name limited to 2-line clamp in `headline-sm`.
- **Pricing & Action Row:** Bottom row splits price (`price-lg` + strikethrough MRP) and the primary "ADD" trigger.

### 2. Interactive Quantity Stepper
- **Default State:** A crisp, outlined button reading `ADD` with a `+` glyph, bordered in `#168A45`, text color `#168A45`, background `#FFFFFF`.
- **Active State (Count > 0):** Morph seamlessly into a solid `#168A45` capsule containing:
  - Left: `−` (decrement) glyph button.
  - Center: White bold numeric count (`label-md`).
  - Right: `+` (increment) glyph button.
  - Haptic feedback with subtle micro-scale animation (scale down to 0.96 upon click).

### 3. Dual-Action Checkout CTAs
- **Primary Online Pay (UPI / Cards / NetBanking):** Full-width high-emphasis button in `#168A45` with bold white text. Includes split-price summary on the left and "Proceed to Pay →" on the right.
- **WhatsApp Direct Order / COD Trigger:** High-contrast secondary button utilizing WhatsApp Green (`#25D366`) with crisp `#FFFFFF` or deep charcoal typography and the WhatsApp brand icon, allowing frictionless 1-tap cart transfers to concierge ordering.

### 4. Quick Filters & Category Chips
- Pill-shaped scrolls horizontally.
- Inactive: Background `#FFFFFF`, border `1px solid #E2E8F0`, text `#202820`.
- Active: Background `#075C35`, text `#FFFFFF`, border `1px solid #075C35`.

### 5. Input Fields & Search Bars
- Search bar incorporates prominent placeholder copy ("Search for 'atta', 'mangoes', or 'milk'...") with an integrated search icon and voice-search microphone icon.
- Background `#FFFFFF`, surrounded by a persistent border `#E2E8F0`. Focus state creates a `2px` focus ring in `#168A45` with zero offset.

### 6. Floating Cart Dock (Mobile)
- Fixed at the bottom above safe areas. Features a dual-tone bar: deep emerald green background (`#075C35`), showing total item count, delivery address shortcut, item thumbnail stack, total price, and "View Cart" indicator.