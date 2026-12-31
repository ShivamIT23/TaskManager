"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, BarChart3, Loader2, ShieldCheck, Users } from "lucide-react";
import Navbar from "@taskShivManager/components/DashBoard/NavBar";
import { Badge } from "@taskShivManager/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { apiFetch, formatRoleLabel } from "@taskShivManager/lib/api";
import { useAuthStore } from "@taskShivManager/store/authStore";

interface AnalyticsData {
  summary: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    blockedTasks: number;
    overdueTasks: number;
    pendingApprovals: number;
    completionRate: number;
    activeMembers: number;
  };
  statusCounts: Record<string, number>;
  priorityCounts: Record<string, number>;
  workload: Array<{
    userId: string;
    name: string;
    role: string;
    avatarColor?: string;
    total: number;
    completed: number;
    inProgress: number;
    overdue: number;
  }>;
  trend: Array<{ label: string; completed: number; created: number }>;
}

interface AuditLog {
  _id: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityLabel: string;
  details: string;
  createdAt: string;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, initialized, loadMe, can } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      try {
        const data = await apiFetch<AnalyticsData>("/api/org/analytics");
        setAnalytics(data);
        if (useAuthStore.getState().can("org:audit-logs")) {
          const auditData = await apiFetch<AuditLog[]>("/api/org/audit-logs?limit=40");
          setLogs(auditData);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Access restricted");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [initialized, loadMe, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
        </div>
      </div>
    );
  }

  const maxTrend = Math.max(
    1,
    ...(analytics?.trend.map((d) => Math.max(d.completed, d.created)) || [1])
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Analytics &amp; Compliance Audit Logs
            </h1>
            <p className="text-sm text-slate-500">
              Executive visibility into team throughput, workload, and governance events.
            </p>
          </div>

          {error || !analytics ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              {error || "Analytics are available to Managers, Admins, and Owners."}
            </div>
          ) : (
            <>
              {/* KPI Row */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
                <Card className="border-slate-200 bg-white">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-slate-500">Completion Rate</p>
                    <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                      {analytics.summary.completionRate}%
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {analytics.summary.completedTasks} of {analytics.summary.totalTasks} tasks done
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 bg-white">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-slate-500">Active Work</p>
                    <p className="mt-1 text-3xl font-extrabold text-blue-700">
                      {analytics.summary.inProgressTasks}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {analytics.summary.blockedTasks} blocked
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 bg-white">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-slate-500">Overdue Tasks</p>
                    <p className="mt-1 text-3xl font-extrabold text-rose-700">
                      {analytics.summary.overdueTasks}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {analytics.summary.pendingApprovals} pending approval
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 bg-white">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-slate-500">Active Members</p>
                    <p className="mt-1 text-3xl font-extrabold text-slate-900">
                      {analytics.summary.activeMembers}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Organization seats used</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Status Breakdown */}
                <Card className="border-slate-200 bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <BarChart3 className="h-4 w-4 text-blue-700" />
                      Status Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(analytics.statusCounts).map(([key, count]) => {
                      const pct =
                        analytics.summary.totalTasks > 0
                          ? Math.round((count / analytics.summary.totalTasks) * 100)
                          : 0;
                      return (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="capitalize text-slate-700">
                              {key.replace("-", " ")}
                            </span>
                            <span className="text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-slate-900"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>

                {/* 7-Day Velocity */}
                <Card className="border-slate-200 bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Activity className="h-4 w-4 text-emerald-700" />
                      7-Day Velocity (Created vs Completed)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex h-44 items-end justify-between gap-2 pt-4">
                      {analytics.trend.map((d) => (
                        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                          <div className="flex h-32 w-full items-end justify-center gap-1">
                            <div
                              className="w-3 rounded-t bg-slate-300"
                              style={{ height: `${(d.created / maxTrend) * 100}%` }}
                              title={`Created: ${d.created}`}
                            />
                            <div
                              className="w-3 rounded-t bg-emerald-600"
                              style={{ height: `${(d.completed / maxTrend) * 100}%` }}
                              title={`Completed: ${d.completed}`}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-slate-500">
                            {d.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Member Workload */}
              <Card className="border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="h-4 w-4 text-slate-900" />
                    Member Workload Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Member</th>
                        <th className="py-2 pr-4">Role</th>
                        <th className="py-2 pr-4 text-center">Total</th>
                        <th className="py-2 pr-4 text-center">In Progress</th>
                        <th className="py-2 pr-4 text-center">Completed</th>
                        <th className="py-2 text-center">Overdue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.workload.map((w) => (
                        <tr key={w.userId}>
                          <td className="py-2.5 pr-4 font-semibold text-slate-900">
                            {w.name}
                          </td>
                          <td className="py-2.5 pr-4">
                            <Badge variant="outline">{formatRoleLabel(w.role)}</Badge>
                          </td>
                          <td className="py-2.5 pr-4 text-center font-medium">{w.total}</td>
                          <td className="py-2.5 pr-4 text-center text-blue-700">{w.inProgress}</td>
                          <td className="py-2.5 pr-4 text-center text-emerald-700">{w.completed}</td>
                          <td className="py-2.5 text-center text-rose-700">{w.overdue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              {/* Audit Logs */}
              {can("org:audit-logs") && (
                <Card className="border-slate-200 bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <ShieldCheck className="h-4 w-4 text-purple-700" />
                      Enterprise Audit Logs
                    </CardTitle>
                    <CardDescription>
                      Immutable timeline of organization, RBAC, and task events.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                    {logs.length === 0 ? (
                      <p className="text-sm text-slate-500">No audit events yet.</p>
                    ) : (
                      logs.map((log) => (
                        <div
                          key={log._id}
                          className="flex flex-col justify-between gap-1 rounded-lg border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <span className="font-semibold text-slate-900">
                              {log.actorName}
                            </span>{" "}
                            <span className="text-slate-500">({log.actorRole})</span>{" "}
                            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-blue-700 border border-slate-200">
                              {log.action}
                            </span>{" "}
                            <span className="text-slate-700">{log.details}</span>
                          </div>
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
