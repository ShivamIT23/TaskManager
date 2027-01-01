import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import SplitText from "@taskShivManager/components/SplitText";
import { Button } from "@taskShivManager/components/ui/button";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does organization signup and multi-tenancy work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "When you create an organization in TaskSignOff, you receive an isolated workspace and become its Owner. Every task, team member, comment, notification, and audit log is strictly scoped to your organization.",
      },
    },
    {
      "@type": "Question",
      name: "Which RBAC roles does TaskSignOff support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "TaskSignOff supports five hierarchical roles: Owner, Admin, Manager, Member, and Viewer. Each role enforces server-side permissions for task assignment, status updates, approvals, invitations, and audit logs.",
      },
    },
    {
      "@type": "Question",
      name: "Can managers require approval before tasks are edited or deleted?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Organization Owners and Admins can enable approval policies in Settings so updates or deletion requests route to reviewers with real-time notifications and one-click Approve/Reject controls.",
      },
    },
  ],
};

const CORE_FEATURES = [
  {
    icon: Building2,
    title: "Multi-Tenant Organizations",
    description:
      "Create isolated workspaces per company with unique slugs, rotatable invite codes, and email invitation links.",
  },
  {
    icon: ShieldCheck,
    title: "5-Tier RBAC Governance",
    description:
      "Server-enforced permissions for Owner, Admin, Manager, Member, and Viewer roles with hierarchy safeguards.",
  },
  {
    icon: Zap,
    title: "Real-Time Status & Kanban",
    description:
      "Update statuses from Todo to Completed inline or on a Kanban board. Changes broadcast live via Socket.IO.",
  },
  {
    icon: CheckCircle2,
    title: "Approval Workflows",
    description:
      "Require manager/admin sign-off before sensitive task edits or deletions take effect, with full audit records.",
  },
  {
    icon: BarChart3,
    title: "Executive Analytics",
    description:
      "Track completion rate, overdue tasks, workload distribution per member, and 7-day team velocity in real time.",
  },
  {
    icon: Activity,
    title: "Enterprise Audit Logs",
    description:
      "Every role change, task creation, status transition, approval, and invite is logged for compliance readiness.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white">
          <div className="container mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
            <div className="mx-auto max-w-3xl text-center">
              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-sm hover:border-slate-300"
              >
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                Multi-Tenant RBAC &amp; Audit-Ready Task Management
              </Link>

              <SplitText
                as="h1"
                text="Run every team and task inside one governed workspace."
                highlightText="governed workspace"
                highlightClassName="text-blue-700"
                delay={30}
                duration={0.8}
                className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[60px] leading-[1.12]"
              />

              <p className="mt-6 text-lg leading-relaxed text-slate-600">
                TaskSignOff gives organizations isolated workspaces, 5-tier RBAC,
                one-click status updates, approval workflows, subtasks, live
                comments, and compliance-ready audit logs — built so teams never
                drop a deadline.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="h-12 bg-slate-900 px-6 text-base text-white hover:bg-slate-800"
                  >
                    Create Your Organization
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/signup?mode=join">
                  <Button size="lg" variant="outline" className="h-12 px-6 text-base">
                    Join with Invite Code
                  </Button>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Strict tenant isolation
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Real-time Socket.IO sync
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Zero setup required
                </span>
              </div>
            </div>

            {/* Interactive Workspace Preview Card */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/50 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    Acme Corp · Business Workspace
                  </span>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                  Owner · Full RBAC Access
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Total Tasks</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">128</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Completion Rate</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-700">84%</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Pending Approvals</p>
                  <p className="mt-1 text-2xl font-bold text-amber-600">3</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Active Members</p>
                  <p className="mt-1 text-2xl font-bold text-blue-700">24</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {[
                  {
                    key: "ACM-142",
                    title: "Finalize Q4 SOC 2 Access Review",
                    badge: "Urgent",
                    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
                    status: "In Progress",
                    assignee: "Priya N.",
                  },
                  {
                    key: "ACM-143",
                    title: "Launch Multi-Region Billing API",
                    badge: "High",
                    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
                    status: "Review",
                    assignee: "Rohan K.",
                  },
                  {
                    key: "ACM-144",
                    title: "Onboard Enterprise Sales Pod",
                    badge: "Medium",
                    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
                    status: "Completed",
                    assignee: "Maya S.",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-slate-500">
                        {item.key}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-medium ${item.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>{item.assignee}</span>
                      <span className="font-medium text-slate-700">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <SplitText
                as="h2"
                text="Everything a growing organization expects for $50/mo"
                animateOnMount={false}
                delay={20}
                duration={0.65}
                className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              />
              <p className="mt-3 text-slate-600">
                Built with real enterprise governance, not just a simple todo list.{" "}
                <Link href="/features" className="font-medium text-blue-700 hover:underline">
                  Explore all features &rarr;
                </Link>
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {CORE_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {f.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="border-y border-slate-100 bg-slate-50 py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  Simple pricing built for teams
                </h2>
                <p className="mt-2 text-slate-600">
                  Start free, then scale up to full governance and unlimited audit trails.
                </p>
              </div>
              <Link href="/pricing" className="text-sm font-semibold text-blue-700 hover:underline">
                Compare all plans &rarr;
              </Link>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {[
                {
                  name: "Starter",
                  price: "$0",
                  desc: "For small teams getting organized.",
                  perks: ["Up to 5 members", "Kanban & list views", "Task comments & subtasks"],
                  cta: "Get Started Free",
                  featured: false,
                },
                {
                  name: "Growth",
                  price: "$19",
                  desc: "For fast-moving startups.",
                  perks: ["Up to 25 members", "Email invites & roles", "Approval workflows"],
                  cta: "Start Growth",
                  featured: false,
                },
                {
                  name: "Business",
                  price: "$50",
                  desc: "Full RBAC, compliance & analytics.",
                  perks: [
                    "Up to 250 members",
                    "5-tier RBAC & audit logs",
                    "Executive analytics & policies",
                  ],
                  cta: "Launch Business Org",
                  featured: true,
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-2xl border p-8 ${
                    plan.featured
                      ? "border-slate-900 bg-slate-900 text-white shadow-xl"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <p className="text-sm font-semibold">{plan.name}</p>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    <span
                      className={`text-sm ${
                        plan.featured ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      /month per org
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-sm ${
                      plan.featured ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {plan.desc}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <Check
                          className={`h-4 w-4 ${
                            plan.featured ? "text-emerald-400" : "text-emerald-600"
                          }`}
                        />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-8 block">
                    <Button
                      className={`w-full ${
                        plan.featured
                          ? "bg-white text-slate-900 hover:bg-slate-100"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20">
          <div className="container mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <Users className="mx-auto h-10 w-10 text-blue-700" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Ready to give your organization a faster operating system?
            </h2>
            <p className="mt-3 text-slate-600">
              Launch your workspace in under 30 seconds. Invite teammates with a
              code or email link and assign roles immediately.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/signup">
                <Button size="lg" className="bg-slate-900 text-white hover:bg-slate-800">
                  Create Organization Free
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  Sign In to Workspace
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
