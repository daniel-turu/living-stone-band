import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthenticatedUser } from "@/lib/session";
import {
  formatShareDate,
  formatShareTime,
  getCalendarTaskById,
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
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [baseUrl, task] = await Promise.all([
    getRequestBaseUrl(),
    getCalendarTaskById(id),
  ]);

  if (!task) {
    return {
      title: "Service Schedule • Living Stone Worship Team",
      description: "Sign in to view the worship service singing roster.",
    };
  }

  const timeLabel = formatShareTime(task.time);
  const title = `${task.title} (${formatShareDate(task.date)}${timeLabel ? ` • ${timeLabel}` : ""})`;
  const description =
    summarizeTaskSlots(task) || "View singing assignments inside the Living Stone App.";
  const ogImage = `${baseUrl}/api/og?type=event&id=${encodeURIComponent(id)}`;
  const shareUrl = `${baseUrl}/share/event/${encodeURIComponent(id)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: shareUrl,
      siteName: "Living Stone Worship Team",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: task.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SharedEventPage({ params }: Props) {
  const { id } = await params;
  const [authUser, task] = await Promise.all([
    getAuthenticatedUser(),
    getCalendarTaskById(id),
  ]);

  if (!authUser) {
    const timeLabel = task ? formatShareTime(task.time) : null;
    return (
      <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-[#1D2352] shadow-2xl text-center space-y-5">
          <div className="inline-block px-5 py-3 rounded-3xl bg-[#0D0E73] border border-white/20 shadow-xl">
            <LivingStoneLogo variant="full" size="sm" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5069F7]/15 border border-[#5069F7]/30 text-[#96A5FF] text-[11px] font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Service Roster</span>
            </div>
            <h1 className="text-xl font-black text-white">
              {task ? task.title : "Living Stone Service Roster"}
            </h1>
            {task && (
              <p className="text-xs text-slate-300 font-medium">
                {formatShareDate(task.date)}
                {timeLabel ? ` • ${timeLabel}` : ""}
              </p>
            )}
            <p className="text-xs text-slate-400">
              Sign in with your band account to view the full ministers list and schedule.
            </p>
          </div>

          <Link
            href={`/login?next=${encodeURIComponent(`/share/event/${id}`)}`}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to Open Roster</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  const timeLabel = task ? formatShareTime(task.time) : null;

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

        {!task ? (
          <div className="glass-panel rounded-3xl p-8 border border-[#1D2352] text-center space-y-3">
            <h1 className="text-base font-bold text-white">Schedule Not Found</h1>
            <p className="text-xs text-slate-400">
              This service schedule may have been removed or updated.
            </p>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#12173B] text-white text-xs font-bold border border-[#252D66]"
            >
              Go to Calendar
            </Link>
          </div>
        ) : (
          <section className="glass-panel rounded-3xl p-6 border border-[#1D2352] shadow-xl space-y-4">
            <div className="pb-3 border-b border-[#1D2352] space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[11px] font-bold border border-[#3D4A9E]">
                  <Calendar className="w-3 h-3" />
                  {formatShareDate(task.date)}
                </span>
                {timeLabel && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#161E48] text-emerald-300 text-[11px] font-bold border border-emerald-500/30">
                    <Clock className="w-3 h-3" />
                    {timeLabel}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                {task.title}
              </h1>
            </div>

            <div className="space-y-3">
              {task.slots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-2xl bg-[#0E1338] border border-[#1D2352] space-y-2"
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

                  {slot.ministers.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {slot.ministers.map((m, idx) => {
                        const isMe =
                          (m.memberId &&
                            m.memberId === authUser._id.toHexString()) ||
                          m.name.toLowerCase() === authUser.fullName.toLowerCase();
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
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      No minister assigned
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
