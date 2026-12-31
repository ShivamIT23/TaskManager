import { create } from "zustand";
import { apiFetch } from "@taskShivManager/lib/api";

export interface AuthUser {
  _id: string;
  username: string;
  fullName: string;
  jobTitle: string;
  email: string;
  role: "owner" | "admin" | "manager" | "member" | "viewer";
  avatarColor?: string;
  organizationId: string;
}

export interface Organization {
  _id: string;
  name: string;
  slug: string;
  industry: string;
  plan: "starter" | "growth" | "enterprise";
  maxMembers: number;
  inviteCode: string;
  allowedDomain?: string;
  allowDomainAutoJoin?: boolean;
  settings: {
    requireApprovalForUpdate: boolean;
    requireApprovalForDelete: boolean;
    allowMembersToCreateTasks: boolean;
  };
  createdAt?: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  organization: Organization | null;
  permissions: string[];
  unreadCount: number;
  loading: boolean;
  initialized: boolean;
  setSession: (payload: {
    token: string;
    user: AuthUser;
    organization: Organization;
    permissions: string[];
  }) => void;
  setOrganization: (org: Organization) => void;
  setUnreadCount: (count: number) => void;
  loadMe: () => Promise<boolean>;
  logout: () => void;
  can: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  organization: null,
  permissions: [],
  unreadCount: 0,
  loading: false,
  initialized: false,

  setSession: ({ token, user, organization, permissions }) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }
    set({
      token,
      user,
      organization,
      permissions,
      initialized: true,
    });
  },

  setOrganization: (organization) => set({ organization }),

  setUnreadCount: (unreadCount) => set({ unreadCount }),

  loadMe: async () => {
    if (typeof window === "undefined") return false;
    const token = localStorage.getItem("token");
    if (!token) {
      set({
        token: null,
        user: null,
        organization: null,
        permissions: [],
        initialized: true,
        loading: false,
      });
      return false;
    }

    set({ loading: true, token });
    try {
      const data = await apiFetch<{
        user: AuthUser;
        organization: Organization;
        permissions: string[];
        unreadCount: number;
      }>("/api/auth/me", {}, token);

      set({
        token,
        user: data.user,
        organization: data.organization,
        permissions: data.permissions || [],
        unreadCount: data.unreadCount || 0,
        loading: false,
        initialized: true,
      });
      return true;
    } catch {
      localStorage.removeItem("token");
      set({
        token: null,
        user: null,
        organization: null,
        permissions: [],
        unreadCount: 0,
        loading: false,
        initialized: true,
      });
      return false;
    }
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
    set({
      token: null,
      user: null,
      organization: null,
      permissions: [],
      unreadCount: 0,
      initialized: true,
    });
  },

  can: (permission: string) => get().permissions.includes(permission),
}));
