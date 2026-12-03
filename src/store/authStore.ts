"use client";

import { create } from "zustand";
import { User, MusicalRole, AccountStatus } from "@/types";

export interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  whatsAppNumber: string;
  musicalRoles: MusicalRole[];
  notes?: string;
  avatarFile?: File | null;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

interface AuthState {
  currentUser: User | null;
  pendingUsers: User[];
  teamUsers: User[];
  isLoading: boolean;
  hasHydrated: boolean;

  refreshSession: () => Promise<User | null>;
  fetchPendingUsers: () => Promise<User[]>;
  fetchAllUsers: () => Promise<User[]>;
  register: (
    data: RegisterFormData
  ) => Promise<{ success: boolean; user?: User; activated?: boolean; error?: string }>;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; status?: AccountStatus; error?: string; user?: User }>;
  logout: () => Promise<void>;
  approveUser: (
    userId: string,
    options: {
      isBandLeader: boolean;
      hasAdminAccess: boolean;
      assignedMusicalRoles: MusicalRole[];
      leaderTitle?: string;
    }
  ) => Promise<ActionResult>;
  rejectUser: (userId: string) => Promise<ActionResult>;
  updateUserRole: (
    userId: string,
    options: {
      isBandLeader: boolean;
      hasAdminAccess: boolean;
      leaderTitle?: string;
    }
  ) => Promise<ActionResult>;
  toggleUserStatus: (userId: string) => Promise<ActionResult>;
  deleteUser: (userId: string) => Promise<ActionResult>;
  uploadAvatar: (file: File) => Promise<{ success: boolean; url?: string; error?: string }>;
  updateProfile: (updates: {
    fullName: string;
    whatsAppNumber: string;
    phoneNumber?: string;
    musicalRoles: MusicalRole[];
  }) => Promise<{ success: boolean; user?: User; error?: string }>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  currentUser: null,
  pendingUsers: [],
  teamUsers: [],
  isLoading: false,
  hasHydrated: false,

  refreshSession: async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        set({ currentUser: null, pendingUsers: [], teamUsers: [], hasHydrated: true });
        return null;
      }
      const data = await res.json();
      const user = (data.user as User) || null;
      set({ currentUser: user, hasHydrated: true });

      if (user && (user.systemRole === "admin" || user.systemRole === "leader")) {
        void get().fetchPendingUsers();
      }
      return user;
    } catch {
      set({ currentUser: null, pendingUsers: [], teamUsers: [], hasHydrated: true });
      return null;
    }
  },

  fetchPendingUsers: async () => {
    try {
      const res = await fetch("/api/admin/pending", { cache: "no-store" });
      if (!res.ok) {
        set({ pendingUsers: [] });
        return [];
      }
      const data = await res.json();
      const list = Array.isArray(data.users) ? (data.users as User[]) : [];
      set({ pendingUsers: list });
      return list;
    } catch {
      return [];
    }
  },

  fetchAllUsers: async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (!res.ok) {
        set({ teamUsers: [] });
        return [];
      }
      const data = await res.json();
      const list = Array.isArray(data.users) ? (data.users as User[]) : [];
      set({
        teamUsers: list,
        pendingUsers: list.filter((u) => u.accountStatus === "pending_approval"),
      });
      return list;
    } catch {
      return [];
    }
  },

  register: async (data: RegisterFormData) => {
    set({ isLoading: true });
    try {
      const formData = new FormData();
      formData.append("fullName", data.fullName);
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("phoneNumber", data.phoneNumber || data.whatsAppNumber);
      formData.append("whatsAppNumber", data.whatsAppNumber);
      formData.append("musicalRoles", JSON.stringify(data.musicalRoles));
      if (data.notes) {
        formData.append("notes", data.notes);
      }
      if (data.avatarFile) {
        formData.append("avatar", data.avatarFile);
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        set({ isLoading: false });
        return { success: false, error: json.error || "Failed to register account." };
      }

      const user = json.user as User;
      const activated = Boolean(json.activated);

      set({
        currentUser: activated ? user : null,
        hasHydrated: true,
        isLoading: false,
      });

      return { success: true, user, activated };
    } catch {
      set({ isLoading: false });
      return { success: false, error: "Network error during registration." };
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get("content-type") || "";
      const json = contentType.includes("application/json")
        ? await res.json()
        : { error: `Unexpected server response (${res.status}).` };

      if (!res.ok) {
        set({ isLoading: false, currentUser: null });
        return {
          success: false,
          status: json.status as AccountStatus | undefined,
          error: json.error || "Failed to log in.",
        };
      }

      const user = json.user as User;
      set({ currentUser: user, hasHydrated: true, isLoading: false });

      if (user.systemRole === "admin" || user.systemRole === "leader") {
        void get().fetchPendingUsers();
      }

      return { success: true, status: "active", user };
    } catch {
      set({ isLoading: false });
      return { success: false, error: "Network error while signing in." };
    }
  },

  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      set({ currentUser: null, pendingUsers: [], teamUsers: [], hasHydrated: true });
    }
  },

  approveUser: async (
    userId: string,
    options: {
      isBandLeader: boolean;
      hasAdminAccess: boolean;
      assignedMusicalRoles: MusicalRole[];
      leaderTitle?: string;
    }
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          isBandLeader: options.isBandLeader,
          hasAdminAccess: options.hasAdminAccess,
          musicalRoles: options.assignedMusicalRoles,
          leaderTitle: options.leaderTitle,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to approve user." };
      }
      const updatedUser = json.user as User | undefined;
      set((state) => ({
        pendingUsers: state.pendingUsers.filter((u) => u.id !== userId),
        teamUsers: updatedUser
          ? state.teamUsers.map((u) => (u.id === userId ? updatedUser : u))
          : state.teamUsers,
      }));
      return { success: true };
    } catch {
      return { success: false, error: "Network error while approving user." };
    }
  },

  rejectUser: async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to reject user." };
      }
      const updatedUser = json.user as User | undefined;
      set((state) => ({
        pendingUsers: state.pendingUsers.filter((u) => u.id !== userId),
        teamUsers: updatedUser
          ? state.teamUsers.map((u) => (u.id === userId ? updatedUser : u))
          : state.teamUsers,
      }));
      return { success: true };
    } catch {
      return { success: false, error: "Network error while declining user." };
    }
  },

  updateUserRole: async (
    userId: string,
    options: {
      isBandLeader: boolean;
      hasAdminAccess: boolean;
      leaderTitle?: string;
    }
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateRole",
          isBandLeader: options.isBandLeader,
          hasAdminAccess: options.hasAdminAccess,
          leaderTitle: options.leaderTitle,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to update role." };
      }
      const updatedUser = json.user as User | undefined;
      if (updatedUser) {
        set((state) => ({
          teamUsers: state.teamUsers.map((u) => (u.id === userId ? updatedUser : u)),
          currentUser:
            state.currentUser?.id === userId ? updatedUser : state.currentUser,
        }));
      }
      return { success: true };
    } catch {
      return { success: false, error: "Network error while updating role." };
    }
  },

  toggleUserStatus: async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggleStatus" }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to update account status." };
      }
      const updatedUser = json.user as User | undefined;
      if (updatedUser) {
        set((state) => ({
          teamUsers: state.teamUsers.map((u) => (u.id === userId ? updatedUser : u)),
          pendingUsers: state.pendingUsers.filter((u) => u.id !== userId),
        }));
      }
      return { success: true };
    } catch {
      return { success: false, error: "Network error while updating status." };
    }
  },

  deleteUser: async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to delete account." };
      }
      set((state) => ({
        teamUsers: state.teamUsers.filter((u) => u.id !== userId),
        pendingUsers: state.pendingUsers.filter((u) => u.id !== userId),
      }));
      return { success: true };
    } catch {
      return { success: false, error: "Network error while deleting account." };
    }
  },

  uploadAvatar: async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to upload avatar." };
      }

      if (json.user) {
        set({ currentUser: json.user as User });
      }
      return { success: true, url: json.url as string };
    } catch {
      return { success: false, error: "Network error while uploading image." };
    }
  },

  updateProfile: async (updates) => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || "Failed to update profile." };
      }
      const user = json.user as User;
      set({ currentUser: user });
      return { success: true, user };
    } catch {
      return { success: false, error: "Network error while updating profile." };
    }
  },
}));
