"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Search } from "lucide-react";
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
  fetchAssignedTasks,
  rejectPendingAction,
  updateTaskStatus,
} from "@taskShivManager/lib/fetchTasks";

export default function AssignedTasksPage() {
  const router = useRouter();
  const { user, initialized, loadMe, can } = useAuthStore();
  const { assignedTask } = useTaskStore();
  const { users, fetchUsers } = useUserList();

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      try {
        await Promise.all([fetchAssignedTasks(), fetchUsers()]);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [initialized, loadMe, router, fetchUsers]);

  const filtered = useMemo(() => {
    return assignedTask.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !`${t.taskKey || ""} ${t.title} ${t.description} ${t.assignedToName}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [assignedTask, priorityFilter, assigneeFilter, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onFilterChange={setPriorityFilter} />
      <main className="flex-1 py-6">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Tasks I&apos;ve Assigned
              </h1>
              <p className="text-sm text-slate-500">
                Monitor progress and approve updates or deletions on tasks you delegated.
              </p>
            </div>
            {user?.role !== "viewer" && (
              <Link href="/createTask">
                <Button className="bg-slate-900 text-white hover:bg-slate-800">
                  <Plus className="mr-1.5 h-4 w-4" />
                  Assign New Task
                </Button>
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search delegated tasks..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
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
            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Assignee" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Team Members</SelectItem>
                {users.map((m) => (
                  <SelectItem key={m._id} value={m._id}>
                    {m.fullName || m.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-lg font-semibold text-slate-900">
                No assigned tasks found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Create and assign a task to a member of your organization.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  currentUserId={user?._id}
                  canApprove={can("task:approve") || task.createdBy === user?._id}
                  onStatusChange={(id, status) => updateTaskStatus(id, status)}
                  onDelete={(id) => deleteTask(id)}
                  onApprove={(id) => approvePendingAction(id)}
                  onReject={(id) => rejectPendingAction(id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
