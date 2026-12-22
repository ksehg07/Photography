# Architecture Specification — Sarthak Rajkunwar Bharija Portfolio

> **Status:** Active Foundation (v2 Database & Owner Dashboard Plan in [DASHBOARD_ARCHITECTURE.md](./DASHBOARD_ARCHITECTURE.md))  
> **Brand:** Sarthak Rajkunwar Bharija  
> **Purpose:** Minimalist, cinematic, media-first photography, cinematography, and AI videography portfolio  
> **Design Tokens:** Background `#faf8f3` · Primary Accent `#993329`  
> **Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Cloudinary · YouTube Unlisted Embeds · Neon PostgreSQL + Drizzle ORM + Neon Auth (Planned v2)

---

## 1. Workspace Inspection & Baseline Assumptions

### 1.1 Current Workspace State
Inspection of `d:\_Work-2024\LMS-Traverse\Website\Sarthak_Personal\NewDesign` confirms a **greenfield workspace** (no existing `package.json`, `tsconfig.json`, `git` repository, or source files). All architectural recommendations below establish a clean, production-grade foundation from scratch.

### 1.2 Documented Assumptions
1. **Single-creator portfolio:** Content is curated by/for one creator (Sarthak Rajkunwar Bharija), with no multi-user authentication or public user-generated content.
2. **Version-controlled content for v1:** Photography series, cinematography reels/films, and project metadata change periodically rather than hourly. Storing structured metadata in typed TypeScript modules (`src/content/`) provides compile-time validation, zero database/CMS hosting cost, and instant static rendering—while remaining decoupled enough to swap to a headless CMS later.
3. **Media hosting split:**
   - **Photographs & custom video poster stills** are hosted on **Cloudinary** and referenced solely by `publicId` + intrinsic dimensions.
   - **Videos** are hosted as **Unlisted YouTube videos** and referenced solely by `videoId`.
4. **Static-first rendering:** Pages render statically at build time (or via ISR if a CMS is added later), except for the `/api/contact` Route Handler.
5. **Minimalist dependency posture:** Avoid heavy UI kits, state libraries, and third-party media wrappers where native Next.js, TypeScript, and browser primitives suffice.

---

## 2. Technology Stack & Dependency Philosophy

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | React Server Components (RSC) by default, file-system routing, built-in `Metadata` API, `next/image`, `next/font`, and Route Handlers. |
| **Language** | TypeScript (`strict: true`) | End-to-end type safety across content schemas, Cloudinary/YouTube helpers, and UI props. |
| **Styling** | Tailwind CSS (v4) | CSS-first `@theme` tokens for `#faf8f3` and `#993329`, zero-runtime CSS, consistent responsive spacing. |
| **Photography CDN** | Cloudinary + Custom `next/image` Loader | Automatic format negotiation (`f_auto`), quality (`q_auto`), responsive `srcset`, and DPR scaling without adding third-party SDK bloat. |
| **Video Playback** | YouTube Unlisted (`youtube-nocookie.com`) + Facade | Privacy-enhanced embeds loaded on demand (click-to-play) so YouTube's player JS never blocks initial page load. |
| **Contact Backend** | Next.js Route Handler (`/api/contact`) | Server-side validation, honeypot/rate-limiting, and transactional email delivery (e.g., Resend) with secrets kept strictly server-side. |

### What We Intentionally Exclude
- **No external state managers** (Redux, Zustand): URL search params (`?category=...`) and local `useState` for the lightbox/nav drawer are sufficient.
- **No component libraries** (MUI, Chakra, Radix bloat): A small set of accessible, bespoke components keeps the bundle tiny and the visual language strictly editorial.
- **No play-button overlays on thumbnails:** All portfolio thumbnails render as clean, uninterrupted frames linking to their dedicated project page (`/[discipline]/[slug]`), where `YouTubePlayer` renders a responsive 16:9 `youtube-nocookie.com` embed.

---

## 3. Recommended Directory Structure

