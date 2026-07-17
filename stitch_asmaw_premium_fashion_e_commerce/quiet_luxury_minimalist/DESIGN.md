---
name: Quiet Luxury Minimalist
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#3c4947'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#6b7a78'
  outline-variant: '#bacac7'
  surface-tint: '#006a63'
  primary: '#006a63'
  on-primary: '#ffffff'
  primary-container: '#30d5c8'
  on-primary-container: '#005852'
  inverse-primary: '#3cdccf'
  secondary: '#5d5f5f'
  on-secondary: '#ffffff'
  secondary-container: '#dfe0e0'
  on-secondary-container: '#616363'
  tertiary: '#5f5e5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#c1bfbf'
  on-tertiary-container: '#4e4e4d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#62f9eb'
  primary-fixed-dim: '#3cdccf'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1c1b1b'
  on-tertiary-fixed-variant: '#474746'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Montserrat
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '500'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
  button:
    fontFamily: Montserrat
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1440px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  stack-lg: 120px
  stack-md: 80px
---

## Brand & Style
The design system is rooted in the "Quiet Luxury" aesthetic—a philosophy of intentional restraint, premium materiality, and effortless sophistication. It targets a discerning audience that values quality over quantity and clarity over clutter. 

The visual style is **Minimalist** with a focus on editorial-grade whitespace and high-contrast composition. By prioritizing generous negative space and precise alignment, the product itself remains the focal point. The interface should feel like a digital atelier: calm, organized, and expensive. Every element must serve a functional purpose; decorative flourishes are replaced by impeccable typography and subtle tonal variations.

## Colors
The palette is dominated by **White (#FFFFFF)** and a spectrum of architectural grays to create a canvas for high-end photography. The **Primary Turquoise (#30D5C8)** is used with extreme discipline, reserved exclusively for key conversion points or active states to maintain its impact without overwhelming the minimalist aesthetic.

- **Backgrounds:** Use pure white for main canvases and #F9F9F9 for subtle section differentiation.
- **Typography:** Use #1A1A1A for primary headings to ensure high-contrast readability against white. Secondary text should utilize a mid-tone gray (#666666).
- **Accents:** Turquoise should be used sparingly as a "digital thread"—visible in primary buttons, active navigation indicators, and price highlights.

## Typography
The typography strategy pairings high-impact **Montserrat** for display and headings with the clinical precision of **Inter** for body text. 

- **Headlines:** Use Montserrat with tight letter-spacing for a modern, geometric feel. Display sizes should be used for hero sections to create an editorial layout.
- **Body:** Inter provides exceptional legibility for product descriptions and interface labels. 
- **Caps:** Use the `label-caps` style for category tags, breadcrumbs, and small headers to evoke the feel of high-end fashion labels.
- **Line Height:** Maintain generous line heights (1.6) for body copy to enhance the feeling of "breathable" luxury.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop to maintain the integrity of a curated fashion magazine. 

- **Desktop:** 12-column grid with a 1440px max-width. Use massive vertical "Stack" spacing (120px) between major homepage sections to enforce the minimalist aesthetic.
- **Mobile:** 4-column grid with 20px side margins. 
- **Alignment:** Strictly align text to the left for a structured, professional look. Use asymmetrical layouts for hero banners where image and text occupy different vertical planes.
- **Rhythm:** All spacing must be a multiple of 8px to ensure a systematic, clean interface.

## Elevation & Depth
This design system avoids heavy shadows in favor of **Tonal Layers** and **Low-contrast Outlines**. 

- **Surface Tiers:** Depth is primarily communicated through color shifts (e.g., a light gray surface resting on a white background).
- **Shadows:** Use only one "Signature Shadow" for product cards and floating menus: a very soft, diffused ambient shadow (`0px 12px 32px rgba(0,0,0,0.04)`). It should be barely perceptible, suggesting a slight lift rather than a heavy drop.
- **Interactions:** On hover, cards should slightly increase in shadow depth or exhibit a subtle scale-up (1.02x) to provide tactile feedback without breaking the calm aesthetic.

## Shapes
To maintain a professional and sharp fashion aesthetic, the design system utilizes **Soft (Level 1)** roundedness. 

- **Elements:** Buttons and input fields use a 4px corner radius (0.25rem). This provides a hint of approachability while maintaining a crisp, architectural edge.
- **Large Components:** Product cards and modal containers may use the `rounded-lg` (8px) setting for a more modern, refined feel. 
- **Images:** Product imagery should remain sharp (0px radius) to emphasize the quality and edges of the garments, mimicking a physical lookbook.

## Components
- **Buttons:** Primary buttons are solid Turquoise with white uppercase text. Secondary buttons are "Ghost" style: a 1px #1A1A1A border with a subtle hover fill.
- **Product Cards:** Minimalist frames with no external borders. The product name is in `body-md` (Medium weight) and the price in the Primary Turquoise.
- **Inputs:** Refined, underline-only or 1px light gray borders. Labels should use `label-caps` positioned above the input field.
- **Navigation:** A clean, sticky top bar with plenty of horizontal padding. Links should have a subtle Turquoise underline animation on hover.
- **Hero Banners:** Utilize full-bleed high-resolution photography. Text should be overlaid using high-contrast black or white, depending on the image luminance, using `display-lg`.
- **Chips/Filters:** Small, pill-shaped elements with light gray backgrounds (#F2F2F2) that transition to Turquoise when active.