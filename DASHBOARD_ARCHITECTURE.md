# Owner Dashboard & Database Architecture — Sarthak Rajkunwar Bharija Portfolio

> **Status:** Foundation Implemented (Schema, Migrations, Seed, Neon Auth, `/admin/login`, `/admin` Guard, and Public DB Reads Complete; Full CRUD UI Pending)  
> **Companion Document:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
> **Database:** Neon PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM  
> **Authentication:** Neon Auth (Managed Better Auth via `@neondatabase/auth` — **no deprecated Stack Auth**)  
> **Validation:** Zod  
> **Media:** Cloudinary (Signed Uploads + Optimized Delivery) & YouTube Unlisted Embeds  
> **Design Tokens:** Background `#faf8f3` · Primary Accent `#993329`

---

## 1. Overview & Architectural Goals

This document specifies the upgrade of the Sarthak Rajkunwar Bharija portfolio from static TypeScript content modules (`src/content/*.ts`) to a **database-driven architecture** backed by **Neon PostgreSQL**, **Drizzle ORM**, and a protected **owner-only dashboard (`/admin`)** secured by **Neon Auth (Managed Better Auth)**.

### Core Constraints
1. **Zero public disruption:** All existing public routes (`/cinematography`, `/photography`, `/ai-videography`, `/contact`, and `/[discipline]/[slug]`), Suspense boundaries, `#faf8f3` / `#993329` visual design, and redirects (`/` and `/work/*` → `/cinematography`) remain intact.
2. **Published-only public visibility:** Public pages, `generateStaticParams`, `generateMetadata`, and `sitemap.xml` strictly query `status = 'published'`. Draft projects are visible only inside `/admin`.
3. **Owner-only access:** No public sign-up flow. Authentication uses Neon Managed Better Auth, paired with an explicit `admin_users` allowlist check on every server-side request and mutation.
4. **Zero-loss migration:** All six existing video projects migrate into PostgreSQL with their exact titles, slugs, YouTube IDs, discipline assignments, and display order preserved.

---

## 2. Database Schema & Relationships (Drizzle ORM)

All schema definitions live in `src/db/schema.ts` and are managed via `drizzle-kit` migrations (`drizzle/`).

### 2.1 Entity Relationship Diagram

```mermaid
erDiagram
    projects ||--o{ project_media : "has many (snapshots / gallery / cover)"
    admin_users {
        uuid id PK
        text auth_user_id UK
        text email UK
        text name
        text role
        boolean is_active
        timestamp created_at
        timestamp last_login_at
    }
    projects {
        uuid id PK
        text slug UK
        text title
        enum discipline
        text category
        integer year
        text location
        text client
        text summary
        enum status
        boolean featured
        integer sort_order
        varchar youtube_video_id
        text youtube_url
        text cover_public_id
        text cover_alt
        integer cover_width
        integer cover_height
        jsonb credits
        boolean has_detail_page
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }
    project_media {
        uuid id PK
        uuid project_id FK
        enum role
        text cloudinary_public_id
        text alt
        text caption
        integer width
        integer height
        text gravity
        integer sort_order
        timestamp created_at
    }
```

### Implemented Tables (`src/db/schema.ts` & `drizzle/0000_quick_umar.sql`)
- `videos` (`id` uuid PK, `title`, `slug` unique, `description`, `category` `video_category` enum `'cinematography' | 'ai_videography'`, `youtube_video_id`, `cover_image_url`, `year`, `is_published`, `sort_order`, `created_at`, `updated_at` with `set_updated_at()` trigger)
- `video_snapshots` (`id` uuid PK, `video_id` FK → `videos.id` `ON DELETE CASCADE`, `image_url`, `cloudinary_public_id`, `alt_text`, `sort_order`, `created_at`)
- `photographs` (`id` uuid PK, `title`, `description`, `image_url`, `cloudinary_public_id`, `alt_text`, `width`, `height`, `is_published`, `sort_order`, `created_at`, `updated_at` with `set_updated_at()` trigger)
- `admin_users` (`auth_user_id` uuid PK matching `neon_auth.user.id`, `created_at`)