```text
NewDesign/
├── public/
│   ├── favicon.ico
│   └── icon.svg
├── src/
│   ├── app/
│   │   ├── globals.css                 # Tailwind v4 @theme tokens, typography, reduced-motion rules
│   │   ├── layout.tsx                  # RootLayout: fonts, SiteHeader, SiteFooter, SkipLink
│   │   ├── page.tsx                    # Redirects / -> /cinematography
│   │   ├── loading.tsx                 # Root streaming fallback
│   │   ├── error.tsx                   # Root error boundary ("use client")
│   │   ├── not-found.tsx               # Branded 404 page
│   │   ├── sitemap.ts                  # Dynamic XML sitemap from content registry
│   │   ├── robots.ts                   # Crawler directives
│   │   ├── cinematography/
│   │   │   ├── page.tsx                # Cinematography showcase (/cinematography)
│   │   │   └── [slug]/
│   │   │       ├── page.tsx            # Sync shell + Suspense -> ProjectDetailContent
│   │   │       └── not-found.tsx       # Film-specific 404
│   │   ├── photography/
│   │   │   ├── page.tsx                # Photography archive (/photography)
│   │   │   └── [slug]/
│   │   │       ├── page.tsx            # Sync shell + Suspense -> ProjectDetailContent
│   │   │       └── not-found.tsx       # Series-specific 404
│   │   ├── ai-videography/
│   │   │   ├── page.tsx                # AI Videography showcase (/ai-videography)
│   │   │   └── [slug]/
│   │   │       ├── page.tsx            # Sync shell + Suspense -> ProjectDetailContent
│   │   │       └── not-found.tsx       # AI project 404
│   │   ├── contact/
│   │   │   └── page.tsx                # Contact & inquiry page (/contact)
│   │   └── api/
│   │       └── contact/
│   │           └── route.ts            # POST handler for inquiry submissions
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx          # Minimal top bar + brand mark + primary nav
│   │   │   ├── MobileNav.tsx           # Client drawer for small viewports ("use client")
│   │   │   ├── SiteFooter.tsx          # Copyright, social links, availability note
│   │   │   ├── PageShell.tsx           # Consistent max-width, padding, and vertical rhythm
│   │   │   └── SkipLink.tsx            # Keyboard skip-to-main-content link
│   │   ├── media/
│   │   │   ├── CloudinaryImage.tsx     # Wrapper around next/image using cloudinaryLoader
│   │   │   ├── YouTubePlayer.tsx       # Responsive 16:9 nocookie iframe player
│   │   │   ├── LightboxModal.tsx       # Accessible native <dialog> photo viewer ("use client")
│   │   │   └── MediaGrid.tsx           # Responsive editorial grid preserving aspect ratios
│   │   ├── work/
│   │   │   ├── ProjectCard.tsx         # Clean frame with upper-left year/title hover overlay
│   │   │   ├── ProjectDetailContent.tsx # Async Server Component resolving params inside Suspense
│   │   │   ├── ProjectDetailSkeleton.tsx # Loading fallback for dynamic [slug] routes
│   │   │   ├── CategoryFilter.tsx      # URL-synced category filter ("use client")
│   │   │   ├── FilteredProjectsView.tsx # Discipline-aware list/grid view ("use client")
│   │   │   ├── CreditsList.tsx         # Role/collaborator metadata list
│   │   │   └── ProjectNav.tsx          # Previous / Next project navigation
│   │   └── contact/
│   │       └── ContactForm.tsx         # Accessible inquiry form ("use client")
│   ├── content/
│   │   ├── site.ts                     # Brand metadata, 4-tab nav, social links, bio
│   │   ├── cinematography.ts           # Cinematography films & showreel
│   │   ├── photography.ts              # Photography series & standalone stills
│   │   ├── ai-videography.ts           # AI Videography collection
│   │   └── index.ts                    # Unified selectors & route helpers
│   ├── lib/
│   │   ├── cloudinary.ts               # Custom next/image loader + LQIP blur URL builder
│   │   ├── youtube.ts                  # Embed URL builder, thumbnail fallback, ID validation
│   │   ├── metadata.ts                 # Shared generateMetadata & JSON-LD helpers
│   │   ├── validation.ts               # Contact payload validation & sanitization
│   │   └── rate-limit.ts               # Lightweight in-memory/IP rate limiter for /api/contact
│   └── types/
│       ├── media.ts                    # CloudinaryAsset, YouTubeVideo, AspectRatio
│       ├── project.ts                  # Project, Discipline, ProjectCredit
│       └── site.ts                     # SiteConfig, NavItem, SocialLink
├── .env.example                        # Safe template of required env vars
├── .env.local                          # Local secrets (gitignored)
├── next.config.ts                      # Image loader config, security headers, CSP
├── tsconfig.json                       # Strict TypeScript config with @/* path alias
└── package.json
```

