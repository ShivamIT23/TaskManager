import { create } from "zustand";
import { apiFetch } from "@taskShivManager/lib/api";

export interface OrgUser {
  _id: string;
  username: string;
  fullName?: string;
  email: string;
  role: "owner" | "admin" | "manager" | "member" | "viewer";
  jobTitle?: string;
  avatarColor?: string;
  isActive?: boolean;
  lastLoginAt?: string | null;
}

interface UserListState {
  users: OrgUser[];
  loading: boolean;
  error: string | null;
  fetchUsers: (token?: string) => Promise<void>;
}

export const useUserList = create<UserListState>((set) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async (token?: string) => {
    set({ loading: true, error: null });
    try {
      const data = await apiFetch<OrgUser[]>("/api/auth/users", {}, token);
      set({ users: data, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to fetch team",
        loading: false,
      });
    }
  },
}));
