import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  DollarSign,
  ListChecks,
  Users,
} from "lucide-react";
import { formatCurrency, formatDate } from "../api";
import type { OverviewResponse } from "../types";

interface DashboardPageProps {
  data: OverviewResponse;
  onNavigate: (tab: "organizations" | "members" | "tasks" | "billing") => void;
}

const STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  trialing: "bg-blue-50 text-blue-700 border-blue-200",
  past_due: "bg-amber-50 text-amber-700 border-amber-200",
  canceled: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function DashboardPage({ data, onNavigate }: DashboardPageProps) {
  const { summary, planCounts, recentOrganizations, recentLogs } = data;
  const totalOrgs = Math.max(1, summary.totalOrganizations);

  const kpis = [
    {
      label: "Organizations",
      value: summary.totalOrganizations,
      sub: `${summary.activeSubscriptions} active subscriptions`,
      icon: Building2,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Total Members",
      value: summary.totalMembers,
      sub: `${summary.activeMembers} active seats`,
      icon: Users,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Total Tasks",
      value: summary.totalTasks,
      sub: `${summary.completionRate}% completed`,
      icon: ListChecks,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Monthly Recurring Rev",
      value: formatCurrency(summary.mrr),
      sub: `${formatCurrency(summary.arr)} ARR`,
      icon: DollarSign,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "Overdue Tasks",
      value: summary.overdueTasks,
      sub: `${summary.pendingApprovals} pending approvals`,
      icon: AlertTriangle,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Completed Tasks",
      value: summary.completedTasks,
      sub: `${summary.pendingInvitations} pending invites`,
      icon: CheckCircle2,
      color: "text-teal-600 bg-teal-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Platform Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Live overview across all TaskSignOff organizations, users, tasks, and revenue.
          </p>
        </div>
        <button
          onClick={() => onNavigate("billing")}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          View Billing &amp; Pricing
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
                </div>
                <div className={`rounded-lg p-2.5 ${kpi.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Organizations
            </h2>
            <button
              onClick={() => onNavigate("organizations")}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              View all &rarr;
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="pb-2.5 font-medium">Organization</th>
                  <th className="pb-2.5 font-medium">Plan</th>
                  <th className="pb-2.5 font-medium">Members</th>
                  <th className="pb-2.5 font-medium">Tasks</th>
                  <th className="pb-2.5 font-medium">MRR</th>
                  <th className="pb-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrganizations.map((org) => (
                  <tr key={org._id} className="hover:bg-slate-50">
                    <td className="py-3">
                      <p className="font-medium text-slate-900">{org.name}</p>
                      <p className="text-xs text-slate-400">/{org.slug}</p>
                    </td>
                    <td className="py-3 text-slate-700">{org.planName}</td>
                    <td className="py-3 text-slate-700">{org.memberCount}</td>
                    <td className="py-3 text-slate-700">{org.taskCount}</td>
                    <td className="py-3 font-medium text-slate-900">
                      {formatCurrency(org.monthlyValue)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
                          STATUS_BADGE[org.subscriptionStatus] || STATUS_BADGE.active
                        }`}
                      >
                        {org.subscriptionStatus.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentOrganizations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No organizations yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Organizations by Plan
          </h2>
          <div className="space-y-4">
            {[
              { key: "enterprise", label: "Business ($50/mo)", bar: "bg-slate-900" },
              { key: "growth", label: "Growth ($19/mo)", bar: "bg-blue-600" },
              { key: "starter", label: "Starter ($0/mo)", bar: "bg-emerald-500" },
            ].map((item) => {
              const count = planCounts[item.key as keyof typeof planCounts] || 0;
              const pct = Math.round((count / totalOrgs) * 100);
              return (
                <div key={item.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="text-slate-500">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className={`h-2 rounded-full ${item.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Platform Activity
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {recentLogs.map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
            >
              <div>
                <span className="font-medium text-slate-900">{log.actorName}</span>{" "}
                <span className="text-slate-500">({log.actorRole})</span>{" "}
                <span className="text-slate-700">{log.details}</span>
              </div>
              <span className="text-xs text-slate-400">
                {formatDate(log.createdAt)}
              </span>
            </div>
          ))}
          {recentLogs.length === 0 && (
            <p className="py-4 text-center text-sm text-slate-400">
              No activity recorded yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