---

## 4. Design System & Token Architecture

The visual system enforces a **media-first, minimalist, editorial** aesthetic where UI chrome recedes behind the photography and film frames.

- **Canvas Background:** `#faf8f3` (warm archival paper)
- **Primary Accent:** `#993329` (deep vermilion/terracotta — used sparingly for active states, primary CTAs, play button accent, and subtle hairline highlights)
- **Derived Neutral Tokens (for WCAG AA/AAA contrast):**
  - `--color-ink`: `#1a1917` (primary body & headings on `#faf8f3`, ~16:1 contrast)
  - `--color-ink-muted`: `#5c5852` (metadata, captions, credits, ~6.4:1 contrast)
  - `--color-surface-subtle`: `#f1ede4` (image loading placeholders, subtle dividers)
  - `--color-border`: `#e3ddd0` (hairline rules)
- **Contrast Note:** `#993329` on `#faf8f3` achieves ~5.7:1 contrast, passing **WCAG AA** for normal text and **WCAG AAA** for large text/UI controls.
- **Typography:** Loaded via `next/font/google` (e.g., an editorial serif for display titles paired with a clean grotesque sans-serif for metadata/UI) to guarantee zero Flash of Unstyled Text (FOUT) and zero CLS.

---

## 5. Component Hierarchy & Server/Client Boundaries

### 5.1 Component Hierarchy

```text
RootLayout (Server)
├── SkipLink (Server)
├── SiteHeader (Server)
│   └── MobileNav (Client: drawer open/close state)
├── <main id="main-content">
│   ├── HomePage / (Server)
│   │   ├── EditorialHero (Server: intro + featured reel/still)
│   │   └── SelectedWorkGrid (Server)
│   │       └── ProjectCard[] (Server: CloudinaryImage + link to /work/[slug])
│   ├── PhotographyPage /photography (Server)
│   │   ├── CategoryFilter (Client: URL searchParam / active tab)
│   │   └── PhotoSeriesGrid (Server -> Client Lightbox trigger)
│   │       ├── ProjectCard[] / CloudinaryImage[]
│   │       └── LightboxModal (Client: keyboard nav, focus trap, zoom)
│   ├── CinematographyPage /cinematography (Server)
│   │   ├── FeaturedReel (Server) -> YouTubeFacade (Client)
│   │   └── FilmGrid (Server)
│   │       └── FilmCard[] -> YouTubeFacade (Client) or Link to /work/[slug]
│   ├── ProjectDetailPage /work/[slug] (Server)
│   │   ├── ProjectHero (Server: CloudinaryImage or YouTubeFacade)
│   │   ├── ProjectMeta & CreditsList (Server)
│   │   ├── MediaGrid + LightboxModal (Client island for gallery interaction)
│   │   └── ProjectNav (Server: Prev/Next links)
│   └── ContactPage /contact (Server)
│       ├── DirectDetails (Server: email, location, socials)
│       └── ContactForm (Client: validation, submit state, aria-live feedback)
└── SiteFooter (Server)
```

