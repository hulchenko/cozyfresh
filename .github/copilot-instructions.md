# Copilot Instructions

This project is a Next.js 15 (App Router) + TypeScript app.  
It is a static marketing site for a cleaning business with SEO, accessibility, and a contact form.

---

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- TailwindCSS
- next-seo
- resend
- Webpack (not Turbopack)

---

## File Structure

src/
app/
layout.tsx
page.tsx
contact/page.tsx
api/contact/route.ts
components/
Header.tsx
Footer.tsx
Hero.tsx
Gallery.tsx
ContactForm.tsx
lib/
seo.config.ts
styles/
globals.css

---

## Styling

- Use TailwindCSS utilities
- Accessible design first
- Neutral backgrounds (white, gray-50)
- Text: gray-900 for body, gray-700 for secondary
- Highlight colors:
  - Pink (#E8BFC6) for accents
  - Gold (#FFD700) for small highlights

---

## Contact Form

- Page: /contact
- Includes:
  - tel: link
  - mailto: link
  - form (name, email, message)
- API route: /api/contact
  - Uses Resend to send emails
  - Validate inputs
  - Returns JSON { success: true } or { error: string }

---

## SEO

- Configure with next-seo (seo.config.ts)
- Each page should have title, description, keywords
- OpenGraph and Twitter cards
- JSON-LD LocalBusiness schema

---

## Development

- Run dev server: npm run dev
- Build for prod: npm run build
- Stick with Webpack for now (no Turbopack in prod)
