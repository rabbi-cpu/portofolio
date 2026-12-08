# Portfolio API (`./server`)

Standalone Express 5 + TypeScript API using the MongoDB Native Driver and Better Auth.
The Next.js frontend lives in `../client` and is untouched by this service.

## Setup

```bash
npm install
cp .env.example .env   # fill in Mongo, Resend, Cloudinary, admin email
npm run dev            # tsx watch on http://localhost:4000
```

Production: `npm run build && npm start`. `src/index.ts` also exports `app` for Vercel
(`vercel.json` routes every request to it; set the Vercel project root to `server/`).

## Admin bootstrap

Only `ADMIN_EMAIL` may register. Sign up once with that address, then open the Resend
verification link:

```bash
curl -X POST http://localhost:4000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"a-strong-password","name":"Admin"}'
```

## Endpoints

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/health` | Public |
| ALL | `/api/auth/*` | Public (Better Auth) |
| GET | `/api/projects`, `/api/projects/:id` | Public (published only) |
| POST/PATCH/DELETE | `/api/projects[/:id]` | Admin |
| GET | `/api/skills`, `/api/skills/:id` | Public |
| POST/PATCH/DELETE | `/api/skills[/:id]` | Admin |
| GET | `/api/education`, `/api/education/:id` | Public |
| POST/PATCH/DELETE | `/api/education[/:id]` | Admin |
| GET | `/api/profile` | Public |
| PATCH | `/api/profile` | Admin |
| POST | `/api/messages` | Public (honeypot + rate limit) |
| GET/PATCH/DELETE | `/api/messages[/:id]` | Admin |
| POST | `/api/upload` | Admin (multipart `file`, 5MB, JPEG/PNG/WebP/AVIF) |

Admin requests need the Better Auth session cookie, so browser calls must use
`credentials: "include"` from `CLIENT_URL`.

## Scripts

- `npm run dev` — watch mode via `tsx`
- `npm run build` — type-check and emit to `dist/`
- `npm start` — run compiled JavaScript
- `npm run typecheck` — `tsc --noEmit`