### Provisioning the First Administrator (Manual Secure Procedure)
1. Create the owner user in **Neon Console → Auth → Users** (email + password; public sign-up is disabled via `disable_sign_up: true`).
2. Copy the user's `id` (UUID) from `neon_auth.user` (or Neon Console).
3. Insert that UUID into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (auth_user_id) VALUES ('<neon-auth-user-uuid>') ON CONFLICT DO NOTHING;
   ```
4. Sign in at `/admin/login`. Any authenticated user not present in `public.admin_users` is denied access (`?error=unauthorized`).

1. **Enums:**
   - `project_discipline`: `'cinematography' | 'photography' | 'ai-videography'`
   - `project_status`: `'draft' | 'published'`
   - `media_role`: `'cover' | 'snapshot' | 'gallery'`

2. **`projects` Table:**
   - `id`: `uuid('id').defaultRandom().primaryKey()`
   - `slug`: `text('slug').notNull()` (unique per discipline via composite unique index `(discipline, slug)`)
   - `title`: `text('title').notNull()`
   - `discipline`: `projectDisciplineEnum('discipline').notNull()`
   - `category`: `text('category')` (nullable — hidden when unset)
   - `year`: `integer('year')` (nullable — never fabricated)
   - `location`: `text('location')` (nullable)
   - `client`: `text('client')` (nullable)
   - `summary`: `text('summary')` (nullable)
   - `status`: `projectStatusEnum('status').default('draft').notNull()`
   - `featured`: `boolean('featured').default(false).notNull()`
   - `sortOrder`: `integer('sort_order').default(0).notNull()`
   - `youtubeVideoId`: `varchar('youtube_video_id', { length: 11 })` (nullable)
   - `youtubeUrl`: `text('youtube_url')` (nullable — preserves raw pasted URL for admin editing)
   - `coverPublicId`: `text('cover_public_id')` (nullable — overrides YouTube thumbnail when set)
   - `coverAlt`: `text('cover_alt')` (nullable)
   - `coverWidth`: `integer('cover_width')` (nullable)
   - `coverHeight`: `integer('cover_height')` (nullable)
   - `credits`: `jsonb('credits').$type<ProjectCredit[]>()` (nullable)
   - `hasDetailPage`: `boolean('has_detail_page').default(true).notNull()`
   - `publishedAt`: `timestamp('published_at', { withTimezone: true })` (nullable)
   - `createdAt`: `timestamp('created_at', { withTimezone: true }).defaultNow().notNull()`
   - `updatedAt`: `timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()`
   - **Indexes:**
     - `projects_discipline_slug_uq`: `uniqueIndex` on `(discipline, slug)`
     - `projects_public_list_idx`: `index` on `(discipline, status, sort_order)`

3. **`project_media` Table:**
   - `id`: `uuid('id').defaultRandom().primaryKey()`
   - `projectId`: `uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' })`
   - `role`: `mediaRoleEnum('role').default('snapshot').notNull()`
   - `cloudinaryPublicId`: `text('cloudinary_public_id').notNull()`
   - `alt`: `text('alt').notNull()`
   - `caption`: `text('caption')` (nullable)
   - `width`: `integer('width').notNull()` (intrinsic width to guarantee `CLS = 0`)
   - `height`: `integer('height').notNull()`
   - `gravity`: `text('gravity').default('auto').notNull()`
   - `sortOrder`: `integer('sort_order').default(0).notNull()`
   - `createdAt`: `timestamp('created_at', { withTimezone: true }).defaultNow().notNull()`
   - **Indexes:**
     - `project_media_order_idx`: `index` on `(project_id, role, sort_order)`

