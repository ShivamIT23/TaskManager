import Link from "next/link";
import { ArrowRight, Check, Minus, X } from "lucide-react";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import FaqAccordion from "@taskShivManager/components/Home/FaqAccordion";
import { Button } from "@taskShivManager/components/ui/button";

const ROLE_MATRIX = [
  { capability: "View all organization tasks", owner: true, admin: true, manager: true, member: "Own", viewer: true },
  { capability: "Create & assign tasks to team", owner: true, admin: true, manager: true, member: "Self", viewer: false },
  { capability: "Approve or reject pending changes", owner: true, admin: true, manager: true, member: false, viewer: false },
  { capability: "Invite members", owner: true, admin: true, manager: "Limited", member: false, viewer: false },
  { capability: "Manage roles & deactivate users", owner: true, admin: "Below Admin", manager: false, member: false, viewer: false },
  { capability: "Audit logs & org settings", owner: true, admin: true, manager: false, member: false, viewer: false },
];

const FAQS = [
  {
    q: "How does team isolation work?",
    a: "Every organization gets its own workspace. Tasks, members, comments, and audit logs are strictly scoped to your organization.",
  },
  {
    q: "Which roles are included?",
    a: "Owner, Admin, Manager, Member, and Viewer — all enforced on the server, not just hidden in the UI.",
  },
  {
    q: "Can we require approval before tasks change or get deleted?",
    a: "Yes. Turn on approval rules in Settings and edits or delete requests wait for a manager or admin to approve.",
  },
  {
    q: "How do teammates join my workspace?",
    a: "Share your rotatable 12-character invite code for Member access, or send a role-locked email invitation link straight from Team & Roles.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    note: "Up to 5 members",
    perks: ["Kanban & list views", "Subtasks & comments", "1 workspace"],
    featured: false,
  },
  {
    name: "Growth",
    price: "$19",
    note: "Up to 25 members",
    perks: ["Invite links & roles", "Real-time updates", "Delete approvals"],
    featured: false,
  },
  {
    name: "Business",
    price: "$50",
    note: "Up to 250 members",
    perks: ["5-tier RBAC & audit logs", "Update & delete approvals", "Team analytics"],
    featured: true,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-[#0F172B] sm:text-6xl lg:text-[72px]">
              Assign tasks. Approve changes.{" "}
              <span className="text-[#1447E6]">Ship on time.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
              Create a workspace, invite your team by code or email, and approve
              changes before they ship.
            </p>

            <div className="mt-9">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="h-12 rounded-lg bg-[#1447E6] px-7 text-base font-semibold text-white hover:bg-[#1139bc]"
                >
                  Create your free workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <p className="mt-3 text-sm text-slate-500">
                Free for up to 5 members.{" "}
                <Link href="/login" className="font-medium text-[#1447E6] hover:underline">
                  Already have a workspace? Log in
                </Link>
              </p>
            </div>
          </div>

          {/* Product Preview — realistic task sign-off screen, zero invented stats */}
          <div className="mx-auto mt-16 max-w-5xl rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <img
                  src="/tasksignoff-favicon.svg"
                  alt=""
                  width={22}
                  height={22}
                  className="h-5 w-5"
                />
                <span className="text-sm font-semibold text-[#0F172B]">
                  Product Team Board
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500">
                Live approval queue
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  In Progress
                </p>
                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5">
                  <span className="font-mono text-xs text-slate-500">TSO-104</span>
                  <p className="mt-1 text-sm font-semibold text-[#0F172B]">
                    Finalize Q4 access review
                  </p>
                  <p className="mt-2 text-xs text-slate-500">Assigned to Priya · High</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#1447E6]/30 bg-[#1447E6]/[0.04] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1447E6]">
                  Needs Sign-off
                </p>
                <div className="mt-3 rounded-lg border border-[#1447E6]/25 bg-white p-3.5">
                  <span className="font-mono text-xs text-slate-500">TSO-105</span>
                  <p className="mt-1 text-sm font-semibold text-[#0F172B]">
                    Update production CORS policy
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Edit requested by Rohan
                  </p>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-md bg-[#1447E6] px-2.5 py-1 text-xs font-semibold text-white">
                      Approve
                    </span>
                    <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                      Reject
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Signed Off
                </p>
                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5">
                  <span className="font-mono text-xs text-slate-500">TSO-102</span>
                  <p className="mt-1 text-sm font-semibold text-[#0F172B]">
                    Onboard support team
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#1447E6]">
                    <Check className="h-3.5 w-3.5" />
                    Approved &amp; logged
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works — 3 steps with mini visuals */}
        <section className="border-t border-slate-100 bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172B] sm:text-4xl">
              How it works
            </h2>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              <div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Invite code</p>
                  <div className="mt-2 flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-[#0F172B]">
                    <span>A4F9-21C8-9D02</span>
                    <span className="font-sans text-xs font-medium text-[#1447E6]">
                      Copy
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-sm font-bold text-[#1447E6]">Step 1</p>
                <h3 className="mt-1 text-lg font-semibold text-[#0F172B]">
                  Create your workspace
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Invite teammates with a link or code and assign one of 5 roles.
                </p>
              </div>

              <div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-500">TSO-108</span>
                    <span className="rounded bg-[#1447E6]/10 px-2 py-0.5 text-xs font-medium text-[#1447E6]">
                      In Progress
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#0F172B]">
                    Ship mobile checkout fix
                  </p>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100">
                    <div className="h-1.5 w-2/3 rounded-full bg-[#1447E6]" />
                  </div>
                </div>
                <p className="mt-4 text-sm font-bold text-[#1447E6]">Step 2</p>
                <h3 className="mt-1 text-lg font-semibold text-[#0F172B]">
                  Assign and track tasks
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Break work into subtasks, set priorities, and discuss inline.
                </p>
              </div>

              <div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Audit log</p>
                  <div className="mt-2 space-y-1.5 font-mono text-xs text-slate-700">
                    <p>task.update_approved · TSO-105</p>
                    <p>member.role_updated · Admin</p>
                  </div>
                </div>
                <p className="mt-4 text-sm font-bold text-[#1447E6]">Step 3</p>
                <h3 className="mt-1 text-lg font-semibold text-[#0F172B]">
                  Approve and keep a record
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Managers sign off on edits or deletes. Every action is logged.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Roles & Permissions Matrix */}
        <section className="border-t border-slate-100 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#0F172B] sm:text-4xl">
                Roles enforced on the server
              </h2>
              <p className="mt-2 text-slate-600">
                Give everyone the access they need — and nothing they do not.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Capability</th>
                      <th className="px-4 py-3.5 text-center">Owner</th>
                      <th className="px-4 py-3.5 text-center">Admin</th>
                      <th className="px-4 py-3.5 text-center">Manager</th>
                      <th className="px-4 py-3.5 text-center">Member</th>
                      <th className="px-4 py-3.5 text-center">Viewer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ROLE_MATRIX.map((row) => (
                      <tr key={row.capability} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-medium text-[#0F172B]">
                          {row.capability}
                        </td>
                        {[row.owner, row.admin, row.manager, row.member, row.viewer].map(
                          (val, i) => (
                            <td key={i} className="px-4 py-3.5 text-center">
                              {val === true ? (
                                <Check className="mx-auto h-4 w-4 text-[#1447E6]" />
                              ) : val === false ? (
                                <Minus className="mx-auto h-4 w-4 text-slate-300" />
                              ) : (
                                <span className="text-xs font-medium text-slate-600">
                                  {val}
                                </span>
                              )}
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Without vs. With TaskSignoff */}
        <section className="border-t border-slate-100 bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172B] sm:text-4xl">
              Stop guessing who changed what
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-7">
                <p className="text-sm font-semibold text-slate-500">
                  Without TaskSignoff
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-slate-600">
                  {[
                    "Anyone can edit or delete tasks with zero notice",
                    "Status updates buried in chat threads",
                    "No record of who approved a change",
                    "Shared credentials across teams or contractors",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#1447E6]/30 bg-white p-7">
                <p className="text-sm font-semibold text-[#1447E6]">
                  With TaskSignoff
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-[#0F172B]">
                  {[
                    "Updates and deletes route through an approval queue",
                    "Real-time status changes across board and list views",
                    "Every approval, role change, and task edit is logged",
                    "Isolated workspace per company with 5-tier RBAC",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1447E6]" />
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Upfront Pricing */}
        <section id="pricing" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-[#0F172B] sm:text-4xl">
                  Simple flat pricing
                </h2>
                <p className="mt-2 text-slate-600">
                  One price per organization. No per-seat surprises.
                </p>
              </div>
              <Link
                href="/pricing"
                className="text-sm font-semibold text-[#1447E6] hover:underline"
              >
                Full plan details &rarr;
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`flex flex-col rounded-2xl border p-7 ${
                    plan.featured
                      ? "border-[#1447E6] bg-[#0F172B] text-white"
                      : "border-slate-200 bg-white text-[#0F172B]"
                  }`}
                >
                  <p className="text-base font-bold">{plan.name}</p>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span
                      className={`text-sm ${
                        plan.featured ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      /month
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-sm ${
                      plan.featured ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {plan.note}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2 text-sm">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#1447E6]" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-7 block">
                    <Button
                      className={`w-full ${
                        plan.featured
                          ? "bg-[#1447E6] text-white hover:bg-[#1139bc]"
                          : "border border-slate-200 bg-white text-[#0F172B] hover:bg-slate-50"
                      }`}
                    >
                      Start {plan.name}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Short founder note + top 3 FAQs */}
        <section className="border-t border-slate-100 bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172B]">
                Why I built TaskSignoff
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
                Most task apps let anyone edit or delete anything with no record
                of who signed off. I built TaskSignoff so small teams and growing
                companies get role checks, approval steps, and an audit trail
                without enterprise bloat.
              </p>
              <p className="mt-4 text-sm font-semibold text-[#0F172B]">
                — Shivam, Creator of TaskSignoff
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172B]">
                Common questions
              </h2>
              <p className="mt-1.5 mb-5 text-sm text-slate-600">
                Quick answers about workspaces, roles, and approvals.
              </p>
              <FaqAccordion items={FAQS} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
