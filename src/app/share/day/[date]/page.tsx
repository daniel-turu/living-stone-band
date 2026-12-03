import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthenticatedUser } from "@/lib/session";
import {
  formatShareDate,
  formatShareTime,
  getCalendarTasksByDate,
  getRequestBaseUrl,
  summarizeTaskSlots,
} from "@/lib/share-data";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Lock,
  Music,
  UserCheck,
} from "lucide-react";

type Props = {
  params: Promise<{ date: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  const [baseUrl, tasks] = await Promise.all([
    getRequestBaseUrl(),
    getCalendarTasksByDate(date),
  ]);

  const readableDate = formatShareDate(date);
  const title = `${readableDate} — Living Stone Worship Roster`;
  const description =
    tasks.length > 0
      ? tasks
          .map((t) => {
            const timeLabel = formatShareTime(t.time);
            const mins = summarizeTaskSlots(t);
            return `${t.title}${timeLabel ? ` (${timeLabel})` : ""}: ${mins}`;
          })
          .join(" | ")
      : "View the worship singing schedule inside the Living Stone App.";

  const ogImage = `${baseUrl}/api/og?type=day&date=${encodeURIComponent(date)}`;
  const shareUrl = `${baseUrl}/share/day/${encodeURIComponent(date)}`;

  return {
    title,
    description: description.slice(0, 340),
    openGraph: {
      title,
      description: description.slice(0, 340),
      url: shareUrl,
      siteName: "Living Stone Worship Team",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 340),
      images: [ogImage],
    },
  };
}

export default async function SharedDayPage({ params }: Props) {
  const { date } = await params;
  const [authUser, tasks] = await Promise.all([
    getAuthenticatedUser(),
    getCalendarTasksByDate(date),
  ]);

  if (!authUser) {
    return (
      <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-[#1D2352] shadow-2xl text-center space-y-5">
          <div className="inline-block px-5 py-3 rounded-3xl bg-[#0D0E73] border border-white/20 shadow-xl">
            <LivingStoneLogo variant="full" size="sm" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5069F7]/15 border border-[#5069F7]/30 text-[#96A5FF] text-[11px] font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Day Worship Roster</span>
            </div>
            <h1 className="text-xl font-black text-white">
              {formatShareDate(date)}
            </h1>
            <p className="text-xs text-slate-400">
              Sign in with your band account to view all services and assigned ministers for this day.
            </p>
          </div>

          <Link
            href={`/login?next=${encodeURIComponent(`/share/day/${date}`)}`}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to View Day Schedule</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#060814] flex flex-col pb-24">
      <TopBar />

      <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 space-y-4">
        <Link
          href="/calendar"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Open Calendar</span>
        </Link>

        <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-[#1D2352] shadow-xl space-y-4">
          <div className="pb-3 border-b border-[#1D2352]">
            <h1 className="text-xl font-black text-white">
              {formatShareDate(date)}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {tasks.length === 0
                ? "No services scheduled for this date."
                : `${tasks.length} ${tasks.length === 1 ? "service" : "services"} scheduled`}
            </p>
          </div>

          {tasks.map((task) => {
            const timeLabel = formatShareTime(task.time);
            return (
              <div
                key={task.id}
                className="p-4 rounded-2xl bg-[#090D23] border border-[#252D66] space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1D2352]">
                  <h2 className="text-sm font-bold text-white">{task.title}</h2>
                  {timeLabel && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[11px] font-semibold border border-[#3D4A9E]">
                      <Clock className="w-3 h-3" />
                      {timeLabel}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {task.slots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-xl bg-[#0E1338] border border-[#1D2352] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                          <Music className="w-3.5 h-3.5 text-purple-400" />
                          {slot.category}
                        </span>
                        {slot.notes && (
                          <span className="text-[11px] text-slate-400 italic">
                            {slot.notes}
                          </span>
                        )}
                      </div>

                      {slot.ministers.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {slot.ministers.map((m, idx) => {
                            const isMe =
                              (m.memberId &&
                                m.memberId === authUser._id.toHexString()) ||
                              m.name.toLowerCase() ===
                                authUser.fullName.toLowerCase();
                            return (
                              <span
                                key={`${m.name}-${idx}`}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border ${
                                  isMe
                                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                                    : "bg-[#161E48] text-white border-[#2D377D]"
                                }`}
                              >
                                {m.memberId && (
                                  <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                                )}
                                <span>{m.name}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