4. **`admin_users` Table:**
   - `id`: `uuid('id').defaultRandom().primaryKey()`
   - `authUserId`: `text('auth_user_id').unique()` (nullable until first sign-in links Better Auth user ID)
   - `email`: `text('email').notNull().unique()` (stored lowercase)
   - `name`: `text('name')`
   - `role`: `text('role').default('owner').notNull()`
   - `isActive`: `boolean('is_active').default(true).notNull()`
   - `createdAt`: `timestamp('created_at', { withTimezone: true }).defaultNow().notNull()`
   - `lastLoginAt`: `timestamp('last_login_at', { withTimezone: true })`

### 2.3 Serverless Database Client (`src/db/index.ts`)
- Uses `neon(process.env.DATABASE_URL!)` from `@neondatabase/serverless` with `drizzle(sql, { schema })` from `drizzle-orm/neon-http` for stateless, connection-pool-safe queries across Next.js Server Components, Server Actions, and Route Handlers.

---

## 3. Authentication & Owner-Only Authorisation

### 3.1 Neon Auth (Managed Better Auth) Setup
Per the official Neon Auth documentation (`@neondatabase/auth`), **deprecated Stack Auth is not used**.

- **Server Auth Instance (`src/lib/auth/server.ts`):**
  ```typescript
  import { createNeonAuth } from "@neondatabase/auth/next/server";

  export const { handler, middleware, getSession, auth } = createNeonAuth();
  ```
- **API Proxy Route (`src/app/api/auth/[...all]/route.ts`):**
  Exports `{ GET, POST }` from `handler`.
- **Client Auth Helper (`src/lib/auth/client.ts`):**
  Uses `createAuthClient` from `@neondatabase/auth/react` for sign-in and sign-out inside `/admin/login` and `AdminHeader`.

### 3.2 Owner-Only Authorisation Flow (No Public Registration)

```text
Request to /admin/* or Server Action or /api/admin/*
   │
   ├──► 1. Edge / Middleware Gate (src/middleware.ts)
   │       • Matches /admin/:path* (excluding /admin/login)
   │       • Fast-path redirect to /admin/login if no session cookie
   │
   └──► 2. Server-Side Authoritative Guard: requireAdmin() (src/lib/auth/require-admin.ts)
           • Calls getSession({ headers: await headers() })
           • If !session?.user?.email -> redirect('/admin/login') or throw 401
           • Queries admin_users WHERE lower(email) = lower(session.user.email) AND is_active = true
           • If no matching active owner row -> throw 403 / redirect('/admin/login?error=unauthorized')
           • Optionally binds auth_user_id and updates last_login_at on first match
```

- **No Self-Registration:** `/admin/login` exposes **sign-in only** (no sign-up tab or registration endpoint). Even if an account exists in Neon Auth, `requireAdmin()` blocks any email not explicitly seeded in `admin_users`.
- **Mandatory Mutation Guard:** Every Server Action and `/api/admin/*` Route Handler invokes `await requireAdmin()` as its first line before parsing/writing any data.

---

## 4. Dashboard Routes & Component Hierarchy (`/admin`)

All `/admin` UI uses the portfolio's existing palette (`#faf8f3` background, `#993329` primary accent, `#1a1917` ink, `#e3ddd0` hairline borders) for a cohesive editorial admin experience.

### 4.1 Route Map

| Route | Purpose | Rendering |
| :--- | :--- | :--- |
| `/admin/login` | Owner sign-in form (no registration) | Server shell + Client form |
| `/admin` | Overview: counts by discipline & status, quick actions | Server Component (`requireAdmin()`) |
| `/admin/projects` | Filterable project list (`Cinematography`, `Photography`, `AI Videography`), inline status toggle, sort order controls, delete | Server Component + Client interactive table |
| `/admin/projects/new` | Create new project (discipline, title, slug auto-gen, YouTube URL/ID, draft/published) | Server shell + Client form |
| `/admin/projects/[id]` | Full project editor: metadata, YouTube URL preview, Cloudinary cover uploader/selector, and snapshot/gallery manager | Server Component + Client editor islands |