### 5.2 Server vs. Client Boundary Rules

| Component | Boundary | Justification |
| :--- | :--- | :--- |
| All `page.tsx` & `layout.tsx` | **Server** | Direct access to content registry, `generateMetadata`, zero client JS overhead. |
| `CloudinaryImage`, `ProjectCard`, `CreditsList`, `SiteFooter` | **Server** | Pure presentational markup; renders HTML on the server with zero hydration cost. |
| `MobileNav` | **Client** | Manages menu open/close state, Escape key listener, and focus return. |
| `CategoryFilter` | **Client** | Interactive filter pills updating URL query params (`useRouter` / `useSearchParams`). |
| `LightboxModal` | **Client** | Full-screen dialog, `ArrowLeft`/`ArrowRight`/`Escape` keyboard navigation, focus trapping, and adjacent image prefetching. |
| `YouTubeFacade` | **Client** | Renders static poster + `#993329` play trigger; mounts `<iframe>` only on user click. |
| `ContactForm` | **Client** | Controlled form inputs, client-side pre-validation, pending/success/error states. |

---

## 6. Centralised Content Management & TypeScript Data Models

All portfolio items live in `src/content/` and conform to strict interfaces in `src/types/`. Components never depend on raw Cloudinary/YouTube API responses—only these normalized models.

### 6.1 Core TypeScript Interfaces (`src/types/`)

```typescript
// src/types/media.ts
export type AspectRatio = '16/9' | '3/2' | '4/3' | '4/5' | '1/1' | '2.39/1';

export interface CloudinaryAsset {
  /** Cloudinary public ID, e.g. "sarthak/photography/ladakh/frame-01" */
  publicId: string;
  /** Descriptive alt text for screen readers and SEO */
  alt: string;
  /** Intrinsic pixel width (required to prevent CLS) */
  width: number;
  /** Intrinsic pixel height (required to prevent CLS) */
  height: number;
  /** Optional caption shown in lightbox or project detail */
  caption?: string;
  /** Optional focal point for cropped thumbnails (maps to Cloudinary g_*) */
  gravity?: 'auto' | 'center' | 'face' | 'faces';
}

export interface YouTubeVideo {
  /** 11-character YouTube video ID from an unlisted video */
  videoId: string;
  /** Accessible title for iframe and facade button */
  title: string;
  /** Display duration, e.g. "03:42" */
  duration?: string;
  /** Frame aspect ratio, defaults to "16/9" */
  aspectRatio?: Extract<AspectRatio, '16/9' | '2.39/1' | '4/3'>;
  /** Optional custom high-res still on Cloudinary instead of YouTube's default thumb */
  posterOverride?: CloudinaryAsset;
}
```

```typescript
// src/types/project.ts
import type { CloudinaryAsset, YouTubeVideo } from './media';

export type Discipline = 'photography' | 'cinematography';

export type ProjectCategory =
  | 'editorial'
  | 'documentary'
  | 'portrait'
  | 'architecture'
  | 'commercial'
  | 'narrative'
  | 'music-video'
  | 'showreel';

export interface ProjectCredit {
  role: string;
  name: string;
  url?: string;
}

export interface Project {
  /** URL-safe unique identifier, e.g. "monsoon-diaries" */
  slug: string;
  title: string;
  discipline: Discipline;
  category: ProjectCategory;
  year: number;
  location?: string;
  client?: string;
  /** Appears on Home / Selected Work */
  featured: boolean;
  /** Explicit sort order (lower = earlier) */
  order: number;
  /** Short editorial logline / description */
  summary: string;
  /** Primary thumbnail / hero still */
  coverImage: CloudinaryAsset;
  /** Photo series frames (primarily for photography projects) */
  gallery?: CloudinaryAsset[];
  /** Unlisted YouTube film (primarily for cinematography projects) */
  video?: YouTubeVideo;
  credits?: ProjectCredit[];
  /** Whether this item has a dedicated /work/[slug] page */
  hasDetailPage: boolean;
}
```

