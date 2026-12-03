"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import { User } from "@/types";
import {
  Clock,
  MessageCircle,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  Music,
  User as UserIcon,
} from "lucide-react";

interface PendingSummary {
  id: string;
  fullName: string;
  whatsAppNumber?: string;
  musicalRoles: string[];
  avatarUrl?: string;
}

export default function PendingApprovalPage() {
  const router = useRouter();
  const { refreshSession } = useAuthStore();

  const [pendingUser, setPendingUser] = useState<PendingSummary | null>(null);
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const checkStatus = useCallback(async () => {
    setChecking(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/auth/pending-status", { cache: "no-store" });
      if (!res.ok) {
        setPendingUser(null);
        setLoaded(true);
        setChecking(false);
        return;
      }

      const data = await res.json();
      if (data.status === "active" && data.user) {
        await refreshSession();
        setStatusMessage("Your account is now active! Redirecting to Dashboard...");
        setTimeout(() => {
          router.replace("/");
        }, 900);
      } else if (data.status === "pending_approval" && data.user) {
        setPendingUser(data.user as PendingSummary);
        setStatusMessage(
          "Account is still awaiting admin approval. Please notify your music director."
        );
      } else if (data.status === "rejected" || data.status === "inactive") {
        setPendingUser(null);
        setStatusMessage(
          "Your registration is currently inactive or declined. Please contact the music director."
        );
      }
      setLoaded(true);
    } catch {
      setStatusMessage("Unable to check approval status right now.");
      setLoaded(true);
    } finally {
      setChecking(false);
    }
  }, [refreshSession, router]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/pending-status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (!active) return;
        if (data?.status === "active" && data.user) {
          await refreshSession();
          router.replace("/");
          return;
        }
        if (data?.status === "pending_approval" && data.user) {
          setPendingUser(data.user as PendingSummary);
        }
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [refreshSession, router]);

  const getWhatsAppMessage = () => {
    const name = pendingUser?.fullName || "A new band member";
    const roles = pendingUser?.musicalRoles?.join(", ") || "Worship Team Member";
    const text = `Hi Worship Director / Admin!\n\nI have registered my profile on the Living Stone Worship Team Web App.\n\nName: ${name}\nInstruments/Roles: ${roles}\n\nPlease review and activate my account so I can view our Sunday service arrangements and practice resources.\n\nThank you!`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 ls-gradient-glow pointer-events-none" />

      <div className="w-full max-w-md mx-auto z-10 space-y-6 text-center my-6">
        {/* Brand Logo */}
        <div className="inline-block px-5 py-3 rounded-3xl bg-[#0D0E73] shadow-2xl border border-white/20">
          <LivingStoneLogo variant="full" size="sm" />
        </div>

        {/* Status Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Clock className="w-4 h-4 text-amber-400 animate-spin" />
            Registration Received — Pending Activation
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Welcome, {pendingUser?.fullName?.split(" ")[0] || "Band Member"}!
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            Your registration is safely recorded. To protect church service plans and assignments, a system admin or music leader must activate your account.
          </p>
        </div>

        {/* User Summary Card (only shown for verified pending session cookie) */}
        {pendingUser && (
          <div className="glass-panel rounded-3xl p-5 text-left space-y-3 border border-[#1D2352] shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#1D2352]">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Registration Summary
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                Awaiting Admin Review
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                  Full Name
                </span>
                <span className="font-semibold text-white">{pendingUser.fullName}</span>
              </div>

              {pendingUser.whatsAppNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-2">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                    WhatsApp
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {pendingUser.whatsAppNumber}
                  </span>
                </div>
              )}

              <div className="pt-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5 mb-1.5">
                  <Music className="w-3.5 h-3.5 text-purple-400" />
                  Musical Roles
                </span>
                <div className="flex flex-wrap gap-1">
                  {pendingUser.musicalRoles?.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-lg bg-[#161E48] text-purple-300 text-[10px] font-medium border border-purple-500/20"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {loaded && !pendingUser && !statusMessage && (
          <div className="p-3.5 rounded-2xl bg-[#0E1338] border border-[#1D2352] text-xs text-slate-300">
            Sign in on the Login page to check the latest activation status of your account.
          </div>
        )}

        {/* Status Message Notification */}
        {statusMessage && (
          <div
            className={`p-3 rounded-2xl text-xs flex items-center justify-center gap-2 animate-in fade-in ${
              statusMessage.includes("active!")
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                : "bg-slate-800/80 border border-slate-700 text-slate-300"
            }`}
          >
            {statusMessage.includes("active!") ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-1">
          <a
            href={getWhatsAppMessage()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 active:scale-98 text-white text-xs font-bold shadow-lg shadow-emerald-900/40 border border-emerald-400/30 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Notify Music Leader on WhatsApp</span>
          </a>

          {pendingUser && (
            <button
              onClick={() => void checkStatus()}
              disabled={checking}
              className="w-full py-3 px-5 rounded-2xl bg-[#0E1338] hover:bg-[#161E48] active:scale-98 text-slate-200 text-xs font-semibold border border-[#1D2352] hover:border-[#2D377D] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#5069F7] ${checking ? "animate-spin" : ""}`}
              />
              <span>{checking ? "Checking Approval Status..." : "Check Status / Refresh"}</span>
            </button>
          )}
        </div>

        {/* Back to Login */}
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Log In</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export type { User };
