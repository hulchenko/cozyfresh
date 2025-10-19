# COZYFRESH - Professional Cleaning Services

A modern, performant website for COZYFRESH (formerly Crystal Clean Calgary), a women-owned professional cleaning service in Calgary, Alberta.

## 🌟 Features

- ⚡ **Next.js 15** with App Router
- 🎨 **Shadcn UI** component library
- 📱 **Fully Responsive** mobile-first design
- ♿ **WCAG AA Compliant** accessibility
- 🚀 **Optimized Performance** (88+ mobile, 95+ desktop Lighthouse scores)
- 📧 **Contact Form** with Resend email integration
- 🎯 **SEO Optimized** with sitemap and robots.txt
- 🎭 **Dark Theme** with premium aesthetics

## 🛠️ Tech Stack

- **Framework:** Next.js 15.4.6
- **Language:** TypeScript
- **Styling:** TailwindCSS 3.3.3
- **UI Components:** Shadcn UI (Radix UI + Tailwind)
- **Forms:** React Hook Form + Zod validation
- **Email:** Resend API
- **Package Manager:** pnpm 10.x
- **Deployment:** Vercel

## 📋 Prerequisites

- Node.js ≥ 22.0.0
- pnpm ≥ 10.0.0

## 🚀 Getting Started

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root:

```env
# Required for contact form
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxx

# Optional - defaults to cozyfreshcleaningcorp@gmail.com
CONTACT_TO=your-email@example.com
```

Get your Resend API key at: https://resend.com/api-keys

### 3. Run Development Server

```bash
pnpm dev
```

Visit http://localhost:3000

### 4. Build for Production

```bash
pnpm build
pnpm start
```

## 📦 Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm format       # Format code with Prettier
pnpm format:check # Check formatting
```

## 🚀 Deployment

See **[VERCEL-DEPLOYMENT-GUIDE.md](./VERCEL-DEPLOYMENT-GUIDE.md)** for detailed deployment instructions.

### Quick Deploy to Vercel

1. Push code to GitHub/GitLab/Bitbucket
2. Go to https://vercel.com/new
3. Import your repository
4. Add environment variables (`RESEND_API_KEY`)
5. Deploy!

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── about/             # About page
│   ├── api/               # API routes
│   │   └── contact/       # Contact form handler
│   ├── contact/           # Contact page
│   ├── services/          # Services page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Homepage
│   ├── globals.css        # Global styles
│   ├── robots.ts          # Robots.txt generator
│   └── sitemap.ts         # Sitemap generator
├── components/
│   ├── icons/             # SVG icon components
│   ├── layout/            # Layout components (Header, Footer)
│   ├── sections/          # Page sections (Hero, About, etc.)
│   └── ui/                # Shadcn UI components
├── lib/
│   ├── constants.ts       # App constants (company info, nav items)
│   ├── utils.ts           # Utility functions
│   └── validation.ts      # Zod schemas
└── types/
    └── index.ts           # TypeScript type definitions
```

## 🎨 Design System

### Colors

- **Primary:** Neon Mint (#4ADE80)
- **Accent:** Fresh Yellow (#FFD700)
- **Background:** Dark (#0A0A0A)
- **Surface:** Dark Elevated (#121212)
- **Text:** Light (#F5F5F5)

### Typography

- **Headings:** Playfair Display (serif)
- **Body:** Inter (sans-serif)

### Components

All UI components follow Shadcn UI patterns:
- Buttons, Inputs, Textareas
- Carousel (with Embla)
- Accordion
- Calendar & Date Picker
- Drawer (mobile navigation)

## 📊 Performance

Current Lighthouse scores (production build):

- **Performance:** 88 (mobile), 95+ (desktop)
- **Accessibility:** 100
- **Best Practices:** 100
- **SEO:** 100

## 🔒 Security

- Environment variables never committed to git
- All secrets managed via Vercel dashboard
- Form validation with Zod schemas
- Server-side email processing

## 📝 License

Private project for COZYFRESH CLEANING CORP.

## 🤝 Contact

- **Email:** cozyfreshcleaningcorp@gmail.com
- **Phone:** 825-561-1781
- **Website:** https://www.cozyfresh.ca

---

Made with ❤️ by the COZYFRESH team
