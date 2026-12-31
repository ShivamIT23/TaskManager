"use client";

import { useEffect } from "react";
import { useSocketStore } from "@taskShivManager/store/socketStore";
import { useAuthStore } from "@taskShivManager/store/authStore";

export const SocketProvider = () => {
  const token = useAuthStore((s) => s.token);
  const connect = useSocketStore((s) => s.connect);
  const disconnect = useSocketStore((s) => s.disconnect);

  useEffect(() => {
    const activeToken =
      token || (typeof window !== "undefined" ? localStorage.getItem("token") : null);
    if (!activeToken) {
      disconnect();
      return;
    }
    connect(activeToken);

    return () => {
      disconnect();
    };
  }, [token, connect, disconnect]);

  return null;
};
