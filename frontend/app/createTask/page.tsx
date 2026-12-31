"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Plus, X } from "lucide-react";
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
import { createTask } from "@taskShivManager/lib/fetchTasks";
import { formatRoleLabel } from "@taskShivManager/lib/api";

export default function CreateTaskPage() {
  const router = useRouter();
  const { user, initialized, loadMe, can } = useAuthStore();
  const { users, fetchUsers } = useUserList();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [subtaskDraft, setSubtaskDraft] = useState("");
  const [subtasks, setSubtasks] = useState<string[]>([]);
  const [tagsInput, setTagsInput] = useState("");

  const [taskData, setTaskData] = useState<{
    title: string;
    description: string;
    dueDate: Date | undefined;
    priority: string;
    status: string;
    assignedTo: string;
    estimatedHours: string;
  }>({
    title: "",
    description: "",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    priority: "medium",
    status: "todo",
    assignedTo: "",
    estimatedHours: "2",
  });

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      await fetchUsers();
    };
    init();
  }, [initialized, loadMe, router, fetchUsers]);

  useEffect(() => {
    if (user && !taskData.assignedTo) {
      setTaskData((prev) => ({ ...prev, assignedTo: user._id }));
    }
  }, [user, taskData.assignedTo]);

  const canAssignOthers = can("task:create");

  const addSubtaskItem = () => {
    if (!subtaskDraft.trim()) return;
    setSubtasks((prev) => [...prev, subtaskDraft.trim()]);
    setSubtaskDraft("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!taskData.title.trim() || !taskData.dueDate) {
      setError("Title and due date are required.");
      return;
    }

    setIsLoading(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      await createTask({
        title: taskData.title.trim(),
        description: taskData.description.trim(),
        dueDate: taskData.dueDate.toISOString(),
        priority: taskData.priority,
        status: taskData.status,
        assignedTo: taskData.assignedTo || user?._id,
        estimatedHours: Number(taskData.estimatedHours) || 0,
        tags,
        subtasks,
      });

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle>Create Organization Task</CardTitle>
              <CardDescription>
                Assign deliverables to members in your workspace with priority,
                due dates, subtasks, and time estimates.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    value={taskData.title}
                    onChange={(e) =>
                      setTaskData((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Complete Q4 security audit checklist"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={taskData.description}
                    onChange={(e) =>
                      setTaskData((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Add context, acceptance criteria, and links..."
                    className="min-h-28"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1.5">
                    <Label>Priority</Label>
                    <Select
                      value={taskData.priority}
                      onValueChange={(v) =>
                        setTaskData((p) => ({ ...p, priority: v }))
                      }
                    >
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
                    <Label>Initial Status</Label>
                    <Select
                      value={taskData.status}
                      onValueChange={(v) =>
                        setTaskData((p) => ({ ...p, status: v }))
                      }
                    >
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
                    <Label>Assign To</Label>
                    <Select
                      value={taskData.assignedTo}
                      onValueChange={(v) =>
                        setTaskData((p) => ({ ...p, assignedTo: v }))
                      }
                      disabled={!canAssignOthers}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select member" />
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
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !taskData.dueDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {taskData.dueDate
                            ? format(taskData.dueDate, "MMM d, yyyy")
                            : "Pick date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-white">
                        <Calendar
                          mode="single"
                          selected={taskData.dueDate}
                          onSelect={(d) =>
                            setTaskData((p) => ({ ...p, dueDate: d }))
                          }
                          autoFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tags">Tags (comma separated)</Label>
                    <Input
                      id="tags"
                      placeholder="security, backend, q4"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="hours">Estimated Hours</Label>
                    <Input
                      id="hours"
                      type="number"
                      min="0"
                      step="0.5"
                      value={taskData.estimatedHours}
                      onChange={(e) =>
                        setTaskData((p) => ({
                          ...p,
                          estimatedHours: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Subtasks Builder */}
                <div className="space-y-2">
                  <Label>Checklist / Subtasks</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a subtask step..."
                      value={subtaskDraft}
                      onChange={(e) => setSubtaskDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSubtaskItem();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addSubtaskItem}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {subtasks.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {subtasks.map((s, idx) => (
                        <li
                          key={`${s}-${idx}`}
                          className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm"
                        >
                          <span>{s}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setSubtasks((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {error && (
                  <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {error}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-slate-900 text-white hover:bg-slate-800"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Task"
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
