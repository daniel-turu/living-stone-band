"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { SystemRole } from "@/types";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: SystemRole[];
}

const PUBLIC_PATHS = ["/login", "/register", "/pending-approval"];

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, hasHydrated, refreshSession } = useAuthStore();

  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (isPublic) return;
    if (!hasHydrated) {
      void refreshSession();
    }
  }, [hasHydrated, isPublic, refreshSession]);

  useEffect(() => {
    if (isPublic || !hasHydrated) return;

    if (!currentUser) {
      router.replace("/login");
      return;
    }

    if (currentUser.accountStatus === "pending_approval") {
      router.replace("/pending-approval");
      return;
    }

    if (currentUser.accountStatus !== "active" || !currentUser.isActive) {
      router.replace("/login");
      return;
    }

    if (allowedRoles && !allowedRoles.includes(currentUser.systemRole)) {
      router.replace("/");
    }
  }, [currentUser, hasHydrated, isPublic, pathname, router, allowedRoles]);

  if (isPublic) {
    return <>{children}</>;
  }

  if (!hasHydrated) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#0C1075] border-t-[#780B2B] rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-medium">Verifying Living Stone session...</p>
        </div>
      </div>
    );
  }

  if (
    !currentUser ||
    currentUser.accountStatus !== "active" ||
    !currentUser.isActive
  ) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center max-w-xs">
          <div className="w-8 h-8 border-2 border-[#0C1075] border-t-[#780B2B] rounded-full animate-spin" />
          <p className="text-xs text-slate-300">Redirecting to Sign In...</p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.systemRole)) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center max-w-xs">
          <div className="w-8 h-8 border-2 border-[#0C1075] border-t-[#780B2B] rounded-full animate-spin" />
          <p className="text-xs text-slate-300">Checking permissions...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