```typescript
// src/types/site.ts
export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: 'instagram' | 'youtube' | 'vimeo' | 'linkedin' | 'imdb';
  label: string;
  url: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  description: string;
  email: string;
  location: string;
  availabilityNote?: string;
  nav: NavItem[];
  socials: SocialLink[];
}
```

### 6.2 Centralised Selectors (`src/content/index.ts`)
- `getSelectedWork()`: Returns `featured === true` projects sorted by `order`.
- `getProjectsByDiscipline(discipline)`: Returns all photography or cinematography items sorted by `year` desc / `order` asc.
- `getProjectBySlug(slug)`: Returns a single `Project` where `hasDetailPage === true` (used by `/work/[slug]` and `generateStaticParams`).
- `getAdjacentProjects(slug, discipline)`: Powers `ProjectNav` (Previous / Next).

> **Database & Admin Layer (Implemented Foundation):** Video content (`cinematography` and `ai_videography`) is now served from **Neon PostgreSQL** via **Drizzle ORM** (`src/db/schema.ts`, `src/db/queries.ts`) with **Neon Auth (Managed Better Auth)** protecting `/admin` (`src/lib/auth/server.ts`, `src/lib/auth/admin.ts`, `src/proxy.ts`). See [DASHBOARD_ARCHITECTURE.md](./DASHBOARD_ARCHITECTURE.md) for the full schema, auth guard, and remaining CRUD roadmap.

---

## 7. Cloudinary & YouTube Integration Strategies

### 7.1 Cloudinary Integration (Photography & Stills)
1. **Store `publicId` only:** Never hardcode `https://res.cloudinary.com/...` URLs in content files.
2. **Custom `next/image` Loader (`src/lib/cloudinary.ts`):**
   - Builds URLs in the form:
     `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,c_limit,w_${width}/${publicId}`
   - Supports optional `c_fill,g_${gravity}` for uniform aspect-ratio cards.
   - `f_auto` serves AVIF/WebP automatically based on browser `Accept` headers; `q_auto` balances visual fidelity and byte size.
3. **Blur Placeholders (LQIP):**
   - Helper `getCloudinaryBlurUrl(publicId)` generates a tiny (~1 KB) blurred transform:
     `f_auto,q_10,w_24,e_blur:800`.
4. **Delivery-only Client Exposure:**
   - Only `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is needed in the browser. No Cloudinary API keys or secrets are ever exposed or required at runtime.

### 7.2 YouTube Unlisted Video Integration (Cinematography)
1. **Store `videoId` only:** Content files store only the 11-character ID (validated at build/type level).
2. **Privacy-Enhanced Embeds:** Always use `https://www.youtube-nocookie.com/embed/${videoId}` with query parameters:
   - `autoplay=1` (triggered only after user clicks the facade)
   - `rel=0` (limits related videos to the same channel)
   - `playsinline=1` (smooth mobile playback)
3. **Facade Pattern (`YouTubeFacade.tsx`):**
   - **Initial render:** Displays a high-resolution poster image (`posterOverride` from Cloudinary preferred for colour-graded consistency; falls back to `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`) inside an `aspect-video` (or `2.39/1`) container with an accessible `<button aria-label="Play {title}">` styled in `#993329`.
   - **On click:** Replaces the poster with the `<iframe>` (`allow="autoplay; encrypted-media; picture-in-picture; fullscreen"`).
   - **Result:** Zero YouTube player JavaScript, zero tracking cookies, and zero network overhead until the viewer explicitly plays a film.

---

## 8. Image Optimisation, Lazy Loading & Video-Loading Strategy

