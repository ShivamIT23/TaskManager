# TaskSignOff — Enterprise Task Management & Organization RBAC

TaskSignOff is a multi-tenant B2B task management platform with isolated organization workspaces, 5-tier Role-Based Access Control (RBAC), real-time Socket.IO updates, configurable approval workflows, subtasks, comments, executive analytics, immutable audit logs, and SEO-optimized marketing pages.

## Key Features

- **Multi-Tenant Organizations**: Create isolated company workspaces (`owner` role) with unique slugs, rotatable 12-char invite codes, and role-locked email invitation links.
- **5-Tier RBAC Governance**: Server-enforced permissions across `owner`, `admin`, `manager`, `member`, and `viewer` roles with hierarchy safeguards and member deactivation.
- **Full Task Workflow**: Human-readable task keys (e.g., `ACM-101`), priority levels (`urgent`, `high`, `medium`, `low`), statuses (`todo`, `in-progress`, `review`, `blocked`, `completed`), inline status switching, Grid & Kanban Board views, tags, estimated/actual hours, subtasks checklists, and live comment threads.
- **Approval Workflows**: Organization-level toggles for requiring manager/admin sign-off on task updates or deletions, with one-click Approve/Reject actions.
- **Real-Time Notifications & Sync**: Authenticated, role-scoped Socket.IO rooms (`org:<id>:readers` and `user:<id>`) keep authorized dashboards synced live without leaking restricted tasks.
- **Executive Analytics & Audit Logs**: MongoDB `$facet`-aggregated completion rate, overdue tasks, status/priority distribution, member workload, 7-day velocity chart, and immutable activity audit trail.
- **Security Hardening**: Escaped regex search (ReDoS protection), HTML-escaped email templates, sliding-window rate limiting on auth/invite routes, expiring 7-day JWTs, salted bcrypt hashing, strict CORS, and fail-fast production env checks.
- **SEO & Interlinking**: Server-rendered marketing pages (`/`, `/features`, `/pricing`, `/security`), dynamic `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, Open Graph & Twitter metadata, JSON-LD (`SoftwareApplication`, `WebSite`, `Organization`, `FAQPage`), and cross-project portfolio interlinking configured in `frontend/lib/siteConfig.ts`.

## RBAC Permission Matrix

| Capability | Owner | Admin | Manager | Member | Viewer |
| --- | :---: | :---: | :---: | :---: | :---: |
| View all org tasks | Yes | Yes | Yes | Own only | Yes |
| Create & assign tasks to team | Yes | Yes | Yes | Self only | — |
| Update status on tasks | Yes | Yes | Yes | Own only | — |
| Approve / reject pending actions | Yes | Yes | Yes | — | — |
| Invite org members | Yes | Yes | Member/Viewer | — | — |
| Manage member roles & status | Yes | Below Admin | — | — | — |
| View audit logs & org settings | Yes | Yes | — | — | — |

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS, Zustand, Radix UI / shadcn-style components, Lucide Icons, Socket.IO Client
- **Backend**: Node.js, Express 5, MongoDB (Mongoose 8), Socket.IO 4, JWT, bcryptjs, Nodemailer
- **Testing**: Built-in Node.js test runner (`node --test`)

## Project Structure

```text
TaskManager/
├── Backend/
│   ├── middlewares/       # JWT auth (populated org) & RBAC permission checks
│   ├── models/            # Organization, User, Invitation, Task, Notification, ActivityLog
│   ├── routes/            # auth.js, org.js, task.js, notifications.js
│   ├── sockets/           # Authenticated, role-scoped Socket.IO rooms
│   ├── tests/             # Unit tests for security helpers, RBAC & rate limiting
│   ├── utils/             # permissions, security, rateLimit, sendEmail, logActivity
│   └── server.js
└── frontend/
    ├── app/               # /, /features, /pricing, /security, /login, /signup,
    │                      # /dashboard, /assignedTask, /createTask, /editTask/[id],
    │                      # /team, /analytics, /settings, robots.ts, sitemap.ts, manifest.ts
    ├── components/        # Home (NavBar, Footer) & DashBoard (NavBar, TaskCard) & ui/
    ├── lib/               # api.ts, fetchTasks.ts, siteConfig.ts
    └── store/             # authStore.ts, taskStore.ts, userList.ts, socketStore.ts
```

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/ShivamIT23/TaskManager.git
cd TaskManager
```

### 2. Configure Environment Variables

Copy the example env files and fill in your values:

- `Backend/.env.example` → `Backend/.env`:
  - `PORT` (default `5000`)
  - `MONGO_URI` (MongoDB connection string)
  - `JWT_SECRET` (strong random secret — required in production)
  - `FRONTEND_URL` (comma-separated allowed origins, e.g. `http://localhost:3000` — required in production)
  - `EMAIL_USER` / `EMAIL_PASS` (optional SMTP credentials; emails safely no-op if omitted)
- `frontend/.env.example` → `frontend/.env`:
  - `NEXT_PUBLIC_BACKEND_SERVER` (e.g. `http://localhost:5000`)
  - `NEXT_PUBLIC_SITE_URL` (your deployed public URL for canonical tags, `robots.txt`, and `sitemap.xml`)

### 3. Install Dependencies & Run

**Backend:**
```bash
cd Backend
npm install
npm test      # run unit tests
npm run dev   # starts API on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run build
npm run dev   # starts app on http://localhost:3000
```

## API Overview

- **Auth**: `POST /api/auth/register-org`, `POST /api/auth/register-invite`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/users`
- **Organization**: `GET /api/org`, `PATCH /api/org`, `POST /api/org/rotate-invite-code`, `GET /api/org/members`, `PATCH /api/org/members/:id/role`, `PATCH /api/org/members/:id/status`, `GET/POST /api/org/invitations`, `DELETE /api/org/invitations/:id`, `GET /api/org/analytics`, `GET /api/org/audit-logs`
- **Tasks**: `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id`, `POST /api/tasks/:id/approve`, `POST /api/tasks/:id/reject`, `POST/PATCH/DELETE /api/tasks/:id/subtasks`, `POST /api/tasks/:id/comments`
- **Notifications**: `GET /api/notifications`, `PATCH /api/notifications/:id/seen`, `PATCH /api/notifications/seen-all`

## Cross-Project Interlinking

Edit `PORTFOLIO_PROJECTS` inside `frontend/lib/siteConfig.ts` to add live links to your other portfolio projects. They automatically render in the SEO footer across all marketing pages.

## License

Licensed under the MIT License — see [LICENSE](LICENSE).
