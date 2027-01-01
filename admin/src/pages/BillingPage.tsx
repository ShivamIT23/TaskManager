import { Check, CreditCard, DollarSign, TrendingUp, Users } from "lucide-react";
import { formatCurrency, formatDate } from "../api";
import type { BillingResponse } from "../types";

interface BillingPageProps {
  data: BillingResponse;
}

const STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  trialing: "bg-blue-50 text-blue-700 border-blue-200",
  past_due: "bg-amber-50 text-amber-700 border-amber-200",
  canceled: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function BillingPage({ data }: BillingPageProps) {
  const { summary, plans, subscriptions } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Payments, Subscriptions &amp; Pricing
        </h1>
        <p className="text-sm text-slate-500">
          Track MRR/ARR, plan catalog pricing, renewals, and organization subscription statuses.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "MRR", value: formatCurrency(summary.mrr), icon: DollarSign },
          { label: "ARR", value: formatCurrency(summary.arr), icon: TrendingUp },
          {
            label: "Paid Organizations",
            value: `${summary.paidOrganizations} / ${summary.totalOrganizations}`,
            icon: CreditCard,
          },
          {
            label: "Avg Revenue / Org",
            value: formatCurrency(summary.averageRevenuePerOrg),
            icon: Users,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-900">
          Pricing Plan Catalog
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.key}
              className={`flex flex-col rounded-xl border p-6 ${
                plan.key === "enterprise"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">{plan.name}</h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    plan.key === "enterprise"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {summary.planCounts[plan.key] || 0} orgs
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">
                  {formatCurrency(plan.monthlyPrice)}
                </span>
                <span
                  className={`text-xs ${
                    plan.key === "enterprise" ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  /mo ({formatCurrency(plan.annualMonthlyPrice)}/mo annual)
                </span>
              </div>
              <p
                className={`mt-2 text-xs ${
                  plan.key === "enterprise" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {plan.tagline} · Revenue:{" "}
                <strong>{formatCurrency(summary.planRevenue[plan.key] || 0)}/mo</strong>
              </p>
              <ul className="mt-5 space-y-2 text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        plan.key === "enterprise"
                          ? "text-emerald-400"
                          : "text-emerald-600"
                      }`}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Organization Subscriptions &amp; Renewals
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Cycle</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Monthly</th>
                <th className="px-4 py-3">Annual Est.</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Next Renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subscriptions.map((sub) => (
                <tr key={sub.organizationId} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{sub.name}</p>
                    <p className="text-xs text-slate-400">/{sub.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{sub.planName}</td>
                  <td className="px-4 py-3 capitalize text-slate-700">
                    {sub.billingCycle}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {sub.activeMembers} / {sub.maxMembers}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatCurrency(sub.monthlyPrice)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatCurrency(sub.annualTotal)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
                        STATUS_BADGE[sub.subscriptionStatus] || STATUS_BADGE.active
                      }`}
                    >
                      {sub.subscriptionStatus.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDate(sub.nextRenewalAt)}
                  </td>
                </tr>
              ))}
              {subscriptions.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No subscriptions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
