"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { PendingApprovalsDrawer } from "@/components/admin/PendingApprovalsDrawer";
import { Announcement, CalendarTask, WorshipVideo } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  Clock,
  Megaphone,
  Music,
  PlayCircle,
  Plus,
  Trash2,
  Users,
  X,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Share2,
} from "lucide-react";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatEventDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime12h(timeStr?: string): string | null {
  if (!timeStr) return null;
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export default function HomePage() {
  const { currentUser, pendingUsers } = useAuthStore();
  const todayStr = useMemo(() => getTodayDateString(), []);

  const [upcomingEvents, setUpcomingEvents] = useState<CalendarTask[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [recentVideos, setRecentVideos] = useState<WorshipVideo[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [showApprovals, setShowApprovals] = useState(false);

  // Admin Announcement Composer State
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annPriority, setAnnPriority] = useState<Announcement["priority"]>("normal");
  const [isPosting, setIsPosting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isAdmin = currentUser?.systemRole === "admin";
  const isAdminOrLeader =
    isAdmin ||
    currentUser?.systemRole === "leader" ||
    Boolean(currentUser?.isBandLeader);
  const loading = Boolean(currentUser) && loadedUserId !== currentUser?.id;

  const showTempFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  useEffect(() => {
    if (!currentUser) return;
    let active = true;

    Promise.all([
      fetch(`/api/calendar?upcoming=true&from=${encodeURIComponent(todayStr)}`, {
        cache: "no-store",
      }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/announcements", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/videos?limit=2", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([calData, annData, videoData]) => {
        if (!active) return;
        if (calData?.tasks) {
          setUpcomingEvents(calData.tasks as CalendarTask[]);
        }
        if (annData?.announcements) {
          setAnnouncements(annData.announcements as Announcement[]);
        }
        if (videoData?.videos) {
          setRecentVideos(videoData.videos as WorshipVideo[]);
        }
        setLoadedUserId(currentUser.id);
      })
      .catch(() => {
        if (active) setLoadedUserId(currentUser.id);
      });

    return () => {
      active = false;
    };
  }, [currentUser, todayStr]);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    setIsPosting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle,
          content: annContent,
          priority: annPriority,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showTempFeedback("error", json.error || "Could not post announcement.");
        setIsPosting(false);
        return;
      }

      setAnnouncements((prev) => [json.announcement as Announcement, ...prev]);
      setAnnTitle("");
      setAnnContent("");
      setAnnPriority("normal");
      setShowAnnouncementForm(false);
      showTempFeedback("success", "Announcement posted to the team!");
    } catch {
      showTempFeedback("error", "Network error while posting announcement.");
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!isAdmin) return;
    try {
      const res = await fetch(`/api/announcements/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json();
        showTempFeedback("error", json.error || "Could not delete announcement.");
        return;
      }
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      showTempFeedback("success", "Announcement removed.");
    } catch {
      showTempFeedback("error", "Network error while deleting announcement.");
    }
  };

  const priorityStyle = (priority: Announcement["priority"]) => {
    if (priority === "urgent") {
      return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    }
    if (priority === "important") {
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    }
    return "bg-[#161E48] text-[#96A5FF] border-[#3D4A9E]";
  };

  const shareAnnouncementToWhatsApp = (ann: Announcement) => {
    const shareUrl = `${window.location.origin}/share/announcement/${ann.id}`;
    const text = `*LIVING STONE WORSHIP TEAM*\n*${ann.title}*\n\n${ann.content}\n\nOpen in App: ${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareEventToWhatsApp = (event: CalendarTask) => {
    const shareUrl = `${window.location.origin}/share/event/${event.id}`;
    const timeLabel = formatTime12h(event.time);
    const slotLines = event.slots
      .filter((s) => s.ministers.length > 0)
      .map((s) => `• ${s.category}: ${s.ministers.map((m) => m.name).join(", ")}`)
      .join("\n");
    const text = `*LIVING STONE WORSHIP TEAM*\n*${event.title}* (${formatEventDate(event.date)}${timeLabel ? ` • ${timeLabel}` : ""})\n\n${slotLines}\n\nOpen in App: ${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareVideoToWhatsApp = (video: WorshipVideo) => {
    const shareUrl = `${window.location.origin}/share/video/${video.id}`;
    const singerNames = video.singers.map((s) => s.name).join(", ");
    const lines = [
      "*LIVING STONE WORSHIP TEAM*",
      `*${video.title}*`,
      `${video.category} • ${formatEventDate(video.date)}${video.serviceTitle ? ` (${video.serviceTitle})` : ""}`,
      singerNames ? `Singers: ${singerNames}` : "",
      "",
      `Watch in App: ${shareUrl}`,
    ].filter((line, i, arr) => !(line === "" && arr[i - 1] === ""));
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#060814] flex flex-col pb-24">
        <TopBar />

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-6">
          {/* Compact Greeting */}
          {currentUser && (
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Living Stone Worship Team
                </p>
                <h1 className="text-xl sm:text-2xl font-black text-white truncate">
                  Hi, {currentUser.fullName.split(" ")[0]}
                </h1>
              </div>
              <p className="text-xs text-slate-400 shrink-0">
                {formatEventDate(todayStr)}
              </p>
            </div>
          )}

          {/* Pending Approvals Alert (Admin / Leader only when applicants are waiting) */}
          {isAdminOrLeader && pendingUsers.length > 0 && (
            <div className="px-4 py-3 rounded-2xl bg-gradient-to-r from-[#12173B] to-[#360513] border border-[#780B2B]/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Clock className="w-4 h-4 text-rose-300 shrink-0" />
                <p className="text-xs font-semibold text-white truncate">
                  {pendingUsers.length} pending registration
                  {pendingUsers.length > 1 ? "s" : ""} waiting for review
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowApprovals(true)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 shrink-0 flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Review</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Section 1: Announcements */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-400" />
                <span>Announcements</span>
              </h2>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAnnouncementForm((prev) => !prev)}
                  className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-95 text-white text-xs font-bold border border-white/20 flex items-center gap-1 shrink-0"
                >
                  {showAnnouncementForm ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      <span>Close</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>New</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Admin-only Announcement Composer */}
            {isAdmin && showAnnouncementForm && (
              <form
                onSubmit={(e) => void handleCreateAnnouncement(e)}
                className="p-4 rounded-2xl bg-[#0B0F29] border border-[#252D66] space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="e.g. Saturday Rehearsal at 4:00 PM"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Write announcement details for the band..."
                    className="w-full p-3 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {(["normal", "important", "urgent"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setAnnPriority(p)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold capitalize border transition-all ${
                          annPriority === p
                            ? priorityStyle(p)
                            : "bg-[#060814] text-slate-400 border-[#1D2352]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={isPosting}
                    className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 disabled:opacity-50"
                  >
                    {isPosting ? "Posting..." : "Post Announcement"}
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <p className="text-xs text-slate-500 py-2">Loading announcements...</p>
            ) : announcements.length === 0 ? (
              <p className="text-xs text-slate-500 py-1">No announcements yet.</p>
            ) : (
              <div className="space-y-2.5">
                {announcements.map((ann) => (
                  <article
                    key={ann.id}
                    className="p-4 rounded-2xl bg-[#0B0F29]/90 border border-[#1D2352] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${priorityStyle(ann.priority)}`}
                        >
                          {ann.priority}
                        </span>
                        <h3 className="text-sm font-bold text-white">
                          {ann.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => shareAnnouncementToWhatsApp(ann)}
                          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/15 transition-colors"
                          title="Share announcement to WhatsApp"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteAnnouncement(ann.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete announcement"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                      {ann.content}
                    </p>

                    <p className="text-[10px] text-slate-500">
                      Posted by {ann.authorName} • {formatDate(ann.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: Upcoming Events (from Calendar Tasks) */}
          <section className="space-y-3 pt-1 border-t border-[#1D2352]/60">
            <div className="flex items-center justify-between gap-3 pt-2">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5069F7]" />
                <span>Upcoming Events</span>
              </h2>

              <Link
                href="/calendar"
                className="text-xs font-semibold text-[#96A5FF] hover:text-white flex items-center gap-1 shrink-0"
              >
                <span>Calendar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500 py-2">Loading upcoming events...</p>
            ) : upcomingEvents.length === 0 ? (
              <div className="flex items-center justify-between gap-3 py-1">
                <p className="text-xs text-slate-500">
                  No upcoming services or events scheduled yet.
                </p>
                {isAdmin && (
                  <Link
                    href="/calendar"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5069F7] hover:underline shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingEvents.map((event) => {
                  const timeLabel = formatTime12h(event.time);
                  return (
                    <Link
                      key={event.id}
                      href="/calendar"
                      className="block p-4 rounded-2xl bg-[#0B0F29]/90 hover:bg-[#10163B] border border-[#1D2352] hover:border-[#3D4A9E] transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[11px] font-bold border border-[#3D4A9E]">
                            {formatEventDate(event.date)}
                            {timeLabel ? ` • ${timeLabel}` : ""}
                          </span>
                          <h3 className="text-sm font-bold text-white">
                            {event.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              shareEventToWhatsApp(event);
                            }}
                            className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/15 transition-colors"
                            title="Share event to WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <ArrowRight className="w-4 h-4 text-slate-500" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {event.slots
                          .filter((slot) => slot.ministers.length > 0)
                          .map((slot) => (
                            <div
                              key={slot.id}
                              className="flex flex-wrap items-center gap-1.5 text-xs"
                            >
                              <span className="text-purple-300 font-semibold flex items-center gap-1">
                                <Music className="w-3 h-3 text-purple-400" />
                                {slot.category}:
                              </span>
                              {slot.ministers.map((m, idx) => {
                                const isMe =
                                  (m.memberId && m.memberId === currentUser?.id) ||
                                  m.name.toLowerCase() ===
                                    currentUser?.fullName.toLowerCase();
                                return (
                                  <span
                                    key={`${m.name}-${idx}`}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium border ${
                                      isMe
                                        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                                        : "bg-[#12173B] text-slate-200 border-[#252D66]"
                                    }`}
                                  >
                                    {m.memberId && (
                                      <UserCheck className="w-2.5 h-2.5 text-emerald-400" />
                                    )}
                                    {m.name}
                                  </span>
                                );
                              })}
                            </div>
                          ))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: Recent Worship Videos */}
          <section className="space-y-3 pt-1 border-t border-[#1D2352]/60">
            <div className="flex items-center justify-between gap-3 pt-2">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-rose-400" />
                <span>Recent Worship Videos</span>
              </h2>

              <Link
                href="/videos"
                className="text-xs font-semibold text-rose-300 hover:text-white flex items-center gap-1 shrink-0"
              >
                <span>All Videos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500 py-2">Loading recent videos...</p>
            ) : recentVideos.length === 0 ? (
              <div className="flex items-center justify-between gap-3 py-1">
                <p className="text-xs text-slate-500">
                  No worship videos posted yet.
                </p>
                {isAdmin && (
                  <Link
                    href="/videos"
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-400 hover:underline shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Post Video</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recentVideos.map((video) => (
                  <div
                    key={video.id}
                    className="rounded-2xl bg-[#0B0F29]/90 border border-[#1D2352] hover:border-rose-400/40 overflow-hidden transition-all flex flex-col"
                  >
                    <Link
                      href="/videos"
                      className="relative aspect-video bg-black overflow-hidden block group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <PlayCircle className="w-6 h-6" />
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/85 text-white text-[10px] font-bold">
                          {video.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-black/75 text-slate-200 text-[10px] font-medium">
                          {formatEventDate(video.date)}
                        </span>
                      </div>
                    </Link>

                    <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link href="/videos" className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-white line-clamp-2 hover:text-rose-200 transition-colors">
                            {video.title}
                          </h3>
                          {video.serviceTitle && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {video.serviceTitle}
                            </p>
                          )}
                        </Link>
                        <button
                          type="button"
                          onClick={() => shareVideoToWhatsApp(video)}
                          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/15 transition-colors shrink-0"
                          title="Share video to WhatsApp"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {video.singers.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {video.singers.map((singer, idx) => {
                            const isMe =
                              (singer.memberId && singer.memberId === currentUser?.id) ||
                              singer.name.toLowerCase() ===
                                currentUser?.fullName.toLowerCase();
                            return (
                              <span
                                key={`${singer.name}-${idx}`}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium border ${
                                  isMe
                                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                                    : "bg-[#12173B] text-slate-200 border-[#252D66]"
                                }`}
                              >
                                {singer.memberId && (
                                  <UserCheck className="w-2.5 h-2.5 text-emerald-400" />
                                )}
                                {singer.name}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        {isAdminOrLeader && (
          <PendingApprovalsDrawer
            isOpen={showApprovals}
            onClose={() => setShowApprovals(false)}
          />
        )}

        <BottomNav />
      </div>
    </AuthGuard>
  );
}