### 4.2 Component Hierarchy

```text
AdminLayout (src/app/admin/layout.tsx — Server, calls requireAdmin() except on /admin/login)
├── AdminSidebar / AdminHeader (Brand link to /cinematography + /admin nav + Sign Out)
└── <main>
    ├── AdminOverviewPage (/admin)
    │   └── DisciplineSummaryCards (Published vs. Draft counts)
    ├── AdminProjectsPage (/admin/projects)
    │   ├── DisciplineTabs (All | Cinematography | Photography | AI Videography)
    │   └── ProjectAdminTable (Client: order up/down, status toggle, edit link, delete confirm)
    ├── NewProjectPage (/admin/projects/new)
    │   └── ProjectEditorForm (Client: Zod-validated fields, slug generator, YouTube input)
    └── EditProjectPage (/admin/projects/[id])
        ├── ProjectEditorForm (Client: metadata, status, YouTube URL/ID + live 16:9 preview)
        ├── CoverImageManager (Client: Cloudinary signed upload or clear to fallback to YouTube thumb)
        └── SnapshotManager (Client: Cloudinary multi-upload, alt/caption edit, reorder, delete)
```

---

## 5. Secure Cloudinary Upload, Cover & Snapshot Flows

1. **Signed Upload Endpoint (`POST /api/admin/cloudinary/sign`):**
   - Calls `requireAdmin()` first.
   - Validates `{ folder, discipline, slug }` with Zod.
   - Generates a short-lived signature (`timestamp`, `folder: "sarthak/{discipline}/{slug}"`, `signature`) using `CLOUDINARY_API_SECRET` (strictly server-side).
2. **Direct Browser-to-Cloudinary Upload:**
   - `CloudinaryUploadDropzone` uploads the image directly to Cloudinary using the signed payload—avoiding Next.js body size limits for high-resolution photography.
3. **Persistence:**
   - Cloudinary returns `{ public_id, width, height }`.
   - Client calls Server Action `setProjectCover` or `addProjectMedia` with `{ projectId, cloudinaryPublicId, width, height, alt, caption }` validated by Zod.
4. **Cover Selection Flexibility:**
   - For video projects, `coverPublicId` is optional: when `null`, public cards render `YouTubeThumbnailImage` (`maxresdefault.jpg` → `hqdefault.jpg`); when set, public cards render `CloudinaryImage`.

---

## 6. YouTube URL Input & Extraction

- Admin enters either an 11-character YouTube ID (`uJInJ1CUIsE`) or any YouTube URL (`https://youtu.be/...`, `https://www.youtube.com/watch?v=...`).
- Zod schema (`src/lib/validation/project.ts`) runs `extractYouTubeVideoId()` (already implemented in `src/lib/youtube.ts`) during server-side validation:
  - Stores the canonical 11-char ID in `projects.youtube_video_id`.
  - Stores the raw input in `projects.youtube_url`.
  - Returns a field-level validation error if the ID/URL is malformed.

---

## 7. Server Actions, Validation & Cache Revalidation

All mutations live in `src/actions/projects.ts` and `src/actions/media.ts`.

### 7.1 Standard Mutation Pipeline
1. **Authenticate & Authorise:** `await requireAdmin()`
2. **Validate Input:** `zodSchema.safeParse(rawInput)` → return structured field errors on failure.
3. **Execute Query:** Parameterized Drizzle ORM query on Neon PostgreSQL.
4. **Revalidate Cache:**
   - `revalidatePath("/cinematography")`
   - `revalidatePath("/photography")`
   - `revalidatePath("/ai-videography")`
   - `revalidatePath(\`/${discipline}/${slug}\`)`
   - `revalidatePath("/sitemap.xml")`
   - `revalidatePath("/admin/projects")`
   - `revalidateTag("projects", "max")` (when using `"use cache"` / `cacheTag`)

