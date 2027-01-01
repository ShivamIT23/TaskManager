export interface PortfolioProject {
  name: string;
  description: string;
  url: string;
  category: string;
}

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://tasksignoff.opnixlabs.com";

export const SITE_CONFIG = {
  name: "TaskSignOff",
  tagline: "Enterprise Task Management & Organization RBAC Workspace",
  description:
    "TaskSignOff is a multi-tenant B2B task management platform with organization workspaces, role-based access control (RBAC), real-time status updates, approval workflows, subtasks, audit logs, and team analytics.",
  url: SITE_URL,
  author: "Shivam",
  authorGithub: "https://github.com/ShivamIT23",
  repoUrl: "https://github.com/ShivamIT23/TaskManager",
  keywords: [
    "task management software",
    "organization task manager",
    "enterprise RBAC task management",
    "team collaboration tool",
    "multi-tenant project management",
    "task approval workflow",
    "real-time task tracking",
    "kanban board for teams",
    "role-based access control",
    "audit logs task manager",
    "B2B SaaS task manager",
    "TaskSignOff",
  ],
};

// Internal app routes used across navigation, footer, breadcrumbs, and sitemap
export const INTERNAL_LINKS = {
  product: [
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Security & RBAC", href: "/security" },
    { label: "Create Organization", href: "/signup" },
  ],
  workspace: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Assigned Tasks", href: "/assignedTask" },
    { label: "Create Task", href: "/createTask" },
    { label: "Team & Roles", href: "/team" },
    { label: "Analytics & Audit", href: "/analytics" },
    { label: "Org Settings", href: "/settings" },
  ],
  account: [
    { label: "Login", href: "/login" },
    { label: "Sign Up", href: "/signup" },
    { label: "Join with Invite Code", href: "/signup?mode=join" },
  ],
};

/**
 * Cross-project interlinking config.
 * Replace or extend these entries with the live URLs of your other portfolio projects
 * to pass SEO authority and help visitors explore your full suite.
 */
export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    name: "TaskSignOff (This Project)",
    description: "Multi-tenant org task manager with RBAC, approvals & real-time updates.",
    url: SITE_URL,
    category: "B2B SaaS",
  },
  {
    name: "GitHub Portfolio & Source",
    description: "Browse all open-source repositories, full-stack apps, and tools by Shivam.",
    url: "https://github.com/ShivamIT23",
    category: "Open Source",
  },
  {
    name: "TaskManager Repository",
    description: "Inspect the TaskSignOff frontend, Express API, Socket.IO server, and docs.",
    url: "https://github.com/ShivamIT23/TaskManager",
    category: "Source Code",
  },
];
