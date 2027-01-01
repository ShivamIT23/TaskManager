import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Columns3,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { Button } from "@taskShivManager/components/ui/button";

export const metadata: Metadata = {
  title: "Features — Multi-Tenant RBAC, Kanban, Approvals & Audit Logs",
  description:
    "Explore TaskSignOff's enterprise task management features: isolated organization workspaces, 5-tier RBAC, approval workflows, real-time Kanban, subtasks, comments, analytics, and audit logs.",
  alternates: { canonical: "/features" },
};

const FEATURES = [
  {
    icon: Building2,
    title: "Multi-Tenant Organization Workspaces",
    description:
      "Every company gets its own isolated workspace slug, task prefix (e.g., ACM-101), rotatable invite code, and governance settings. Zero data leakage between orgs.",
  },
  {
    icon: ShieldCheck,
    title: "Granular 5-Tier RBAC",
    description:
      "Owner, Admin, Manager, Member, and Viewer roles enforced directly in Express API middleware and mirrored in the UI so users only see actions they can perform.",
  },
  {
    icon: Columns3,
    title: "Kanban Board & List Views",
    description:
      "Switch smoothly between status columns (Todo, In Progress, Review, Blocked, Completed) and a dense filterable list with inline status updates.",
  },
  {
    icon: CheckCircle2,
    title: "Configurable Approval Workflows",
    description:
      "Enable update or delete approval policies at the organization level. Requests appear with Approve/Reject actions and notify reviewers instantly.",
  },
  {
    icon: MessageSquare,
    title: "Subtasks, Tags & Live Comments",
    description:
      "Break complex deliverables into trackable checklists, estimate hours, tag workstreams, and collaborate inside task comment threads.",
  },
  {
    icon: Bell,
    title: "Real-Time Socket.IO Notifications",
    description:
      "Organization-scoped WebSocket rooms keep dashboards synced live and deliver instant alerts when tasks are assigned, updated, commented on, or approved.",
  },
  {
    icon: BarChart3,
    title: "Executive Analytics Dashboard",
    description:
      "Monitor completion rate, overdue tasks, status and priority breakdowns, member workload capacity, and a 7-day completion trend.",
  },
  {
    icon: Activity,
    title: "Compliance-Ready Audit Logs",
    description:
      "Track who created, edited, deleted, invited, or changed roles with timestamped immutable activity records available to Owners and Admins.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-slate-100 bg-slate-50 py-16">
          <div className="container mx-auto max-w-5xl px-4 text-center sm:px-6">
            <p className="text-sm font-semibold text-blue-700">Platform Features</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Built for teams that outgrew simple todo apps
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Every capability inside TaskSignOff is designed for multi-user
              organizations needing accountability, speed, and security.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {f.title}
                    </h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {f.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="container mx-auto mt-14 max-w-4xl px-4 text-center">
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/signup">
                <Button size="lg" className="bg-slate-900 text-white hover:bg-slate-800">
                  Create Your Organization
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline">
                  View Pricing Plans
                </Button>
              </Link>
              <Link href="/security">
                <Button size="lg" variant="ghost">
                  Review Security &amp; RBAC
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
