import { create } from "zustand";

export interface SubtaskItem {
  _id: string;
  title: string;
  completed: boolean;
  completedAt?: string | null;
}

export interface CommentItem {
  _id: string;
  authorId?: string;
  authorName: string;
  authorRole?: string;
  text: string;
  createdAt: string;
}

export interface Task {
  _id: string;
  organizationId?: string;
  taskKey?: string;
  title: string;
  description: string;
  dueDate: string;
  priority: "urgent" | "high" | "medium" | "low";
  status:
    | "todo"
    | "pending"
    | "in-progress"
    | "review"
    | "blocked"
    | "completed";
  tags?: string[];
  estimatedHours?: number;
  actualHours?: number;
  subtasks?: SubtaskItem[];
  comments?: CommentItem[];
  createdByName: string;
  createdBy: string;
  assignedToName: string;
  assignedTo: string;
  completedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  pendingAction?: {
    action: "update" | "delete" | null;
    requestedBy?: string;
    requestedByName?: string;
    updateData?: Record<string, unknown> | null;
    approved?: boolean;
    createdAt?: string | null;
  };
}

export interface NotificationItem {
  _id: string;
  userId: string;
  message: string;
  type: string;
  taskId?: string;
  taskKey?: string;
  seen: boolean;
  createdAt: string;
}

interface TaskStore {
  tasks: Task[];
  givenTask: Task[];
  assignedTask: Task[];
  notifications: NotificationItem[];

  setTasks: (tasks: Task[]) => void;
  upsertTask: (task: Task) => void;
  removeTask: (id: string) => void;
  setGivenTask: (tasks: Task[]) => void;
  setAssignedTasks: (tasks: Task[]) => void;
  setNotifications: (notifications: NotificationItem[]) => void;
  prependNotification: (notification: NotificationItem) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  givenTask: [],
  assignedTask: [],
  notifications: [],

  setTasks: (tasks) => set({ tasks }),
  upsertTask: (task) =>
    set((state) => {
      const exists = state.tasks.some((t) => t._id === task._id);
      const tasks = exists
        ? state.tasks.map((t) => (t._id === task._id ? task : t))
        : [task, ...state.tasks];
      return {
        tasks,
        givenTask: state.givenTask.map((t) => (t._id === task._id ? task : t)),
        assignedTask: state.assignedTask.map((t) =>
          t._id === task._id ? task : t
        ),
      };
    }),
  removeTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== id),
      givenTask: state.givenTask.filter((t) => t._id !== id),
      assignedTask: state.assignedTask.filter((t) => t._id !== id),
    })),
  setGivenTask: (givenTask) => set({ givenTask }),
  setAssignedTasks: (assignedTask) => set({ assignedTask }),
  setNotifications: (notifications) => set({ notifications }),
  prependNotification: (notification) =>
    set((state) => ({
      notifications: [
        notification,
        ...state.notifications.filter((n) => n._id !== notification._id),
      ].slice(0, 30),
    })),
}));
