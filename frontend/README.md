# TaskFlow Frontend

Next.js 15 App Router frontend for **TaskFlow** — featuring public SEO marketing pages (`/`, `/features`, `/pricing`, `/security`), organization onboarding (`/signup`, `/login`), and the authenticated workspace (`/dashboard`, `/assignedTask`, `/createTask`, `/editTask/[id]`, `/team`, `/analytics`, `/settings`).

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

## Environment Variables

- `NEXT_PUBLIC_BACKEND_SERVER` — Backend API URL (e.g. `http://localhost:5000`)
- `NEXT_PUBLIC_SITE_URL` — Public site URL used for canonical metadata, `robots.txt`, and `sitemap.xml`

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

## SEO & Interlinking Configuration

Update `frontend/lib/siteConfig.ts` to customize brand metadata, internal routes, and the `PORTFOLIO_PROJECTS` links shown in the footer.
