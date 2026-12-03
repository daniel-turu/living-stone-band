"use client";

import React, { useState } from "react";
import { CalendarMinister, RegisteredMemberOption } from "@/types";
import { Plus, Search, UserCheck, UserPlus, X } from "lucide-react";

interface MinisterPickerProps {
  ministers: CalendarMinister[];
  registeredMembers: RegisteredMemberOption[];
  onChange: (ministers: CalendarMinister[]) => void;
}

export function MinisterPicker({
  ministers,
  registeredMembers,
  onChange,
}: MinisterPickerProps) {
  const [customName, setCustomName] = useState("");
  const [showMemberList, setShowMemberList] = useState(false);
  const [search, setSearch] = useState("");

  const addMinister = (minister: CalendarMinister) => {
    const normalized = minister.name.trim();
    if (!normalized) return;

    const alreadyAdded = ministers.some((m) =>
      minister.memberId && m.memberId
        ? m.memberId === minister.memberId
        : m.name.toLowerCase() === normalized.toLowerCase()
    );
    if (alreadyAdded) return;

    onChange([...ministers, { memberId: minister.memberId, name: normalized }]);
  };

  const handleAddCustom = () => {
    if (!customName.trim()) return;
    addMinister({ name: customName.trim() });
    setCustomName("");
  };

  const removeMinister = (index: number) => {
    onChange(ministers.filter((_, idx) => idx !== index));
  };

  const filteredMembers = registeredMembers.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.musicalRoles.some((r) => r.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-2">
      {/* Assigned Ministers Chips */}
      {ministers.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ministers.map((m, idx) => (
            <span
              key={`${m.memberId || m.name}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#161E48] border border-[#3D4A9E] text-white text-xs font-medium"
            >
              {m.memberId && (
                <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              )}
              <span>{m.name}</span>
              <button
                type="button"
                onClick={() => removeMinister(idx)}
                className="text-slate-400 hover:text-rose-400 transition-colors"
                aria-label={`Remove ${m.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Quick Action Row: Pick Registered OR Type Any Name */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex gap-1.5">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="Type minister name..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustom}
            disabled={!customName.trim()}
            className="px-3 py-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66] text-xs font-semibold flex items-center gap-1 shrink-0 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowMemberList((prev) => !prev)}
          className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 shrink-0 transition-all ${
            showMemberList
              ? "bg-[#0C1075] text-white border-[#5069F7]"
              : "bg-[#12173B] text-slate-200 border-[#252D66] hover:border-[#3D4A9E]"
          }`}
        >
          <UserPlus className="w-3.5 h-3.5 text-[#5069F7]" />
          <span>{showMemberList ? "Hide Members" : "Select Registered"}</span>
        </button>
      </div>

      {/* Expandable Registered Members Picker */}
      {showMemberList && (
        <div className="p-2.5 rounded-2xl bg-[#060814] border border-[#252D66] space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search registered members..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0B0E24] border border-[#1D2352] text-white text-xs placeholder:text-slate-600 outline-none focus:border-[#5069F7]"
            />
          </div>

          <div className="max-h-40 overflow-y-auto space-y-1">
            {filteredMembers.length === 0 ? (
              <p className="text-[11px] text-slate-500 text-center py-2">
                No matching registered members. You can type their name above.
              </p>
            ) : (
              filteredMembers.map((member) => {
                const isSelected = ministers.some(
                  (m) =>
                    m.memberId === member.id ||
                    m.name.toLowerCase() === member.fullName.toLowerCase()
                );

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      if (!isSelected) {
                        addMinister({ memberId: member.id, name: member.fullName });
                      }
                    }}
                    disabled={isSelected}
                    className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 text-xs transition-all ${
                      isSelected
                        ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 cursor-default"
                        : "hover:bg-[#12173B] text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.fullName}
                          className="w-6 h-6 rounded-full object-cover shrink-0 border border-white/20"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0C1075] to-[#780B2B] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                          {member.fullName.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{member.fullName}</p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {member.musicalRoles.join(", ")}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold shrink-0">
                      {isSelected ? "Added" : "+ Pick"}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
