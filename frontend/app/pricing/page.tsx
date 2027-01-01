import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { Button } from "@taskShivManager/components/ui/button";

export const metadata: Metadata = {
  title: "Pricing — Transparent Plans for Teams & Organizations",
  description:
    "Compare TaskSignOff pricing: Starter ($0/mo), Growth ($19/mo), and Business ($50/mo) with multi-tenant workspaces, RBAC, approval workflows, analytics, and audit logs.",
  alternates: { canonical: "/pricing" },
};

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    tagline: "For small teams trying structured task management.",
    features: [
      "1 organization workspace",
      "Up to 5 active members",
      "Task creation & inline status updates",
      "Kanban board & list views",
      "Subtasks & comment threads",
    ],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Growth",
    price: "$19",
    tagline: "For growing startups coordinating across pods.",
    features: [
      "Up to 25 active members",
      "Email & invite-code onboarding",
      "Role hierarchy (Owner, Admin, Manager, Member, Viewer)",
      "Real-time Socket.IO notifications",
      "Approval workflows for deletions",
    ],
    cta: "Launch Growth Org",
    highlight: false,
  },
  {
    name: "Business",
    price: "$50",
    tagline: "For serious organizations requiring control & visibility.",
    features: [
      "Up to 250 active members",
      "Full 5-tier RBAC governance & member deactivation",
      "Configurable update & delete approval policies",
      "Executive analytics, workload & 7-day trend",
      "Immutable compliance audit logs",
    ],
    cta: "Launch Business Org",
    highlight: true,
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1 py-16">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-blue-700">Pricing</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Predictable organization pricing
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              One flat monthly price per organization — no painful per-seat surprises.
            </p>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl border p-8 ${
                  plan.highlight
                    ? "border-slate-900 bg-slate-900 text-white shadow-2xl"
                    : "border-slate-200 bg-white text-slate-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">{plan.name}</h2>
                  {plan.highlight && (
                    <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold">{plan.price}</span>
                  <span
                    className={`text-sm ${
                      plan.highlight ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    /month
                  </span>
                </div>
                <p
                  className={`mt-3 text-sm ${
                    plan.highlight ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.tagline}
                </p>

                <ul className="mt-8 flex-1 space-y-3 text-sm">
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.highlight ? "text-emerald-400" : "text-emerald-600"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/signup" className="mt-8 block">
                  <Button
                    size="lg"
                    className={`w-full ${
                      plan.highlight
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

          <div className="mt-14 text-center text-sm text-slate-600">
            Have security or RBAC questions?{" "}
            <Link href="/security" className="font-semibold text-blue-700 hover:underline">
              Read our Security &amp; RBAC overview &rarr;
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
