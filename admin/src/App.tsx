import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  ListChecks,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { adminFetch, getAdminToken, setAdminToken } from "./api";
import type {
  AdminMember,
  AdminOrganization,
  AdminTask,
  AdminUser,
  BillingResponse,
  OverviewResponse,
} from "./types";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import OrganizationsPage from "./pages/OrganizationsPage";
import MembersPage from "./pages/MembersPage";
import TasksPage from "./pages/TasksPage";
import BillingPage from "./pages/BillingPage";

type Tab = "dashboard" | "organizations" | "members" | "tasks" | "billing";

const NAV_ITEMS: Array<{ key: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "organizations", label: "Organizations", icon: Building2 },
  { key: "members", label: "Members", icon: Users },
  { key: "tasks", label: "Tasks", icon: ListChecks },
  { key: "billing", label: "Billing & Pricing", icon: CreditCard },
];

export default function App() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<Tab>("dashboard");

  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [billing, setBilling] = useState<BillingResponse | null>(null);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setError("");
    try {
      const [ov, orgs, mems, tks, bill] = await Promise.all([
        adminFetch<OverviewResponse>("/api/admin/overview"),
        adminFetch<AdminOrganization[]>("/api/admin/organizations"),
        adminFetch<AdminMember[]>("/api/admin/members"),
        adminFetch<AdminTask[]>("/api/admin/tasks"),
        adminFetch<BillingResponse>("/api/admin/billing"),
      ]);
      setOverview(ov);
      setOrganizations(orgs);
      setMembers(mems);
      setTasks(tks);
      setBilling(bill);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    adminFetch<{ admin: AdminUser }>("/api/admin/me")
      .then((res) => {
        setAdmin(res.admin);
        return loadAll();
      })
      .catch(() => {
        setAdminToken(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAll]);

  const handleLogout = () => {
    setAdminToken(null);
    setAdmin(null);
    setOverview(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
      </div>
    );
  }

  if (!admin) {
    return (
      <LoginPage
        onSuccess={(user) => {
          setAdmin(user);
          loadAll();
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">TaskSignOff</p>
            <p className="text-[11px] text-slate-500">Super Admin</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <p className="truncate text-xs font-medium text-slate-900">{admin.email}</p>
          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-3">
          <div className="flex items-center gap-2 md:hidden">
            <ShieldCheck className="h-5 w-5 text-slate-900" />
            <span className="text-sm font-bold text-slate-900">
              TaskSignOff Admin
            </span>
          </div>
          <div className="hidden text-xs text-slate-500 md:block">
            Platform Control Plane · {organizations.length} orgs · {members.length}{" "}
            members · {tasks.length} tasks
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadAll}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 md:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
                tab === item.key
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-5 sm:p-8">
          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {loadingData && !overview ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
            </div>
          ) : (
            <>
              {tab === "dashboard" && overview && (
                <DashboardPage data={overview} onNavigate={(next) => setTab(next)} />
              )}
              {tab === "organizations" && (
                <OrganizationsPage
                  organizations={organizations}
                  onRefresh={loadAll}
                />
              )}
              {tab === "members" && (
                <MembersPage members={members} organizations={organizations} />
              )}
              {tab === "tasks" && (
                <TasksPage tasks={tasks} organizations={organizations} />
              )}
              {tab === "billing" && billing && <BillingPage data={billing} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
