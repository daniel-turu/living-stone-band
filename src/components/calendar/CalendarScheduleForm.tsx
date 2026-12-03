"use client";

import React, { useState } from "react";
import {
  CalendarSlot,
  CalendarTask,
  RegisteredMemberOption,
  SundayServiceType,
} from "@/types";
import { MinisterPicker } from "@/components/calendar/MinisterPicker";
import {
  Calendar,
  Clock,
  Plus,
  Save,
  Trash2,
  X,
  AlertCircle,
  Music2,
} from "lucide-react";

interface CalendarScheduleFormProps {
  selectedDate: string;
  existingTask?: CalendarTask | null;
  registeredMembers: RegisteredMemberOption[];
  onSaved: (task: CalendarTask) => void;
  onCancel: () => void;
}

const DEFAULT_SLOT_CATEGORIES = [
  "Call to Worship",
  "Praise & Worship",
  "Ministration",
];

const EXTRA_SLOT_PRESETS = [
  "Choir Ministration",
  "Special Song",
  "Offering",
  "Closing",
];

const SUNDAY_OPTIONS: {
  id: SundayServiceType;
  label: string;
  title: string;
  defaultTime: string;
}[] = [
  {
    id: "english",
    label: "1st Service (English)",
    title: "First Service (English)",
    defaultTime: "08:00",
  },
  {
    id: "hausa",
    label: "2nd Service (Hausa)",
    title: "Second Service (Hausa)",
    defaultTime: "10:00",
  },
  {
    id: "combined",
    label: "Combined Service",
    title: "Combined Service",
    defaultTime: "09:00",
  },
];

function createDefaultSlots(): CalendarSlot[] {
  return DEFAULT_SLOT_CATEGORIES.map((category, idx) => ({
    id: `slot-${idx}-${Date.now()}`,
    category,
    ministers: [],
    notes: "",
  }));
}

function isSundayDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return false;
  return new Date(y, m - 1, d).getDay() === 0;
}

