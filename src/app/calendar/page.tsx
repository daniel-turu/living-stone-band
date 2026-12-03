"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { CalendarScheduleForm } from "@/components/calendar/CalendarScheduleForm";
import { CalendarTask, RegisteredMemberOption } from "@/types";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Pencil,
  Trash2,
  MessageCircle,
  Music,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Share2,
} from "lucide-react";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateString(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function getTodayDateString(): string {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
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
  return `${hour12}:${pad2(m)} ${suffix}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const { currentUser } = useAuthStore();
  const todayStr = useMemo(() => getTodayDateString(), []);

  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [registeredMembers, setRegisteredMembers] = useState<
    RegisteredMemberOption[]
  >([]);
  const [loadedMonth, setLoadedMonth] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<CalendarTask | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const canManage = currentUser?.systemRole === "admin";

  const monthKey = `${viewYear}-${pad2(viewMonth + 1)}`;
  const loading = Boolean(currentUser) && loadedMonth !== monthKey;
  const showForm = Boolean(canManage && (isCreatingNew || editingTask));

  const showTempToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!currentUser) return;
    let active = true;

    fetch(`/api/calendar?month=${encodeURIComponent(monthKey)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setTasks(Array.isArray(data.tasks) ? (data.tasks as CalendarTask[]) : []);
          setRegisteredMembers(
            Array.isArray(data.members)
              ? (data.members as RegisteredMemberOption[])
              : []
          );
        }
        setLoadedMonth(monthKey);
      })
      .catch(() => {
        if (active) setLoadedMonth(monthKey);
      });

    return () => {
      active = false;
    };
  }, [currentUser, monthKey]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, CalendarTask[]>();
    for (const task of tasks) {
      const list = map.get(task.date) || [];
      list.push(task);
      map.set(task.date, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
      map.set(key, list);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDate) || [];

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const resetFormState = () => {
    setIsCreatingNew(false);
    setEditingTask(null);
  };

  const goToPrevMonth = () => {
    resetFormState();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    resetFormState();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(toDateString(now.getFullYear(), now.getMonth(), now.getDate()));
    resetFormState();
  };

  const handleSaved = (savedTask: CalendarTask) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === savedTask.id);
      if (exists) {
        return prev.map((t) => (t.id === savedTask.id ? savedTask : t));
      }
      return [...prev, savedTask];
    });
    setSelectedDate(savedTask.date);
    resetFormState();
    showTempToast("success", `Saved "${savedTask.title}" for ${formatReadableDate(savedTask.date)}.`);
  };

  const handleDelete = async (taskId: string) => {
    try {
      const res = await fetch(`/api/calendar/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json();
        showTempToast("error", json.error || "Could not delete task.");
        return;
      }
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      resetFormState();
      showTempToast("success", "Task removed.");
    } catch {
      showTempToast("error", "Network error while deleting task.");
    }
  };

  const shareDayToWhatsApp = (dayTasks: CalendarTask[]) => {
    const shareUrl = `${window.location.origin}/share/day/${selectedDate}`;
    const lines: string[] = [
      `*LIVING STONE WORSHIP TEAM*`,
      `${formatReadableDate(selectedDate)}`,
      "",
    ];

    for (const task of dayTasks) {
      const timeLabel = formatTime12h(task.time);
      lines.push(`*${task.title}${timeLabel ? ` (${timeLabel})` : ""}*`);
      for (const slot of task.slots) {
        if (slot.ministers.length === 0) continue;
        const names = slot.ministers.map((m) => m.name).join(", ");
        const notePart = slot.notes ? ` — _${slot.notes}_` : "";
        lines.push(`• ${slot.category}: ${names}${notePart}`);
      }
      lines.push("");
    }

    lines.push(`Open in App: ${shareUrl}`);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareTaskToWhatsApp = (task: CalendarTask) => {
    const shareUrl = `${window.location.origin}/share/event/${task.id}`;
    const timeLabel = formatTime12h(task.time);
    const lines: string[] = [
      `*LIVING STONE WORSHIP TEAM*`,
      `*${task.title}* (${formatReadableDate(task.date)}${timeLabel ? ` • ${timeLabel}` : ""})`,
      "",
    ];

    for (const slot of task.slots) {
      if (slot.ministers.length === 0) continue;
      const names = slot.ministers.map((m) => m.name).join(", ");
      const notePart = slot.notes ? ` — _${slot.notes}_` : "";
      lines.push(`• ${slot.category}: ${names}${notePart}`);
    }

    lines.push("", `Open in App: ${shareUrl}`);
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

        <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-5">
          {/* Page Header */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                <CalendarIcon className="w-6 h-6 text-[#5069F7]" />
                <span>Calendar Tasks & Singing Roster</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Tap a day to view or add service tasks (English, Hausa, Combined, or Events)
              </p>
            </div>

            <button
              type="button"
              onClick={goToToday}
              className="px-3 py-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66] text-xs font-semibold shrink-0"
            >
              Today
            </button>
          </div>

          {toast && (
            <div
              className={`p-3 rounded-2xl text-xs flex items-center gap-2 border ${
                toast.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
          )}

          {/* Monthly Calendar Grid */}
          <section className="glass-panel rounded-3xl p-4 sm:p-5 border border-[#1D2352] shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={goToPrevMonth}
                className="p-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-300 hover:text-white border border-[#1D2352]"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <h2 className="text-sm sm:text-base font-bold text-white">{monthLabel}</h2>

              <button
                type="button"
                onClick={goToNextMonth}
                className="p-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-300 hover:text-white border border-[#1D2352]"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEKDAYS.map((day, idx) => (
                <div
                  key={day}
                  className={`text-[11px] font-bold py-1 ${
                    idx === 0 ? "text-amber-400" : "text-slate-400"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-12 sm:h-16 rounded-2xl" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dateStr = toDateString(viewYear, viewMonth, dayNum);
                const dayTasks = tasksByDate.get(dateStr) || [];
                const isSelected = selectedDate === dateStr;
                const isToday = todayStr === dateStr;
                const isSunday =
                  new Date(viewYear, viewMonth, dayNum).getDay() === 0;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => {
                      setSelectedDate(dateStr);
                      resetFormState();
                    }}
                    className={`h-12 sm:h-16 rounded-2xl p-1.5 flex flex-col items-center justify-between border transition-all relative ${
                      isSelected
                        ? "bg-gradient-to-br from-[#0C1075] to-[#780B2B] text-white border-white/40 shadow-lg"
                        : dayTasks.length > 0
                          ? "bg-[#12173B] text-white border-[#3D4A9E] hover:border-[#5069F7]"
                          : isToday
                            ? "bg-[#0E1338] text-white border-emerald-500/50"
                            : "bg-[#060814]/60 text-slate-300 border-[#1D2352]/70 hover:bg-[#0E1338]"
                    }`}
                  >
                    <span
                      className={`text-xs font-bold ${
                        !isSelected && isSunday ? "text-amber-400" : ""
                      }`}
                    >
                      {dayNum}
                    </span>

                    {dayTasks.length > 0 ? (
                      <>
                        <span className="sm:hidden w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                          {dayTasks.length === 1
                            ? "1 task"
                            : `${dayTasks.length} tasks`}
                        </span>
                      </>
                    ) : (
                      <span className="h-1.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Day Tasks / Form */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6 border border-[#1D2352] shadow-xl space-y-4">
            {showForm ? (
              <CalendarScheduleForm
                key={`${selectedDate}-${editingTask?.id || "new"}`}
                selectedDate={selectedDate}
                existingTask={editingTask}
                registeredMembers={registeredMembers}
                onSaved={handleSaved}
                onCancel={resetFormState}
              />
            ) : loading ? (
              <div className="py-10 flex flex-col items-center gap-2 text-xs text-slate-400">
                <div className="w-6 h-6 border-2 border-[#0C1075] border-t-[#780B2B] rounded-full animate-spin" />
                <span>Loading tasks...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Day Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1D2352]">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {formatReadableDate(selectedDate)}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedDayTasks.length === 0
                        ? "No tasks scheduled for this day yet"
                        : `${selectedDayTasks.length} ${selectedDayTasks.length === 1 ? "task" : "tasks"} scheduled`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {selectedDayTasks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => shareDayToWhatsApp(selectedDayTasks)}
                        className="py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Share Day</span>
                      </button>
                    )}

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTask(null);
                          setIsCreatingNew(true);
                        }}
                        className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-95 text-white text-xs font-bold border border-white/20 shadow-md flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Task</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Day Tasks List */}
                {selectedDayTasks.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#12173B] border border-[#252D66] text-[#5069F7] flex items-center justify-center mx-auto">
                      <CalendarIcon className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-slate-400">
                      {canManage
                        ? "Tap Add Task above to schedule singers for this day."
                        : "Check back later for assigned ministers on this day."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedDayTasks.map((task) => {
                      const timeLabel = formatTime12h(task.time);
                      return (
                        <div
                          key={task.id}
                          className="p-4 rounded-2xl bg-[#090D23] border border-[#252D66] space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#1D2352]">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-white">
                                  {task.title}
                                </h4>
                                {timeLabel && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[11px] font-semibold border border-[#3D4A9E]">
                                    <Clock className="w-3 h-3" />
                                    {timeLabel}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => shareTaskToWhatsApp(task)}
                                className="p-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-300 border border-emerald-500/30"
                                title="Share task to WhatsApp"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                              {canManage && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCreatingNew(false);
                                      setEditingTask(task);
                                    }}
                                    className="p-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66]"
                                    title="Edit task"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-[#5069F7]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDelete(task.id)}
                                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                    title="Delete task"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2.5">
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
                                    <span className="text-[11px] text-slate-400 italic truncate">
                                      {slot.notes}
                                    </span>
                                  )}
                                </div>

                                {slot.ministers.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.5">
                                    {slot.ministers.map((m, idx) => {
                                      const isMe =
                                        (m.memberId &&
                                          m.memberId === currentUser?.id) ||
                                        m.name.toLowerCase() ===
                                          currentUser?.fullName.toLowerCase();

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
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
        <BottomNav />
      </div>
    </AuthGuard>
  );
}
