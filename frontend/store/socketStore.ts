import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import { API_BASE } from "@taskShivManager/lib/api";
import { NotificationItem, Task, useTaskStore } from "./taskStore";
import { useAuthStore } from "./authStore";

export interface SocketStore {
  socket: Socket | null;
  connect: (token: string) => void;
  disconnect: () => void;
}

export const useSocketStore = create<SocketStore>((set, get) => ({
  socket: null,

  connect: (token: string) => {
    const existing = get().socket;
    if (existing && existing.connected) return;
    if (existing) existing.disconnect();

    const socket = io(API_BASE, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("notification", (data: NotificationItem) => {
      useTaskStore.getState().prependNotification(data);
      const current = useAuthStore.getState().unreadCount;
      useAuthStore.getState().setUnreadCount(current + 1);
    });

    socket.on("task:created", (task: Task) => {
      useTaskStore.getState().upsertTask(task);
    });

    socket.on("task:updated", (task: Task) => {
      useTaskStore.getState().upsertTask(task);
    });

    socket.on("task:deleted", ({ _id }: { _id: string }) => {
      useTaskStore.getState().removeTask(_id);
    });

    set({ socket });
  },

  disconnect: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
