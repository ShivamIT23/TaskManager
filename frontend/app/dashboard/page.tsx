"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Columns3,
  LayoutGrid,
  Loader2,
  Plus,
  Search,
  ShieldAlert,
} from "lucide-react";
import Navbar from "@taskShivManager/components/DashBoard/NavBar";
import { TaskCard } from "@taskShivManager/components/DashBoard/TaskCard";
import { Button } from "@taskShivManager/components/ui/button";
import { Input } from "@taskShivManager/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@taskShivManager/components/ui/select";
import { useAuthStore } from "@taskShivManager/store/authStore";
import { useTaskStore } from "@taskShivManager/store/taskStore";
import { useUserList } from "@taskShivManager/store/userList";
import {
  approvePendingAction,
  deleteTask,
  fetchOrgTasks,
  rejectPendingAction,
  updateTaskStatus,
} from "@taskShivManager/lib/fetchTasks";

const BOARD_COLUMNS = [
  { key: "todo", label: "Todo", dot: "bg-slate-400" },
  { key: "in-progress", label: "In Progress", dot: "bg-blue-500" },
  { key: "review", label: "In Review", dot: "bg-purple-500" },
  { key: "blocked", label: "Blocked", dot: "bg-rose-500" },
  { key: "completed", label: "Completed", dot: "bg-emerald-500" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, organization, initialized, loadMe, can } = useAuthStore();
  const { tasks } = useTaskStore();
  const { users, fetchUsers } = useUserList();

  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "board">("grid");
  const [scope, setScope] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      try {
        await Promise.all([fetchOrgTasks({ scope: "all" }), fetchUsers()]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, [initialized, loadMe, router, fetchUsers]);

  const showNotice = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(""), 3500);
  };

  const filteredTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((t) => {
      if (scope === "mine" && t.assignedTo !== user?._id) return false;
      if (scope === "created" && t.createdBy !== user?._id) return false;
      if (scope === "approvals" && !t.pendingAction?.action) return false;
      if (scope === "overdue" && !(t.status !== "completed" && new Date(t.dueDate) < now))
        return false;

      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      const normStatus = t.status === "pending" ? "todo" : t.status;
      if (statusFilter !== "all" && normStatus !== statusFilter) return false;
      if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${t.taskKey || ""} ${t.title} ${t.description} ${t.assignedToName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, scope, priorityFilter, statusFilter, assigneeFilter, searchQuery, user]);

  const kpis = useMemo(() => {
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const inProgress = tasks.filter(
      (t) => t.status === "in-progress" || t.status === "review"
    ).length;
    const overdue = tasks.filter(
      (t) => t.status !== "completed" && new Date(t.dueDate) < now
    ).length;
    const pendingApprovals = tasks.filter((t) => t.pendingAction?.action).length;
    return { total, completed, inProgress, overdue, pendingApprovals };
  }, [tasks]);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateTaskStatus(id, status);
      showNotice(`Status updated to ${status.replace("-", " ")}`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await deleteTask(id);
      showNotice(res.message || "Task updated");
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const res = await approvePendingAction(id);
      showNotice(res.message || "Approved");
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Failed to approve");
    }
  };

  const handleReject = async (id: string) => {
    try {
      const res = await rejectPendingAction(id);
      showNotice(res.message || "Rejected");
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Failed to reject");
    }
  };

  const canChangeStatusFor = (t: (typeof tasks)[number]) =>
    can("task:status-any") ||
    t.assignedTo === user?._id ||
    t.createdBy === user?._id;

  const canEditFor = (t: (typeof tasks)[number]) =>
    can("task:update-any") ||
    t.assignedTo === user?._id ||
    t.createdBy === user?._id;

  const canDeleteFor = (t: (typeof tasks)[number]) =>
    can("task:delete-any") ||
    t.createdBy === user?._id ||
    t.assignedTo === user?._id;

  if (!initialized || loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <Loader2 className="h-7 w-7 animate-spin text-[#1447E6]" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          {initialized && !user ? "Redirecting to sign in..." : "Checking your workspace session..."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onFilterChange={setPriorityFilter} />

      <main className="flex-1 py-6">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {organization?.name || "Workspace"} Dashboard
              </h1>
              <p className="text-sm text-slate-500">
                Track tasks, update statuses in real time, and manage approvals.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                <Button
                  size="sm"
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  className={viewMode === "grid" ? "bg-slate-900 text-white" : ""}
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid className="mr-1.5 h-3.5 w-3.5" />
                  Grid
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === "board" ? "default" : "ghost"}
                  className={viewMode === "board" ? "bg-slate-900 text-white" : ""}
                  onClick={() => setViewMode("board")}
                >
                  <Columns3 className="mr-1.5 h-3.5 w-3.5" />
                  Board
                </Button>
              </div>
              {user?.role !== "viewer" && (
                <Link href="/createTask">
                  <Button className="bg-slate-900 text-white hover:bg-slate-800">
                    <Plus className="mr-1.5 h-4 w-4" />
                    New Task
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {bannerMsg && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
              {bannerMsg}
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-5 tabular-nums">
            <button
              type="button"
              onClick={() => setScope("all")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                scope === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
              }`}
            >
              <p className={`text-xs font-medium ${scope === "all" ? "text-slate-300" : "text-slate-500"}`}>
                Total Tasks
              </p>
              <p className="mt-1 text-2xl font-bold">{kpis.total}</p>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "in-progress" ? "all" : "in-progress")}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-300"
            >
              <p className="text-xs font-medium text-slate-500">In Progress / Review</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">{kpis.inProgress}</p>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "completed" ? "all" : "completed")}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-300"
            >
              <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Completed
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{kpis.completed}</p>
            </button>

            <button
              type="button"
              onClick={() => setScope(scope === "overdue" ? "all" : "overdue")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                scope === "overdue"
                  ? "border-rose-600 bg-rose-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                Overdue
              </p>
              <p className="mt-1 text-2xl font-bold text-rose-700">{kpis.overdue}</p>
            </button>

            <button
              type="button"
              onClick={() => setScope(scope === "approvals" ? "all" : "approvals")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                scope === "approvals"
                  ? "border-amber-500 bg-amber-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                Pending Approvals
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {kpis.pendingApprovals}
              </p>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search by key, title, description, or assignee..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Select value={scope} onValueChange={setScope}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="Scope" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Org Tasks</SelectItem>
                  <SelectItem value="mine">Assigned to Me</SelectItem>
                  <SelectItem value="created">Created by Me</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="approvals">Pending Approval</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full sm:w-[130px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="todo">Todo</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="review">In Review</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Assignee" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Members</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u._id} value={u._id}>
                      {u.fullName || u.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
              <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
              <p className="mt-3 text-sm text-slate-500">Loading workspace tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-lg font-semibold text-slate-900">No tasks match</h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Try clearing your filters or create a new task to get your team moving.
              </p>
              {user?.role !== "viewer" && (
                <Link href="/createTask" className="mt-5">
                  <Button className="bg-slate-900 text-white hover:bg-slate-800">
                    <Plus className="mr-1.5 h-4 w-4" />
                    Create First Task
                  </Button>
                </Link>
              )}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  currentUserId={user?._id}
                  canApprove={can("task:approve") || task.createdBy === user?._id}
                  canEdit={canEditFor(task)}
                  canDelete={canDeleteFor(task)}
                  canChangeStatus={canChangeStatusFor(task)}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 overflow-x-auto pb-4 lg:grid-cols-5">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => {
                  const norm = t.status === "pending" ? "todo" : t.status;
                  return norm === col.key;
                });
                return (
                  <div
                    key={col.key}
                    className="flex min-w-[260px] flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3"
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                          {col.label}
                        </h3>
                      </div>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {colTasks.length}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {colTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          compact
                          currentUserId={user?._id}
                          canApprove={can("task:approve") || task.createdBy === user?._id}
                          canEdit={canEditFor(task)}
                          canDelete={canDeleteFor(task)}
                          canChangeStatus={canChangeStatusFor(task)}
                          onStatusChange={handleStatusChange}
                          onDelete={handleDelete}
                          onApprove={handleApprove}
                          onReject={handleReject}
                        />
                      ))}
                      {colTasks.length === 0 && (
                        <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">
                          Empty
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
