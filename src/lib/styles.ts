/**
 * Centralized Typography System
 *
 * Following modern design principles (2024-2025 trends):
 *
 * FONT: Manrope (Single Font System)
 * - All text uses Manrope for cohesive, minimal aesthetic
 * - Sans-serif with perfect balance of geometric and humanist
 *
 * TYPE SCALE: ~1.25 ratio (Major Third)
 * - 48-56-72px (H1) → 36-48px (H2) → 24-30px (H3) → 18px (Body Large) → 16px (Body) → 14px (Small)
 *
 * FONT WEIGHTS:
 * - Headings: 600 (Semibold) - Strong but not aggressive
 * - Body: 400 (Regular) - Optimal readability
 * - Emphasis: 500 (Medium) - Subtle emphasis without being bold
 *
 * LINE HEIGHT:
 * - Headings: 1.2 (tight) - Compact, impactful
 * - Body: 1.6 (relaxed) - Comfortable reading experience
 * - Small text: 1.5 (normal) - Balance between compact and readable
 *
 * LETTER SPACING:
 * - Large headings: -0.02em (tight) - Optical correction for large sizes
 * - Body text: 0 (normal) - No adjustment needed at reading sizes
 */

export const TYPOGRAPHY = {
  // ===== HEADINGS (Manrope) =====

  // H1: Hero/Landing page - Maximum impact
  // Size: 48px → 56px → 72px | Weight: 600 | Line: 1.2 | Tracking: -0.02em
  h1: "font-heading text-4xl sm:text-6xl lg:text-7xl font-semibold leading-tight tracking-tight",

  // H2: Page section titles - Clear hierarchy
  // Size: 36px → 48px | Weight: 600 | Line: 1.2 | Tracking: -0.02em
  h2: "font-heading text-3xl sm:text-5xl font-semibold leading-tight tracking-tight mb-2 sm:mb-4",

  // H3: Subsection headings - Organized content
  // Size: 24px → 30px | Weight: 600 | Line: 1.2 | Tracking: -0.02em
  h3: "font-heading text-2xl sm:text-3xl font-semibold leading-tight tracking-tight",

  // ===== BODY TEXT (Manrope) =====

  // Body Large: Subtitles, lead paragraphs - Emphasis
  // Size: 18px | Weight: 400 | Line: 1.6 | Tracking: 0
  bodyLarge:
    "font-body text-base sm:text-lg text-muted-foreground leading-relaxed",

  // Body Regular: Main content - Optimal readability
  // Size: 16px | Weight: 400 | Line: 1.6 | Tracking: 0
  body: "font-body text-base text-muted-foreground leading-relaxed",

  // Body Small: Secondary content, captions - Accessible minimum
  // Size: 15px | Weight: 400 | Line: 1.5 | Tracking: 0
  bodySmall: "font-body text-[15px] text-muted-foreground leading-normal",

  // Body Tiny: Footer, legal text - Truly small text
  // Size: 13px | Weight: 400 | Line: 1.5 | Tracking: 0
  bodyTiny: "font-body text-[13px] text-muted-foreground leading-normal",

  // ===== SPECIALIZED =====

  // Subtitle: Centered descriptive text under titles
  subtitle:
    "font-body text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto",

  // Stat: Numbers, metrics - Attention-grabbing
  // Size: 24px | Weight: 600 | Manrope for consistency
  stat: "font-heading text-xl sm:text-2xl font-semibold text-foreground",

  // Badge: Labels, tags - Compact emphasis
  // Size: 14px | Weight: 500 | Manrope for clarity
  badge: "font-body text-sm font-medium",
} as const;

// Section layout styles
export const SECTION = {
  // Standard section padding
  padding: "pt-12 pb-8 sm:pt-24 sm:pb-16",

  // Keeps an anchored section's heading clear of the fixed 64px header
  anchorOffset: "scroll-mt-8 sm:scroll-mt-0",

  // FAQ section padding (accounts for navbar height)
  paddingFAQ: "pt-40 pb-16",

  // Section header wrapper
  header: "text-center mb-8 sm:mb-16",

  // Container
  container: "container mx-auto px-4 sm:px-6 lg:px-8",
} as const;

// Ad landing page layout
export const LANDING = {
  // Narrow single column, mobile-first
  column: "mx-auto w-full max-w-xl px-4",
} as const;

// Highlighted word styles (colored text with underline)
export const HIGHLIGHT = {
  // Base wrapper for highlighted words
  wrapper: "text-primary relative inline-block",

  // Underline decoration
  underline: "text-primary/40 -bottom-3",
} as const;
