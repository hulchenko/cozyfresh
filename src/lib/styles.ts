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
  h1: "font-headline text-5xl sm:text-6xl lg:text-7xl font-semibold leading-tight tracking-tight",

  // H2: Page section titles - Clear hierarchy
  // Size: 36px → 48px | Weight: 600 | Line: 1.2 | Tracking: -0.02em
  h2: "font-headline text-4xl sm:text-5xl font-semibold leading-tight tracking-tight mb-4",

  // H3: Subsection headings - Organized content
  // Size: 24px → 30px | Weight: 600 | Line: 1.2 | Tracking: -0.02em
  h3: "font-headline text-2xl sm:text-3xl font-semibold leading-tight tracking-tight",

  // ===== BODY TEXT (Manrope) =====

  // Body Large: Subtitles, lead paragraphs - Emphasis
  // Size: 18px | Weight: 400 | Line: 1.6 | Tracking: 0
  bodyLarge: "font-headline text-lg text-muted-foreground leading-relaxed",

  // Body Regular: Main content - Optimal readability
  // Size: 16px | Weight: 400 | Line: 1.6 | Tracking: 0
  body: "font-headline text-base text-muted-foreground leading-relaxed",

  // Body Small: Secondary content, captions - Accessible minimum
  // Size: 15px | Weight: 400 | Line: 1.5 | Tracking: 0
  bodySmall: "font-headline text-base text-muted-foreground leading-normal",

  // Body Tiny: Footer, legal text - Truly small text
  // Size: 13px | Weight: 400 | Line: 1.5 | Tracking: 0
  bodyTiny: "font-headline text-[13px] text-muted-foreground leading-normal",

  // ===== SPECIALIZED =====

  // Subtitle: Centered descriptive text under titles
  subtitle:
    "font-headline text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto",

  // Stat: Numbers, metrics - Attention-grabbing
  // Size: 24px | Weight: 600 | Manrope for consistency
  stat: "font-headline text-2xl font-semibold text-foreground",

  // Badge: Labels, tags - Compact emphasis
  // Size: 14px | Weight: 500 | Manrope for clarity
  badge: "font-headline text-sm font-medium",
} as const;

// Section layout styles
export const SECTION = {
  // Standard section padding
  padding: "pt-24 pb-16",

  // FAQ section padding (accounts for navbar height)
  paddingFAQ: "pt-40 pb-16",

  // Section header wrapper
  header: "text-center mb-16",

  // Container
  container: "container mx-auto px-4 sm:px-6 lg:px-8",
} as const;

// Shared booking-wizard form field styles (native input/select/textarea —
// kept as plain elements rather than the shadcn Input/Select primitives,
// which default to a different height, border color, and focus ring)
export const FORM_FIELD = {
  input:
    "w-full px-4 py-3 text-base bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none transition-colors",

  textarea:
    "w-full px-4 py-3 text-base bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none resize-none transition-colors",

  select:
    "w-full pl-4 pr-12 py-3 bg-card border border-border rounded-lg text-foreground focus:border-primary focus:outline-none appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3cpath%20d%3D%22M7%207l3%203%203-3%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3c%2Fsvg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat",
} as const;

// Shared CTA link style (privacy/terms/faq closing "Contact Us" links)
export const CTA_LINK =
  "inline-block px-8 py-3 bg-primary text-primary-foreground font-medium rounded-full hover:bg-accent transition-colors";

// Highlighted word styles (colored text with underline)
export const HIGHLIGHT = {
  // Base wrapper for highlighted words
  wrapper: "text-primary relative inline-block",

  // Underline decoration
  underline: "text-primary/40 -bottom-3",
} as const;
