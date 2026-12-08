# AGENTS.md — Foundation Rules

## Stack
Next.js App Router + TypeScript (strict), Tailwind CSS v4, DaisyUI, Framer Motion, Lucide, Sonner, Zod.
3D: Three.js + `@react-three/fiber` + `@react-three/drei` (selective use only).
Data: MongoDB Native Driver (`mongodb` ONLY — NEVER Mongoose).
Media: Cloudinary (`f_auto,q_auto`). Auth: `bcryptjs` + `jose` + `resend`.

## UI Rules
- Palette: navy `#060913` / `#0B1120`, cyan `#06B6D4`, purple `#8B5CF6`.
- Preloader: lightweight 2s SVG rocket (NO WebGL), `sessionStorage`, Skip button.
- Max ONE WebGL canvas: `SkillsSphere`, lazy-loaded, `dpr={[1, 1.5]}`, pause off-screen.
- Skills section: 3D Sphere on top + 2D Grid directly below. No 3D/2D toggle, no `%` bars.
- Hero/About/Projects use CSS 3D only.

## Security
- No Login/Admin link in public navbar.
- Unlisted `/admin/login`: `ADMIN_EMAIL` + password + `emailVerified === true` + HTTP-only JWT cookie.
- Call `revalidatePath('/')` on all mutations.

## Reference
Read `docs/ARCHITECTURE.md` only when planning new modules, API routes, or database collections.