| Surface | Loading Strategy | Sizes / Sizing Strategy |
| :--- | :--- | :--- |
| **Home Hero / First 2 Featured Cards** | `priority` (`fetchPriority="high"`, eager) | `sizes="(max-width: 768px) 100vw, 50vw"` |
| **Below-the-Fold Grid Cards** | Native `loading="lazy"` (default in `next/image`) | `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"` |
| **Project Detail Gallery (`/work/[slug]`)** | First frame eager, remaining frames `loading="lazy"` | `sizes="(max-width: 1024px) 100vw, 80vw"` |
| **Lightbox Full-Screen View** | Loads high-res (`w_1920` / `w_2400`) on open; prefetches `index + 1` and `index - 1` | `100vw` |
| **YouTube Unlisted Videos** | Facade pattern; iframe deferred until click | Intrinsic `aspect-video` / `aspect-[2.39/1]` container (`CLS = 0`) |

---

## 9. SEO, Metadata, Accessibility & Responsive Behaviour

### 9.1 SEO & Structured Data
- **Dynamic Metadata:** Every route exports `metadata` or `generateMetadata()` using `src/lib/metadata.ts`:
  - Unique `<title>` (`{Project Title} — Sarthak Rajkunwar Bharija`), `<meta name="description">`, canonical URLs.
  - OpenGraph & Twitter images generated via Cloudinary `c_fill,w_1200,h_630,f_auto,q_auto` transforms of `coverImage.publicId`.
- **Crawlability:** `src/app/sitemap.ts` and `src/app/robots.ts` dynamically include `/`, `/photography`, `/cinematography`, `/contact`, and all `/work/[slug]` pages.
- **JSON-LD:** `Person` schema on Home/Contact; `CreativeWork` / `VideoObject` schema on project detail pages.

### 9.2 Accessibility (WCAG 2.1 AA)
- **Landmarks & Navigation:** `<header>`, `<nav aria-label="Primary">`, `<main id="main-content">`, `<footer>`, plus `SkipLink`.
- **Lightbox Accessibility:** `role="dialog"`, `aria-modal="true"`, focus trap while open, `Escape` to close, `ArrowLeft`/`ArrowRight` to step frames, focus restored to the triggering thumbnail on close.
- **Motion:** Respect `prefers-reduced-motion: reduce` for all hover/page/lightbox transitions.
- **Forms:** Explicit `<label>` associations, `aria-invalid`, and `aria-live="polite"` status announcements.

### 9.3 Responsive Behaviour
- Mobile-first single-column editorial flow (`< 640px`), transitioning to 2-column (`md`) and 3-column (`lg`) grids with generous negative space (`gap-6` to `gap-12`).
- Every media container reserves explicit aspect ratio (`aspect-[...]` or `width`/`height` attributes) to guarantee **Cumulative Layout Shift (`CLS`) = 0**.

---

## 10. Environment Variables, Security, Error Handling & Deployment Readiness

### 10.1 Environment Variables
```env
# Public (safe for client bundle — delivery only)
NEXT_PUBLIC_SITE_URL=https://sarthakbharija.com
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name

# Server-only (never prefixed with NEXT_PUBLIC_)
CONTACT_TO_EMAIL=studio@sarthakbharija.com
RESEND_API_KEY=re_xxxxxxxxx
```
- `.env.local` is gitignored; `.env.example` documents required keys without values.
- Server-side check in `src/lib/cloudinary.ts` throws a clear build/runtime error if `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is missing.

### 10.2 Security Practices
- **Security Headers (`next.config.ts`):**
  - `Content-Security-Policy`: Restricts `img-src` to `'self' https://res.cloudinary.com https://i.ytimg.com data:` and `frame-src` to `https://www.youtube-nocookie.com`.
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`.
- **Contact Endpoint Hardening (`/api/contact`):**
  - Strict input validation & length caps (`src/lib/validation.ts`).
  - Hidden honeypot field (`website`) to silently drop bot submissions.
  - Per-IP rate limiting (`src/lib/rate-limit.ts`) returning `429 Too Many Requests`.

### 10.3 Error Handling & Loading States
- **Route-level Boundaries:** `src/app/error.tsx` (friendly recovery UI with retry button), `src/app/not-found.tsx` (branded 404 with link back to Selected Work).
- **Streaming / Loading:** `loading.tsx` skeletons matching `#faf8f3` / `#f1ede4` palette to prevent jarring flashes.
- **Media Fallbacks:** Graceful error state if a Cloudinary ID or YouTube thumbnail fails to load (never breaks layout).

