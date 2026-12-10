"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, PlayCircle, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/videos", label: "Videos", icon: PlayCircle },
  { href: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#060814]/95 backdrop-blur-xl border-t border-[#1D2352] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-lg mx-auto h-16 px-2 grid grid-cols-4 items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-all active:scale-95 ${
                isActive
                  ? "text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div
                className={`px-4 py-1 rounded-full transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#0C1075] to-[#780B2B] shadow-md shadow-[#0C1075]/40 border border-white/20"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`text-[11px] font-semibold leading-none ${
                  isActive ? "text-white" : "text-slate-400"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