export function CalendarScheduleForm({
  selectedDate,
  existingTask,
  registeredMembers,
  onSaved,
  onCancel,
}: CalendarScheduleFormProps) {
  const defaultIsSunday = isSundayDate(existingTask?.date || selectedDate);

  const [date, setDate] = useState(existingTask?.date || selectedDate);
  const [serviceType, setServiceType] = useState<SundayServiceType>(
    existingTask?.serviceType || (defaultIsSunday ? "english" : "event")
  );
  const [time, setTime] = useState(
    existingTask?.time || (defaultIsSunday ? "08:00" : "17:00")
  );
  const [title, setTitle] = useState(
    existingTask?.title || (defaultIsSunday ? "First Service (English)" : "")
  );
  const [slots, setSlots] = useState<CalendarSlot[]>(() =>
    existingTask?.slots?.length ? existingTask.slots : createDefaultSlots()
  );

  const [newSlotName, setNewSlotName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSunday = isSundayDate(date);

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    const nextIsSunday = isSundayDate(nextDate);
    if (!nextIsSunday) {
      setServiceType("event");
      if (SUNDAY_OPTIONS.some((opt) => opt.title === title)) {
        setTitle("");
      }
    } else if (serviceType === "event") {
      setServiceType("english");
      setTitle("First Service (English)");
      setTime("08:00");
    }
  };

  const handleSelectSundayService = (option: (typeof SUNDAY_OPTIONS)[number]) => {
    setServiceType(option.id);
    setTitle(option.title);
    if (!existingTask) {
      setTime(option.defaultTime);
    }
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    const matchingPreset = SUNDAY_OPTIONS.find(
      (opt) => opt.title.toLowerCase() === nextTitle.trim().toLowerCase()
    );
    setServiceType(matchingPreset ? matchingPreset.id : "event");
  };

  const updateSlot = (slotIdx: number, patch: Partial<CalendarSlot>) => {
    setSlots((prev) =>
      prev.map((slot, idx) => (idx === slotIdx ? { ...slot, ...patch } : slot))
    );
  };

  const addSlot = (presetCategory?: string) => {
    const category = (presetCategory ?? newSlotName).trim();
    if (!category) return;

    setSlots((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        ministers: [],
        notes: "",
      },
    ]);

    if (!presetCategory) {
      setNewSlotName("");
    }
  };

  const removeSlot = (slotIdx: number) => {
    setSlots((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== slotIdx)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a title or select a service option.");
      return;
    }

    const hasMinister = slots.some((slot) => slot.ministers.length > 0);
    if (!hasMinister) {
      setError("Please assign at least one minister or singer before saving.");
      return;
    }

    const effectiveTitle =
      title.trim() ||
      SUNDAY_OPTIONS.find((o) => o.id === serviceType)?.title ||
      "Church Service";

    setIsSaving(true);
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: existingTask?.id,
          date,
          time: time || undefined,
          title: effectiveTitle,
          serviceType: isSunday ? serviceType : "event",
          slots,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save task.");
        setIsSaving(false);
        return;
      }

      onSaved(json.task as CalendarTask);
    } catch {
      setError("Network error while saving task.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#1D2352]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#5069F7]/10 border border-[#5069F7]/30 text-[#5069F7]">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              {existingTask ? "Edit Task" : "Add Calendar Task"}
            </h3>
            <p className="text-[11px] text-slate-400">
              Assign singers for this service or program
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Date & Time */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Date <span className="text-rose-400">*</span>
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#5069F7]" />
            <span>Time</span>
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs outline-none"
          />
        </div>
      </div>

      {/* Quick Sunday Service Presets (optional shortcut on Sundays) */}
      {isSunday && (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-300">
            Select Sunday Service{" "}
            <span className="text-[11px] text-slate-400 font-normal">
              (or enter your own title below)
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SUNDAY_OPTIONS.map((opt) => {
              const selected = serviceType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSundayService(opt)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    selected
                      ? "bg-[#0C1075] text-white border-[#5069F7] shadow-md"
                      : "bg-[#060814] text-slate-300 border-[#1D2352] hover:border-[#3D4A9E]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Always-available Event / Invitation Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
          Event / Invitation Title <span className="text-rose-400">*</span>
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder={
            isSunday
              ? "e.g. First Service (English), Thanksgiving, Special Invitation..."
              : "e.g. Invitation, Midweek Service, Wedding Ministration"
          }
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
        />
      </div>

      {/* Singing Slots */}
      <div className="space-y-3">
        {slots.map((slot, slotIdx) => (
          <div
            key={slot.id}
            className="p-3.5 rounded-2xl bg-[#0E1338] border border-[#1D2352] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Music2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <input
                  type="text"
                  value={slot.category}
                  onChange={(e) =>
                    updateSlot(slotIdx, { category: e.target.value })
                  }
                  className="flex-1 min-w-0 bg-transparent text-xs font-bold text-white border-b border-transparent focus:border-[#5069F7] outline-none py-0.5"
                />
              </div>
              {slots.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSlot(slotIdx)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Remove slot"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <MinisterPicker
              ministers={slot.ministers}
              registeredMembers={registeredMembers}
              onChange={(ministers) => updateSlot(slotIdx, { ministers })}
            />

            <input
              type="text"
              value={slot.notes || ""}
              onChange={(e) => updateSlot(slotIdx, { notes: e.target.value })}
              placeholder="Optional song title or note..."
              className="w-full px-3 py-1.5 rounded-xl bg-[#060814]/70 border border-[#1D2352] focus:border-[#5069F7] text-slate-200 text-[11px] placeholder:text-slate-600 outline-none"
            />
          </div>
        ))}
      </div>

      {/* Add Extra Slot */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap gap-1.5">
          {EXTRA_SLOT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => addSlot(preset)}
              className="px-2.5 py-1 rounded-lg bg-[#12173B] hover:bg-[#1A2254] text-slate-300 border border-[#252D66] text-[11px] font-medium flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>{preset}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSlotName}
            onChange={(e) => setNewSlotName(e.target.value)}
            placeholder="Or add custom singing slot..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#060814] border border-[#1D2352] text-white text-xs placeholder:text-slate-600 outline-none focus:border-[#5069F7]"
          />
          <button
            type="button"
            onClick={() => addSlot()}
            disabled={!newSlotName.trim()}
            className="px-3 py-2 rounded-xl bg-[#12173B] text-slate-200 border border-[#252D66] text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="py-3 px-4 rounded-xl bg-[#12173B] hover:bg-[#161E48] text-slate-300 text-xs font-semibold border border-[#1D2352]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="py-3 px-5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold border border-white/20 shadow-lg flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Saving..." : "Save Task"}</span>
        </button>
      </div>
    </form>
  );
}
