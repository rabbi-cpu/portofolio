# Architecture Blueprint

System design for a full-stack portfolio site: a fast public showcase plus a private,
unlisted admin CMS. The document is written for both engineers and reviewers.

## 1. System Overview & Tech Stack

A Next.js frontend (`./client`, App Router) serves the public site and admin UI. A
standalone Express + TypeScript API (`./server`) owns authentication, data access and
media uploads. Server Components handle data-heavy rendering; Client Components are used
only where interactivity or 3D is required.

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js (App Router) + TypeScript strict | SSR/ISR, caching, type safety |
| API | Express 5 + TypeScript (`./server`) | Small, explicit HTTP layer deployable independently |
| Styling | Tailwind CSS + DaisyUI | Utility speed + accessible component primitives |
| Motion | Framer Motion | Declarative, tree-shakeable UI motion |
| 3D | Three.js + R3F + Drei (single canvas) | High-impact hero/skills visuals, tightly budgeted |
| Data | MongoDB Native Driver | No ODM overhead; full control over queries/aggregations |
| Media | Cloudinary | Upload, storage, and on-the-fly optimization |
| Auth | Better Auth + Resend (in `./server`) | Email/password sessions, verification, HTTP-only cookies |

**Why MongoDB Native Driver, not Mongoose.** The schema is small and stable. The native
driver gives predictable performance, fewer dependencies, and direct access to
aggregation pipelines. Types are owned by the project (`src/types`), not an ODM.

**Why Cloudinary.** Images are uploaded once and delivered as optimized WebP/AVIF via
`f_auto,q_auto`, with responsive transforms. This avoids storing binaries in MongoDB and
keeps image logic out of the app server.

**Why selective 3D.** WebGL is expensive. Exactly one canvas is allowed, behind lazy
loading and an off-screen pause. Everything else (hero/about/projects) uses CSS 3D
transforms, which are cheap and accessible.

## 2. Folder Structure

```
.
├── AGENTS.md                  # Agent/contributor rules
├── docs/ARCHITECTURE.md       # This blueprint
├── .env.example
├── client/                    # Next.js frontend
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx     # Root layout, fonts, providers
│   │   │   ├── page.tsx       # Public home
│   │   │   ├── globals.css    # Tailwind, DaisyUI theme, utilities
│   │   │   └── admin/         # Unlisted login + CMS screens
│   │   ├── components/
│   │   │   ├── layout/        # Navbar, Footer, Shell
│   │   │   ├── sections/      # Hero, About, Skills, Projects...
│   │   │   ├── three/         # SkillsSphere (the only WebGL canvas)
│   │   │   ├── ui/            # Buttons, cards, preloader, primitives
│   │   │   └── admin/         # CMS forms and tables
│   │   ├── data/              # Static seed/fallback content
│   │   ├── lib/               # API client, auth helpers, utils
│   │   └── types/             # Shared TypeScript models
│   └── next.config.ts
└── server/                    # Standalone Express + Better Auth API
    ├── src/
    │   ├── config/            # env, db, auth, cloudinary
    │   ├── controllers/       # Request handlers per resource
    │   ├── middleware/        # requireAdmin, error handler
    │   ├── routes/            # Express routers
    │   ├── validators/        # Zod schemas + ObjectId guard
    │   ├── utils/             # ApiError, async wrapper
    │   ├── types/             # MongoDB document interfaces
    │   ├── app.ts             # Express app + Better Auth handler
    │   └── index.ts           # Bootstrap + Vercel export
    ├── .env.example
    ├── tsconfig.json
    └── vercel.json
```

## 3. Performance Strategy

- **Single WebGL budget.** Only `SkillsSphere` mounts a canvas. It is lazy-loaded with
  `next/dynamic`, capped at `dpr={[1, 1.5]}`, and pauses `frameloop` when off-screen via
  IntersectionObserver.
- **CSS-only preloader.** A 2-second SVG rocket animation (no WebGL), shown once per
  session using `sessionStorage`, with a visible Skip button.
- **CSS 3D elsewhere.** Hero, About, and Projects use transforms/perspective, keeping
  the GPU budget for one canvas.
- **Caching.** Public pages are statically rendered/ISR. Every admin mutation calls
  `revalidatePath('/')` so the public site stays fresh without per-request queries.
- **Images.** Cloudinary `f_auto,q_auto` plus responsive `sizes`; Next Image
  remotePatterns whitelist only `res.cloudinary.com`.
- **Motion.** Respect `prefers-reduced-motion` globally; disable smooth scroll and
  animation durations when requested.

## 4. Database Collections

Database name comes from `MONGODB_DB`; one connection is cached across hot reloads.

