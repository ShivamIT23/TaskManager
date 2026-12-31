"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  CalendarIcon,
  CheckSquare,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  ShieldAlert,
  Square,
} from "lucide-react";
import Navbar from "@taskShivManager/components/DashBoard/NavBar";
import { Button } from "@taskShivManager/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { Input } from "@taskShivManager/components/ui/input";
import { Label } from "@taskShivManager/components/ui/label";
import { Textarea } from "@taskShivManager/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@taskShivManager/components/ui/select";
import { Calendar } from "@taskShivManager/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@taskShivManager/components/ui/popover";
import { cn } from "@taskShivManager/lib/utils";
import { useAuthStore } from "@taskShivManager/store/authStore";
import { useUserList } from "@taskShivManager/store/userList";
import type { Task } from "@taskShivManager/store/taskStore";
import {
  addSubtask,
  addTaskComment,
  approvePendingAction,
  fetchTaskById,
  rejectPendingAction,
  toggleSubtask,
  updateTask,
} from "@taskShivManager/lib/fetchTasks";
import { formatRoleLabel } from "@taskShivManager/lib/api";

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = params.id;
  const taskId = Array.isArray(rawId) ? rawId[0] : String(rawId || "");

  const { user, initialized, loadMe, can } = useAuthStore();
  const { users, fetchUsers } = useUserList();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [task, setTask] = useState<Task | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("todo");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [tagsInput, setTagsInput] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("0");
  const [actualHours, setActualHours] = useState("0");

  const [newSubtask, setNewSubtask] = useState("");
  const [newComment, setNewComment] = useState("");

  const syncFromTask = (t: Task) => {
    setTask(t);
    setTitle(t.title);
    setDescription(t.description || "");
    setPriority(t.priority);
    setStatus(t.status === "pending" ? "todo" : t.status);
    setAssignedTo(t.assignedTo);
    setDueDate(t.dueDate ? new Date(t.dueDate) : undefined);
    setTagsInput((t.tags || []).join(", "));
    setEstimatedHours(String(t.estimatedHours || 0));
    setActualHours(String(t.actualHours || 0));
  };

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      try {
        const [loadedTask] = await Promise.all([
          fetchTaskById(taskId),
          fetchUsers(),
        ]);
        syncFromTask(loadedTask);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Task not found");
      } finally {
        setLoading(false);
      }
    };
    if (taskId) init();
  }, [taskId, initialized, loadMe, router, fetchUsers]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");

    try {
      const res = await updateTask(taskId, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        assignedTo,
        dueDate: dueDate?.toISOString(),
        tags: tagsInput
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        estimatedHours: Number(estimatedHours) || 0,
        actualHours: Number(actualHours) || 0,
      });
      if (res.task) syncFromTask(res.task);
      setNotice(res.message || "Task updated");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;
    try {
      const updated = await addSubtask(taskId, newSubtask.trim());
      syncFromTask(updated);
      setNewSubtask("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add subtask");
    }
  };

  const handleToggleSubtask = async (subId: string, current: boolean) => {
    try {
      const updated = await toggleSubtask(taskId, subId, !current);
      syncFromTask(updated);
    } catch {}
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const updated = await addTaskComment(taskId, newComment.trim());
      syncFromTask(updated);
      setNewComment("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post comment");
    }
  };

  const isViewer = user?.role === "viewer";
  const canApprove = Boolean(
    task && (can("task:approve") || task.createdBy === user?._id)
  );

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

  if (!task) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Task not found</h2>
          <p className="text-sm text-slate-500">{error}</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            {task.taskKey && (
              <span className="rounded-md bg-slate-200 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                {task.taskKey}
              </span>
            )}
          </div>

          {task.pendingAction?.action && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-sm text-amber-900">
                <ShieldAlert className="h-5 w-5 text-amber-700" />
                <span>
                  Pending <strong>{task.pendingAction.action}</strong> request by{" "}
                  {task.pendingAction.requestedByName || "team member"}.
                </span>
              </div>
              {canApprove && task.pendingAction.requestedBy !== user?._id && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                    onClick={async () => {
                      const res = await approvePendingAction(taskId);
                      if (res.deleted) router.push("/dashboard");
                      else if (res.task) syncFromTask(res.task);
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      const res = await rejectPendingAction(taskId);
                      if (res.task) syncFromTask(res.task);
                    }}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left: Main Form */}
            <Card className="lg:col-span-2 border-slate-200 bg-white">
              <CardHeader>
                <CardTitle>Task Details</CardTitle>
                <CardDescription>
                  Created by {task.createdByName} · Assigned to {task.assignedToName}
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSave}>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      disabled={isViewer}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      className="min-h-32"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      disabled={isViewer}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Status</Label>
                      <Select value={status} onValueChange={setStatus} disabled={isViewer}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="todo">Todo</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="review">In Review</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Priority</Label>
                      <Select value={priority} onValueChange={setPriority} disabled={isViewer}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Assignee</Label>
                      <Select value={assignedTo} onValueChange={setAssignedTo} disabled={isViewer}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          {users.map((u) => (
                            <SelectItem key={u._id} value={u._id}>
                              {u.fullName || u.username} ({formatRoleLabel(u.role)})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Due Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isViewer}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !dueDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dueDate ? format(dueDate, "MMM d, yyyy") : "Pick date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-white">
                          <Calendar
                            mode="single"
                            selected={dueDate}
                            onSelect={setDueDate}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-1 space-y-1.5">
                      <Label htmlFor="tags">Tags</Label>
                      <Input
                        id="tags"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        disabled={isViewer}
                        placeholder="backend, sprint-1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="est">Est. Hours</Label>
                      <Input
                        id="est"
                        type="number"
                        min="0"
                        step="0.5"
                        value={estimatedHours}
                        onChange={(e) => setEstimatedHours(e.target.value)}
                        disabled={isViewer}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="act">Actual Hours</Label>
                      <Input
                        id="act"
                        type="number"
                        min="0"
                        step="0.5"
                        value={actualHours}
                        onChange={(e) => setActualHours(e.target.value)}
                        disabled={isViewer}
                      />
                    </div>
                  </div>

                  {notice && (
                    <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                      {notice}
                    </div>
                  )}
                  {error && (
                    <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                      {error}
                    </div>
                  )}
                </CardContent>
                {!isViewer && (
                  <CardFooter className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                    <Button
                      type="submit"
                      className="bg-slate-900 text-white hover:bg-slate-800"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </CardFooter>
                )}
              </form>
            </Card>

            {/* Right: Subtasks & Comments */}
            <div className="space-y-6">
              <Card className="border-slate-200 bg-white">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                    Subtasks ({task.subtasks?.filter((s) => s.completed).length || 0}/
                    {task.subtasks?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!isViewer && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add subtask..."
                        value={newSubtask}
                        onChange={(e) => setNewSubtask(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSubtask();
                          }
                        }}
                      />
                      <Button size="icon" variant="outline" onClick={handleAddSubtask}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <div className="space-y-2">
                    {(task.subtasks || []).length === 0 ? (
                      <p className="text-xs text-slate-400">No subtasks yet.</p>
                    ) : (
                      task.subtasks?.map((st) => (
                        <button
                          key={st._id}
                          type="button"
                          disabled={isViewer}
                          onClick={() => handleToggleSubtask(st._id, st.completed)}
                          className="flex w-full items-center gap-2 rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-left text-sm hover:bg-slate-100"
                        >
                          {st.completed ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <span
                            className={
                              st.completed ? "line-through text-slate-400" : "text-slate-800"
                            }
                          >
                            {st.title}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 bg-white">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    Comments ({task.comments?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="max-h-72 space-y-2.5 overflow-y-auto">
                    {(task.comments || []).length === 0 ? (
                      <p className="text-xs text-slate-400">No comments yet.</p>
                    ) : (
                      task.comments?.map((c) => (
                        <div
                          key={c._id}
                          className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {c.authorName}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(c.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-700">{c.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                    <Input
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      className="bg-slate-900 text-white hover:bg-slate-800"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
