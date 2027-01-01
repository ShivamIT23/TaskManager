import type { Metadata } from "next";
import Link from "next/link";
import { Check, KeyRound, Lock, ShieldCheck, FileSearch } from "lucide-react";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { Button } from "@taskShivManager/components/ui/button";

export const metadata: Metadata = {
  title: "Security & RBAC — Enterprise Isolation & Audit Trails",
  description:
    "Learn how TaskSignOff protects your organization with strict multi-tenant data isolation, server-enforced 5-tier RBAC, bcrypt password hashing, expiring JWTs, and audit logs.",
  alternates: { canonical: "/security" },
};

const MATRIX = [
  { perm: "View workspace tasks", owner: true, admin: true, manager: true, member: false, viewer: true },
  { perm: "Create & assign tasks to team", owner: true, admin: true, manager: true, member: false, viewer: false },
  { perm: "Update status on assigned tasks", owner: true, admin: true, manager: true, member: true, viewer: false },
  { perm: "Approve / reject pending actions", owner: true, admin: true, manager: true, member: false, viewer: false },
  { perm: "Invite new org members", owner: true, admin: true, manager: true, member: false, viewer: false },
  { perm: "Manage member roles & status", owner: true, admin: true, manager: false, member: false, viewer: false },
  { perm: "View compliance audit logs", owner: true, admin: true, manager: false, member: false, viewer: false },
  { perm: "Update org governance settings", owner: true, admin: true, manager: false, member: false, viewer: false },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-emerald-700">Security &amp; Trust</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">
              Multi-tenant isolation &amp; server-enforced RBAC
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Every API request and WebSocket connection is authenticated and
              strictly scoped to your organization ID.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Strict Tenant Scoping",
                text: "All queries for tasks, users, invitations, notifications, and audit logs filter by verified organizationId.",
              },
              {
                icon: KeyRound,
                title: "Hardened Auth & Invites",
                text: "Salted bcrypt hashing, expiring 7-day JWTs, deactivated-user blocking, and rotatable org invite codes.",
              },
              {
                icon: FileSearch,
                title: "Immutable Audit Trail",
                text: "Sensitive events record actor, role, entity, timestamp, and change summary for governance reviews.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-slate-200 p-6">
                  <Icon className="h-6 w-6 text-slate-900" />
                  <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{item.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-14">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-700" />
              <h2 className="text-2xl font-bold text-slate-900">
                Role-Based Access Control Matrix
              </h2>
            </div>

            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Capability</th>
                    <th className="px-4 py-3 text-center font-semibold">Owner</th>
                    <th className="px-4 py-3 text-center font-semibold">Admin</th>
                    <th className="px-4 py-3 text-center font-semibold">Manager</th>
                    <th className="px-4 py-3 text-center font-semibold">Member</th>
                    <th className="px-4 py-3 text-center font-semibold">Viewer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MATRIX.map((row) => (
                    <tr key={row.perm} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-800">{row.perm}</td>
                      {[row.owner, row.admin, row.manager, row.member, row.viewer].map(
                        (allowed, i) => (
                          <td key={i} className="px-4 py-3 text-center">
                            {allowed ? (
                              <Check className="mx-auto h-4 w-4 text-emerald-600" />
                            ) : (
                              <span className="text-slate-300">&mdash;</span>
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

          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button className="bg-slate-900 text-white hover:bg-slate-800">
                Create Secure Organization
              </Button>
            </Link>
            <Link href="/features">
              <Button variant="outline">Back to Features</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
