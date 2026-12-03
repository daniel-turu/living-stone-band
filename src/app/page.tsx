"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { PendingApprovalsDrawer } from "@/components/admin/PendingApprovalsDrawer";
import { Announcement, CalendarTask } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  Clock,
  Megaphone,
  Music,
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
    ])
      .then(([calData, annData]) => {
        if (!active) return;
        if (calData?.tasks) {
          setUpcomingEvents(calData.tasks as CalendarTask[]);
        }
        if (annData?.announcements) {
          setAnnouncements(annData.announcements as Announcement[]);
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

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#060814] flex flex-col pb-24">
        <TopBar />

        <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-5">
          {/* Welcome Header */}
          {currentUser && (
            <div className="rounded-3xl p-5 sm:p-6 ls-gradient-brand border border-white/20 shadow-xl flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-200/90">
                  Living Stone Worship Team
                </p>
                <h1 className="text-xl sm:text-2xl font-black text-white truncate mt-0.5">
                  Hi, {currentUser.fullName.split(" ")[0]}!
                </h1>
                <p className="text-xs text-slate-200/80 mt-0.5">
                  Upcoming services, assignments & team announcements
                </p>
              </div>
              <Link
                href="/profile"
                className="shrink-0 w-12 h-12 rounded-2xl overflow-hidden border-2 border-white/30 bg-black/30 flex items-center justify-center font-bold text-white text-sm"
                title="My Profile"
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentUser.fullName.substring(0, 2).toUpperCase()
                )}
              </Link>
            </div>
          )}

          {/* Pending Approvals Alert (Admin / Leader only when applicants are waiting) */}
          {isAdminOrLeader && pendingUsers.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#12173B] to-[#360513] border border-[#780B2B]/60 flex items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">
                    {pendingUsers.length} Pending Member Registration
                    {pendingUsers.length > 1 ? "s" : ""}
                  </p>
                  <p className="text-[11px] text-slate-300 truncate">
                    Tap to review and approve access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowApprovals(true)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 shrink-0 flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Review</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-2xl text-xs flex items-center gap-2 border ${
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
          <section className="glass-panel rounded-3xl p-5 border border-[#1D2352] shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Announcements</h2>
                  <p className="text-[11px] text-slate-400">
                    Important updates from worship leadership
                  </p>
                </div>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAnnouncementForm((prev) => !prev)}
                  className="py-2 px-3 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-95 text-white text-xs font-bold border border-white/20 shadow-md flex items-center gap-1.5 shrink-0"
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
                className="p-4 rounded-2xl bg-[#090D23] border border-[#252D66] space-y-3"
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
              <div className="py-6 text-center text-xs text-slate-400">
                Loading announcements...
              </div>
            ) : announcements.length === 0 ? (
              <div className="py-6 text-center rounded-2xl bg-[#090D23] border border-[#1D2352]">
                <p className="text-xs text-slate-400">No announcements posted yet.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {announcements.map((ann) => (
                  <article
                    key={ann.id}
                    className="p-4 rounded-2xl bg-[#090D23] border border-[#1D2352] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${priorityStyle(ann.priority)}`}
                          >
                            {ann.priority}
                          </span>
                          <h3 className="text-sm font-bold text-white">
                            {ann.title}
                          </h3>
                        </div>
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
          <section className="glass-panel rounded-3xl p-5 border border-[#1D2352] shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#5069F7]/10 border border-[#5069F7]/30 text-[#5069F7]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Upcoming Events</h2>
                  <p className="text-[11px] text-slate-400">
                    Scheduled services, invitations & singing assignments
                  </p>
                </div>
              </div>

              <Link
                href="/calendar"
                className="py-2 px-3 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66] text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <span>Calendar</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5069F7]" />
              </Link>
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Loading upcoming events...
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="py-6 text-center rounded-2xl bg-[#090D23] border border-[#1D2352] space-y-2">
                <p className="text-xs text-slate-400">
                  No upcoming services or events scheduled yet.
                </p>
                {isAdmin && (
                  <Link
                    href="/calendar"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5069F7] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule on Calendar</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => {
                  const timeLabel = formatTime12h(event.time);
                  return (
                    <Link
                      key={event.id}
                      href="/calendar"
                      className="block p-4 rounded-2xl bg-[#090D23] hover:bg-[#0E1436] border border-[#1D2352] hover:border-[#3D4A9E] transition-all space-y-2.5"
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
