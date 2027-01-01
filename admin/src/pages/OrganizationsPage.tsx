import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { adminFetch, formatCurrency, formatDate } from "../api";
import type {
  AdminOrganization,
  BillingCycle,
  PlanKey,
  SubscriptionStatus,
} from "../types";

interface OrganizationsPageProps {
  organizations: AdminOrganization[];
  onRefresh: () => Promise<void>;
}

export default function OrganizationsPage({
  organizations,
  onRefresh,
}: OrganizationsPageProps) {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const filtered = organizations.filter((org) => {
    if (planFilter !== "all" && org.plan !== planFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${org.name} ${org.slug} ${org.industry} ${org.owner?.email || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleUpdate = async (
    id: string,
    patch: {
      plan?: PlanKey;
      billingCycle?: BillingCycle;
      subscriptionStatus?: SubscriptionStatus;
    }
  ) => {
    setSavingId(id);
    setNotice("");
    try {
      await adminFetch(`/api/admin/organizations/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await onRefresh();
      setNotice("Organization billing updated.");
      setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Organizations
        </h1>
        <p className="text-sm text-slate-500">
          Inspect all tenant workspaces, seat usage, plans, and subscription statuses.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organizations, slug, or owner email..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="all">All Plans</option>
          <option value="starter">Starter</option>
          <option value="growth">Growth</option>
          <option value="enterprise">Business</option>
        </select>
        {notice && (
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200">
            {notice}
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Tasks</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Billing</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">MRR</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((org) => {
                const seatPct = Math.min(
                  100,
                  Math.round((org.activeMemberCount / Math.max(1, org.maxMembers)) * 100)
                );
                return (
                  <tr key={org._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{org.name}</p>
                      <p className="text-xs text-slate-400">
                        /{org.slug} · {org.industry}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {org.owner ? (
                        <div>
                          <p className="text-slate-800">{org.owner.name}</p>
                          <p className="text-xs text-slate-400">{org.owner.email}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-24">
                        <p className="text-xs font-medium text-slate-700">
                          {org.activeMemberCount} / {org.maxMembers}
                        </p>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                          <div
                            className="h-1.5 rounded-full bg-blue-600"
                            style={{ width: `${seatPct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{org.taskCount} total</p>
                      <p className="text-slate-500">
                        {org.completedTaskCount} done · {org.pendingApprovalCount} pending
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={org.plan}
                        disabled={savingId === org._id}
                        onChange={(e) =>
                          handleUpdate(org._id, { plan: e.target.value as PlanKey })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="starter">Starter</option>
                        <option value="growth">Growth</option>
                        <option value="enterprise">Business</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={org.billingCycle}
                        disabled={savingId === org._id}
                        onChange={(e) =>
                          handleUpdate(org._id, {
                            billingCycle: e.target.value as BillingCycle,
                          })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="annual">Annual</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={org.subscriptionStatus}
                          disabled={savingId === org._id}
                          onChange={(e) =>
                            handleUpdate(org._id, {
                              subscriptionStatus: e.target.value as SubscriptionStatus,
                            })
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                        >
                          <option value="active">Active</option>
                          <option value="trialing">Trialing</option>
                          <option value="past_due">Past Due</option>
                          <option value="canceled">Canceled</option>
                        </select>
                        {savingId === org._id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {formatCurrency(org.monthlyValue)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(org.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No organizations match your filter.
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
