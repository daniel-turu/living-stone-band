"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import { PendingApprovalsDrawer } from "@/components/admin/PendingApprovalsDrawer";
import { Bell, Calendar, Home, LogOut, PlayCircle, UserCircle, User } from "lucide-react";

export function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, pendingUsers, logout } = useAuthStore();
  const [showApprovals, setShowApprovals] = useState(false);
  const isAdminOrLeader =
    currentUser?.systemRole === "admin" ||
    currentUser?.systemRole === "leader" ||
    Boolean(currentUser?.isBandLeader);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#060814]/90 backdrop-blur-xl border-b border-[#1D2352]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 active:scale-95 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-[#0D0E73] flex items-center justify-center shadow-lg border border-white/20 overflow-hidden">
              <LivingStoneLogo variant="icon" size="sm" className="w-full h-full" />
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-white block leading-none">
                LIVING STONE
              </span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider block">
                WORSHIP TEAM
              </span>
            </div>
          </Link>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser && (
              <nav className="hidden sm:flex items-center gap-1 bg-[#0E1338] p-1 rounded-full border border-[#1D2352]">
                <Link
                  href="/"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    pathname === "/"
                      ? "bg-[#161E48] text-white border border-[#5069F7]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
                <Link
                  href="/calendar"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    pathname === "/calendar"
                      ? "bg-[#161E48] text-white border border-[#5069F7]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Calendar</span>
                </Link>
                <Link
                  href="/videos"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    pathname === "/videos"
                      ? "bg-[#161E48] text-white border border-[#5069F7]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Videos</span>
                </Link>
                <Link
                  href="/profile"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    pathname === "/profile"
                      ? "bg-[#161E48] text-white border border-[#5069F7]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Profile</span>
                </Link>
              </nav>
            )}

            {/* Admin Approvals Notification Bell */}
            {isAdminOrLeader && (
              <button
                onClick={() => setShowApprovals(true)}
                className="relative p-2 rounded-full bg-[#12173B] border border-[#252D66] hover:border-[#3D4A9E] text-slate-300 hover:text-white transition-all shadow-md active:scale-95"
                title="Member Approvals"
              >
                <Bell className="w-4 h-4" />
                {pendingUsers.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center animate-bounce shadow-md">
                    {pendingUsers.length}
                  </span>
                )}
              </button>
            )}

            {/* User Profile Info */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-[#1D2352]">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                  title="Open My Profile"
                >
                  <div className="hidden md:block text-right">
                    <p className="text-xs font-bold text-white leading-tight">
                      {currentUser.fullName}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400 capitalize">
                      {currentUser.systemRole === "admin"
                        ? currentUser.isBandLeader
                          ? `${currentUser.leaderTitle || "Band Leader"} • Admin`
                          : "System Admin"
                        : currentUser.isBandLeader || currentUser.systemRole === "leader"
                          ? currentUser.leaderTitle || "Band Leader"
                          : "Band Member"}
                    </p>
                  </div>

                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName}
                      className="w-8 h-8 rounded-full object-cover border border-white/20 shadow-md"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0C1075] to-[#780B2B] flex items-center justify-center font-bold text-white text-xs border border-white/20 shadow-md">
                      {currentUser.fullName.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                </Link>

                <button
                  onClick={() => void handleLogout()}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] text-white text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all"
              >
                <UserCircle className="w-4 h-4" />
                <span>Log In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Admin Approvals Drawer */}
      {isAdminOrLeader && (
        <PendingApprovalsDrawer
          isOpen={showApprovals}
          onClose={() => setShowApprovals(false)}
        />
      )}
    </>
  );
}