### 7.2 Public Query Layer (`src/content/index.ts`)
Public selectors (`getProjectsByDiscipline`, `getProjectByDisciplineAndSlug`, `getDetailProjects`, `getAdjacentProjects`) transition to reading from Drizzle ORM with an explicit `eq(projects.status, "published")` filter, preserving exact return types (`Project`) so all public UI components remain unchanged.

---

## 8. Environment Variables

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Server-only | Neon PostgreSQL pooled/serverless connection string (`?sslmode=require`) |
| `NEON_AUTH_BASE_URL` | Server-only | Neon Managed Better Auth endpoint URL from Neon Console |
| `NEON_AUTH_COOKIE_SECRET` | Server-only | 32+ char random secret for signing auth cookies |
| `ADMIN_OWNER_EMAIL` | Server-only | Seeded owner email for `admin_users` allowlist |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public | Cloudinary cloud name for image delivery |
| `CLOUDINARY_API_KEY` | Server-only | Cloudinary API key for signed uploads |
| `CLOUDINARY_API_SECRET` | Server-only | Cloudinary API secret for upload signatures & asset cleanup |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL for metadata & sitemap |
| `CONTACT_TO_EMAIL` | Server-only | Recipient email for `/api/contact` |
| `RESEND_API_KEY` | Server-only | Resend API key for contact form delivery |

---

## 9. Migration of Existing Projects & Implementation Roadmap

### 9.1 Zero-Loss Seed & Migration Strategy (`src/db/seed.ts`)
An idempotent seed script (`npx tsx src/db/seed.ts`) will:
1. Upsert the owner record in `admin_users` using `ADMIN_OWNER_EMAIL`.
2. Upsert all **6 existing video projects** (4 Cinematography + 2 AI Videography) using `onConflictDoUpdate` on `(discipline, slug)` with `status: 'published'`, preserving exact titles, slugs, YouTube IDs, `sort_order`, and empty `snapshots`:
   - `cinematography`: `folkroom-edit` (`uJInJ1CUIsE`, order `1`), `mujtaba-aziz-naza-showreel` (`wd47CJtBPdc`, order `2`), `hazrat-nizamuddin-documentary` (`yo1G8COTpHg`, order `3`), `life-of-a-sculptor-documentary` (`JP8EgCInFpQ`, order `4`).
   - `ai-videography`: `sanatan-premier-league` (`wW2--0siO_c`, order `1`), `5-guarantees-of-karnataka-government` (`1oOuhRTIYY8`, order `2`).
3. Optionally seed existing photography entries when ready.

### 9.2 Phased Implementation Roadmap

1. **Phase 1 — Database & Drizzle Setup:** Install `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`, `zod`, `tsx`; create `src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts`; generate & apply initial migration to Neon.
2. **Phase 2 — Neon Auth & Owner Guard:** Install `@neondatabase/auth`; configure `src/lib/auth/server.ts`, `src/app/api/auth/[...all]/route.ts`, `src/lib/auth/client.ts`, `src/middleware.ts`, `requireAdmin()`, and `/admin/login`.
3. **Phase 3 — Seed & Public Read Switchover:** Run `src/db/seed.ts` to migrate the 6 existing projects; switch `src/content/index.ts` to Drizzle queries (`status = 'published'`) with cache tags and verify all public routes match current output.
4. **Phase 4 — Admin Project CRUD & Reordering:** Build `/admin`, `/admin/projects`, `/admin/projects/new`, and `/admin/projects/[id]` with Zod-validated Server Actions, draft/publish toggles, ordering, and YouTube URL extraction.
5. **Phase 5 — Signed Cloudinary Uploads & Snapshot Manager:** Implement `/api/admin/cloudinary/sign`, `CoverImageManager`, and `SnapshotManager` (`project_media` CRUD + reordering).
6. **Phase 6 — Verification & Hardening:** Verify unauthenticated/non-owner blocks (`401`/`403`), draft isolation from public routes, cache revalidation after edits, `typecheck`, `lint`, and `next build`.