### 10.4 Deployment Readiness Checklist
- [ ] `npm run build` completes with zero TypeScript or ESLint errors.
- [ ] All static routes and `/work/[slug]` pages pre-rendered via `generateStaticParams`.
- [ ] Environment variables configured in hosting provider (e.g., Vercel).
- [ ] Custom domain, HTTPS, and canonical `NEXT_PUBLIC_SITE_URL` verified.
- [ ] Lighthouse targets verified: Performance ≥ 95, Accessibility = 100, Best Practices = 100, SEO = 100.

---

## 11. Implementation Roadmap

1. **Phase 1 — Project Scaffolding & Design Tokens**
   - Initialize Next.js (App Router, TypeScript, Tailwind CSS), configure `tsconfig.json`, `next.config.ts`, `.env.example`, and `globals.css` (`#faf8f3`, `#993329`, typography).
2. **Phase 2 — Types, Content Registry & Media Utilities**
   - Implement `src/types/*`, `src/lib/cloudinary.ts`, `src/lib/youtube.ts`, and initial placeholder/seed data in `src/content/*`.
3. **Phase 3 — Shared Layout & Reusable Components**
   - Build `SiteHeader`, `MobileNav`, `SiteFooter`, `CloudinaryImage`, `YouTubeFacade`, `LightboxModal`, and `ProjectCard`.
4. **Phase 4 — Page Implementations**
   - Build `/` (Home / Selected Work), `/photography`, `/cinematography`, `/work/[slug]`, and `/contact`.
5. **Phase 5 — Contact API, SEO & Quality Audit**
   - Implement `/api/contact`, `sitemap.ts`, `robots.ts`, JSON-LD, keyboard/a11y testing, and responsive/CWV verification.
6. **Phase 6 — Content Population & Launch**
   - Replace seed entries with Sarthak's final Cloudinary `publicId`s and unlisted YouTube `videoId`s, verify `next build`, and deploy.

---

## 12. Decisions Requiring Approval

Before proceeding to Phase 1 implementation, please confirm the following architectural choices:

1. **Project Detail URL Convention:**
   - *Recommended:* `/work/[slug]` (unified for both photography series and films).
   - *Alternative:* `/projects/[slug]` or discipline-nested (`/photography/[slug]` and `/cinematography/[slug]`).
2. **Which Items Get Individual Detail Pages?**
   - *Recommended:* `hasDetailPage: true` for multi-image photo series and full films; standalone stills open directly in the Lightbox on `/photography`.
3. **Content Management for v1:**
   - *Recommended:* Typed TypeScript files in `src/content/` (zero CMS cost, git-backed, instant builds).
   - *Alternative:* External headless CMS (e.g., Sanity) if non-developer editing via a web dashboard is required from day one.
4. **Cloudinary Integration:**
   - *Recommended:* Custom ~25-line `next/image` loader (`src/lib/cloudinary.ts`) with zero extra dependencies.
   - *Alternative:* `next-cloudinary` (`CldImage`) package.
5. **Contact Form Delivery:**
   - *Recommended:* `/api/contact` Route Handler using **Resend** (free tier covers 3,000 emails/month) + direct `mailto:` fallback.
   - *Alternative:* Static `mailto:` link only, or a different email provider (Nodemailer/SMTP, Formspree).
6. **Typography Direction:**
   - *Recommended:* Editorial serif display font (e.g., *Cormorant Garamond* or *Instrument Serif*) paired with a clean sans-serif UI font (e.g., *Inter* or *Plus Jakarta Sans*) via `next/font/google`.