| Collection | Purpose | Key fields |
| --- | --- | --- |
| `user`, `session`, `account`, `verification` | Better Auth tables (managed by the library) | `email`, `emailVerified`, `token`, `expiresAt` |
| `projects` | Portfolio projects | `title`, `slug`, `summary`, `description`, `tech[]`, `imageUrl`, `liveUrl`, `repoUrl`, `featured`, `published`, `order`, `createdAt` |
| `skills` | Skill catalog for sphere + grid | `name`, `category`, `icon`, `status` (`confident`/`learning`), `order` |
| `education` | Timeline entries | `institution`, `degree`, `field`, `startYear`, `endYear`, `description`, `order` |
| `messages` | Contact form inbox | `name`, `email`, `subject`, `message`, `read`, `createdAt` |
| `profile` | Singleton site owner | `name`, `role`, `bio`, `avatarUrl`, `resumeUrl`, `socials`, `updatedAt` |

Indexes: unique on `projects.slug`, descending `messages.createdAt`, ordering indexes on
`skills`/`education`, plus Better Auth's own unique `user.email` and session indexes.

## 5. Auth & Security Flow

1. **Whitelist.** `databaseHooks.user.create.before` throws
   `APIError("FORBIDDEN")` unless the email matches `ADMIN_EMAIL`, so no other account
   can ever be created.
2. **Password storage.** Better Auth's email/password provider hashes passwords
   (scrypt) — plaintext is never stored or logged.
3. **Email verification.** `requireEmailVerification` blocks sign-in until the Resend
   link is opened; `autoSignInAfterVerification` then issues a session.
4. **Cookie session.** HTTP-only cookies with `SameSite=None; Secure` in production
   (`Lax` in development) and `trustedOrigins: [CLIENT_URL]` for cross-origin cookies.
5. **Route protection.** `requireAdmin` calls `getSession` and rejects with `401` when
   unauthenticated, or `403` when the email is not the admin or is unverified.
6. **Input safety.** Zod validates every body; Mongo filters are typed and every `:id`
   is checked with `ObjectId.isValid` before use. Secrets stay server-side.
7. **Transport order.** CORS runs first with credentials, Better Auth is mounted before
   `express.json()` so its request stream is never consumed, then API routes and a
   centralized error handler.

## 6. Phased Implementation Roadmap

**Phase 1 — Foundation (done).** Next.js, dependencies, theme, folders, docs, utils.
**Phase 2 — Public UI & Selective 3D.** Layout, sections, SVG preloader, single
`SkillsSphere` + 2D grid, CSS 3D cards, responsive polish.
**Phase 3 — Data & Admin CMS.** MongoDB client, typed models, API route handlers,
Cloudinary uploads, auth flow, admin dashboard, `revalidatePath` on mutations.
**Phase 4 — Audit & Deploy.** Accessibility, performance (Lighthouse), security review,
environment setup, Vercel deployment.

## 7. Standalone API Server (`./server`)

The backend is a separate Express 5 + TypeScript service using the MongoDB Native
Driver and Better Auth. It is independent of the Next.js frontend and can be deployed
to Vercel as a serverless function (`src/index.ts` exports `app`; `vercel.json` routes
all traffic to it). Locally it runs with `tsx watch` and listens on `PORT`.

| Route | Access | Notes |
| --- | --- | --- |
| `GET /api/health` | Public | Server uptime + MongoDB ping |
| `/api/auth/*` | Public | Better Auth (sign-up, sign-in, verify, session) |
| `GET /api/projects`, `GET /api/projects/:id` | Public | Only `published` docs; admins see all |
| `POST/PATCH/DELETE /api/projects[/:id]` | Admin | Zod-validated, unique slug |
| `/api/skills[/:id]` | Public `GET`, Admin writes | `status` label only, no percentages |
| `/api/education[/:id]` | Public `GET`, Admin writes | Ordered timeline |
| `GET/PATCH /api/profile` | Public `GET`, Admin PATCH | Singleton upsert |
| `POST /api/messages` | Public | Zod + honeypot + rate limit |
| `GET/PATCH/DELETE /api/messages[/:id]` | Admin | Inbox, mark read, delete |
| `POST /api/upload` | Admin | Multipart image → Cloudinary `rabby-portfolio` |

Environment variables (`server/.env`): `PORT`, `MONGODB_URI`, `MONGODB_DB`,
`BETTER_AUTH_SECRET` (32+ chars), `BETTER_AUTH_URL` (API origin), `CLIENT_URL`
(frontend origin), `ADMIN_EMAIL`, `RESEND_API_KEY`, and the three Cloudinary keys.
The admin account is created through Better Auth sign-up using `ADMIN_EMAIL`; any
other email is rejected at the database hook.

```bash
cd server
npm install
cp .env.example .env
npm run dev      # tsx watch
npm run build    # tsc -> dist
npm start        # node dist/index.js
```
