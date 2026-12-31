import { apiFetch } from "./api";
import { NotificationItem, Task, useTaskStore } from "../store/taskStore";

export async function fetchOrgTasks(params?: {
  scope?: string;
  status?: string;
  priority?: string;
  assignedTo?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.scope) qs.set("scope", params.scope);
  if (params?.status) qs.set("status", params.status);
  if (params?.priority) qs.set("priority", params.priority);
  if (params?.assignedTo) qs.set("assignedTo", params.assignedTo);
  if (params?.search) qs.set("search", params.search);

  const query = qs.toString();
  const data = await apiFetch<Task[]>(`/api/tasks${query ? `?${query}` : ""}`);
  if (!params?.scope || params.scope === "all") {
    useTaskStore.getState().setTasks(data);
  }
  return data;
}

export async function fetchGivenTasks() {
  const data = await apiFetch<Task[]>("/api/tasks/assigned-to-me");
  useTaskStore.getState().setGivenTask(data);
  return data;
}

export async function fetchAssignedTasks() {
  const data = await apiFetch<Task[]>("/api/tasks/assigned-by-me");
  useTaskStore.getState().setAssignedTasks(data);
  return data;
}

export async function fetchTaskById(taskId: string) {
  return apiFetch<Task>(`/api/tasks/${taskId}`);
}

export async function createTask(payload: {
  title: string;
  description: string;
  dueDate: string | Date;
  priority: string;
  status: string;
  assignedTo?: string;
  assignedToName?: string;
  tags?: string[];
  estimatedHours?: number;
  subtasks?: string[];
}) {
  const task = await apiFetch<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  useTaskStore.getState().upsertTask(task);
  return task;
}

export async function updateTaskStatus(taskId: string, status: string) {
  const task = await apiFetch<Task>(`/api/tasks/${taskId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  useTaskStore.getState().upsertTask(task);
  return task;
}

export async function updateTask(
  taskId: string,
  payload: Record<string, unknown>
) {
  const res = await apiFetch<{
    message: string;
    pendingApproval?: boolean;
    task: Task;
  }>(`/api/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (res.task) useTaskStore.getState().upsertTask(res.task);
  return res;
}

export async function deleteTask(taskId: string) {
  const res = await apiFetch<{
    message: string;
    pendingApproval?: boolean;
    deleted?: boolean;
    task?: Task;
  }>(`/api/tasks/${taskId}`, {
    method: "DELETE",
  });
  if (res.deleted) {
    useTaskStore.getState().removeTask(taskId);
  } else if (res.task) {
    useTaskStore.getState().upsertTask(res.task);
  }
  return res;
}

export async function approvePendingAction(taskId: string) {
  const res = await apiFetch<{
    message: string;
    deleted?: boolean;
    task?: Task;
  }>(`/api/tasks/${taskId}/approve`, {
    method: "POST",
  });
  if (res.deleted) {
    useTaskStore.getState().removeTask(taskId);
  } else if (res.task) {
    useTaskStore.getState().upsertTask(res.task);
  }
  return res;
}

export async function rejectPendingAction(taskId: string) {
  const res = await apiFetch<{ message: string; task?: Task }>(
    `/api/tasks/${taskId}/reject`,
    { method: "POST" }
  );
  if (res.task) useTaskStore.getState().upsertTask(res.task);
  return res;
}

export async function addSubtask(taskId: string, title: string) {
  const task = await apiFetch<Task>(`/api/tasks/${taskId}/subtasks`, {
    method: "POST",
    body: JSON.stringify({ title }),
  });
  useTaskStore.getState().upsertTask(task);
  return task;
}

export async function toggleSubtask(
  taskId: string,
  subtaskId: string,
  completed?: boolean
) {
  const task = await apiFetch<Task>(
    `/api/tasks/${taskId}/subtasks/${subtaskId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    }
  );
  useTaskStore.getState().upsertTask(task);
  return task;
}

export async function addTaskComment(taskId: string, text: string) {
  const task = await apiFetch<Task>(`/api/tasks/${taskId}/comments`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
  useTaskStore.getState().upsertTask(task);
  return task;
}

export async function fetchNotifications() {
  const data = await apiFetch<NotificationItem[]>("/api/notifications");
  useTaskStore.getState().setNotifications(data);
  return data;
}

export async function markNotificationSeen(notificationId: string) {
  return apiFetch<NotificationItem>(
    `/api/notifications/${notificationId}/seen`,
    { method: "PATCH" }
  );
}

export async function markAllNotificationsSeen() {
  return apiFetch<{ message: string }>("/api/notifications/seen-all", {
    method: "PATCH",
  });
}
