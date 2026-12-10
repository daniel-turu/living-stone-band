"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarMinister,
  CalendarTask,
  RegisteredMemberOption,
  WorshipVideo,
} from "@/types";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { MinisterPicker } from "@/components/calendar/MinisterPicker";
import {
  AlertCircle,
  Calendar,
  Loader2,
  Music,
  PlayCircle,
  Save,
  Sparkles,
  X,
} from "lucide-react";

interface VideoFormModalProps {
  isOpen: boolean;
  existingVideo?: WorshipVideo | null;
  registeredMembers: RegisteredMemberOption[];
  onSaved: (video: WorshipVideo) => void;
  onClose: () => void;
}

const VIDEO_CATEGORIES = [
  "Praise & Worship",
  "Ministration",
  "Call to Worship",
  "Choir Ministration",
  "Special Song",
  "Rehearsal",
  "Full Service",
];

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export function VideoFormModal({
  isOpen,
  existingVideo,
  registeredMembers,
  onSaved,
  onClose,
}: VideoFormModalProps) {
  const [youtubeUrl, setYoutubeUrl] = useState(existingVideo?.youtubeUrl || "");
  const [title, setTitle] = useState(existingVideo?.title || "");
  const [date, setDate] = useState(existingVideo?.date || getTodayDateString());
  const [serviceTitle, setServiceTitle] = useState(
    existingVideo?.serviceTitle || ""
  );
  const [category, setCategory] = useState(
    existingVideo?.category || "Praise & Worship"
  );
  const [singers, setSingers] = useState<CalendarMinister[]>(
    existingVideo?.singers || []
  );
  const [notes, setNotes] = useState(existingVideo?.notes || "");

  const [dayTasks, setDayTasks] = useState<CalendarTask[]>([]);
  const [fetchingOembed, setFetchingOembed] = useState(false);
  const [lastLookedUpId, setLastLookedUpId] = useState<string | null>(
    existingVideo?.youtubeId || null
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedYoutubeId = extractYouTubeId(youtubeUrl);

  // Fetch any calendar tasks for the chosen date so admin can 1-tap pull singers
  useEffect(() => {
    if (!isOpen || !date) return;
    let active = true;
    fetch(`/api/calendar?date=${encodeURIComponent(date)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setDayTasks(Array.isArray(data?.tasks) ? (data.tasks as CalendarTask[]) : []);
      })
      .catch(() => {
        if (active) setDayTasks([]);
      });
    return () => {
      active = false;
    };
  }, [isOpen, date]);

  // Auto-fetch YouTube video title when a valid new YouTube link is entered
  useEffect(() => {
    if (!isOpen || !parsedYoutubeId || parsedYoutubeId === lastLookedUpId) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setFetchingOembed(true);
      fetch(`/api/videos/oembed?url=${encodeURIComponent(youtubeUrl)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active) return;
          setLastLookedUpId(parsedYoutubeId);
          if (data?.title && !title.trim()) {
            setTitle(String(data.title));
          }
        })
        .catch(() => {
          if (active) setLastLookedUpId(parsedYoutubeId);
        })
        .finally(() => {
          if (active) setFetchingOembed(false);
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, parsedYoutubeId, lastLookedUpId, youtubeUrl, title]);

  if (!isOpen) return null;

  const pullSingersFromTask = (task: CalendarTask) => {
    setServiceTitle(task.title);

    // Prefer singers from matching category slot if present, otherwise pull all singers on that task
    const matchingSlot = task.slots.find(
      (s) =>
        s.category.toLowerCase() === category.toLowerCase() &&
        s.ministers.length > 0
    );
    const sourceMinisters = matchingSlot
      ? matchingSlot.ministers
      : task.slots.flatMap((s) => s.ministers);

    const merged = [...singers];
    for (const m of sourceMinisters) {
      const exists = merged.some((existing) =>
        m.memberId && existing.memberId
          ? m.memberId === existing.memberId
          : existing.name.toLowerCase() === m.name.toLowerCase()
      );
      if (!exists) {
        merged.push({ memberId: m.memberId, name: m.name });
      }
    }
    setSingers(merged);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!parsedYoutubeId) {
      setError("Please paste a valid YouTube video link.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: existingVideo?.id,
          youtubeUrl,
          title,
          date,
          serviceTitle,
          category,
          singers,
          notes,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save worship video.");
        setIsSaving(false);
        return;
      }

      onSaved(json.video as WorshipVideo);
    } catch {
      setError("Network error while saving video.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full sm:max-w-lg bg-[#0B0E24] border-t sm:border border-[#252D66] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1D2352] bg-[#0E1338]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {existingVideo ? "Edit Worship Video" : "Post YouTube Video"}
              </h2>
              <p className="text-[11px] text-slate-400">
                Paste a YouTube link and tag who sang on that day
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* YouTube Link */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              YouTube Video Link <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
            />
          </div>

          {/* Thumbnail Preview */}
          {parsedYoutubeId && (
            <div className="rounded-2xl overflow-hidden border border-[#252D66] bg-black relative aspect-video">
              <img
                src={getYouTubeThumbnailUrl(parsedYoutubeId)}
                alt="YouTube thumbnail preview"
                className="w-full h-full object-cover"
              />
              {fetchingOembed && (
                <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-black/80 text-white text-[10px] font-semibold flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Fetching YouTube title...</span>
                </div>
              )}
            </div>
          )}

          {/* Video Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Video Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Auto-filled from YouTube or type custom title..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
            />
          </div>

          {/* Date & Service Label */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#5069F7]" />
                <span>Service / Recording Date</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Service / Event Name
              </label>
              <input
                type="text"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                placeholder="e.g. First Service (English)"
                className="w-full px-3 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
              />
            </div>
          </div>

          {/* Smart Auto-Tag from Calendar Tasks on that Date */}
          {dayTasks.length > 0 && (
            <div className="p-3 rounded-2xl bg-[#0E1338] border border-[#252D66] space-y-2">
              <p className="text-[11px] font-semibold text-[#96A5FF] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Calendar schedule found for this date — tap to pull singers:</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {dayTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => pullSingersFromTask(task)}
                    className="px-3 py-1.5 rounded-xl bg-[#161E48] hover:bg-[#1E2963] text-white border border-[#3D4A9E] text-xs font-semibold transition-all"
                  >
                    + {task.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-purple-400" />
              <span>Category</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VIDEO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    category === cat
                      ? "bg-[#0C1075] text-white border-[#5069F7]"
                      : "bg-[#060814] text-slate-400 border-[#1D2352] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Tag Singers */}
          <div className="p-3.5 rounded-2xl bg-[#0E1338] border border-[#1D2352] space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Tag Who Sang in This Video
            </label>
            <MinisterPicker
              ministers={singers}
              registeredMembers={registeredMembers}
              onChange={setSingers}
            />
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Songs / Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Song list, key, or rehearsal feedback..."
              className="w-full p-3 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="py-3 px-4 rounded-xl bg-[#12173B] text-slate-300 border border-[#1D2352] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="py-3 px-5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold border border-white/20 shadow-lg flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : existingVideo ? "Save Changes" : "Post Video"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
