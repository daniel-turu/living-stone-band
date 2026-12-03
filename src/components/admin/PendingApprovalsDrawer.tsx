"use client";

import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { OFFICIAL_ADMIN_EMAIL } from "@/lib/constants";
import { User } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  UserCheck,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Music,
  Shield,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  Mail,
  Calendar,
  Power,
  Trash2,
} from "lucide-react";

interface PendingApprovalsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PendingApprovalsDrawer({ isOpen, onClose }: PendingApprovalsDrawerProps) {
  const {
    currentUser,
    pendingUsers,
    teamUsers,
    fetchAllUsers,
    approveUser,
    rejectUser,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
  } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"pending" | "team">("pending");
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [isBandLeaderDraft, setIsBandLeaderDraft] = useState(false);
  const [hasAdminAccessDraft, setHasAdminAccessDraft] = useState(false);
  const [leaderTitleDraft, setLeaderTitleDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      void fetchAllUsers();
    }
  }, [isOpen, fetchAllUsers]);

  if (!isOpen) return null;

  const isAdmin = currentUser?.systemRole === "admin";
  const isOfficialAdmin =
    currentUser?.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase();
  const approvedOrOtherMembers = teamUsers.filter(
    (u) => u.accountStatus !== "pending_approval"
  );

  const listToDisplay: User[] =
    activeTab === "pending" ? pendingUsers : approvedOrOtherMembers;

  const selectedMember = viewingUserId
    ? teamUsers.find((u) => u.id === viewingUserId) || null
    : null;

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleClose = () => {
    setViewingUserId(null);
    onClose();
  };

  const openMemberProfile = (member: User) => {
    setViewingUserId(member.id);
    setIsBandLeaderDraft(Boolean(member.isBandLeader || member.systemRole === "leader"));
    setHasAdminAccessDraft(member.systemRole === "admin");
    setLeaderTitleDraft(member.leaderTitle || "");
    setConfirmDeleteId(null);
    setToast(null);
  };

  const handleApprove = async (member: User) => {
    setIsSubmitting(true);
    setToast(null);
    const res = await approveUser(member.id, {
      isBandLeader: isBandLeaderDraft,
      hasAdminAccess: hasAdminAccessDraft,
      assignedMusicalRoles: member.musicalRoles,
      leaderTitle: isBandLeaderDraft ? leaderTitleDraft : undefined,
    });
    setIsSubmitting(false);

    if (res.success) {
      setViewingUserId(null);
      showToast("success", `${member.fullName} has been approved and activated!`);
    } else {
      showToast("error", res.error || "Could not approve applicant.");
    }
  };

  const handleReject = async (member: User) => {
    setIsSubmitting(true);
    setToast(null);
    const res = await rejectUser(member.id);
    setIsSubmitting(false);

    if (res.success) {
      setViewingUserId(null);
      showToast("success", `Declined registration for ${member.fullName}.`);
    } else {
      showToast("error", res.error || "Could not decline applicant.");
    }
  };

  const handleRoleChange = async (
    member: User,
    next: { isBandLeader: boolean; hasAdminAccess: boolean; leaderTitle?: string }
  ) => {
    setIsSubmitting(true);
    const res = await updateUserRole(member.id, {
      isBandLeader: next.isBandLeader,
      hasAdminAccess: next.hasAdminAccess,
      leaderTitle: next.isBandLeader ? next.leaderTitle : undefined,
    });
    setIsSubmitting(false);

    if (res.success) {
      setIsBandLeaderDraft(next.isBandLeader);
      setHasAdminAccessDraft(next.hasAdminAccess);
      if (!next.isBandLeader) {
        setLeaderTitleDraft("");
      }
      const bandLabel = next.isBandLeader
        ? next.leaderTitle?.trim() || "Band Leader"
        : "Band Member";
      const summary = next.hasAdminAccess ? `${bandLabel} + System Admin` : bandLabel;
      showToast("success", `Updated ${member.fullName} to ${summary}.`);
    } else {
      showToast("error", res.error || "Could not update member role.");
    }
  };

  const handleToggleStatus = async (member: User) => {
    setIsSubmitting(true);
    const res = await toggleUserStatus(member.id);
    setIsSubmitting(false);

    if (res.success) {
      showToast("success", `Updated account status for ${member.fullName}.`);
    } else {
      showToast("error", res.error || "Could not update account status.");
    }
  };

  const handleDeleteUser = async (member: User) => {
    setIsSubmitting(true);
    const res = await deleteUser(member.id);
    setIsSubmitting(false);

    if (res.success) {
      setConfirmDeleteId(null);
      setViewingUserId(null);
      showToast("success", `Deleted account for ${member.fullName}.`);
    } else {
      showToast("error", res.error || "Could not delete account.");
    }
  };

  const renderAvatar = (user: User, size: "sm" | "lg") => {
    const dim = size === "lg" ? "w-16 h-16 text-lg" : "w-11 h-11 text-xs";
    if (user.avatarUrl) {
      return (
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          className={`${dim} rounded-full object-cover shrink-0 border border-white/20`}
        />
      );
    }
    return (
      <div
        className={`${dim} rounded-full bg-gradient-to-br from-[#0C1075] to-[#780B2B] flex items-center justify-center font-bold text-white shrink-0 border border-white/20`}
      >
        {user.fullName.substring(0, 2).toUpperCase()}
      </div>
    );
  };

  const selectedIsOfficialAdmin =
    selectedMember?.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase();
  const selectedIsSelf = selectedMember?.id === currentUser?.id;
  const selectedIsPending = selectedMember?.accountStatus === "pending_approval";
  const canModifySelectedStatus =
    Boolean(selectedMember) &&
    !selectedIsOfficialAdmin &&
    !selectedIsSelf &&
    (isAdmin || selectedMember?.systemRole === "member");
  const canDeleteSelected =
    isOfficialAdmin &&
    Boolean(selectedMember) &&
    !selectedIsOfficialAdmin &&
    !selectedIsSelf;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full sm:max-w-lg bg-[#0B0E24] border-t sm:border border-[#252D66] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Top App Bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#1D2352] bg-[#0E1338]">
          {selectedMember ? (
            <button
              type="button"
              onClick={() => setViewingUserId(null)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-200 hover:text-white py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to List</span>
            </button>
          ) : (
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Registered Members</span>
                {pendingUsers.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold border border-rose-500/30">
                    {pendingUsers.length} Pending
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-slate-400">
                Tap a member to view profile and manage access
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1 Tabs (hidden when viewing a member profile) */}
        {!selectedMember && (
          <div className="px-4 sm:px-5 py-2.5 bg-[#090C1E] border-b border-[#1D2352] grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("pending")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                activeTab === "pending"
                  ? "bg-[#161E48] text-white border-[#5069F7]"
                  : "bg-[#0E1338]/50 text-slate-400 border-transparent hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Pending</span>
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                {pendingUsers.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("team")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                activeTab === "team"
                  ? "bg-[#161E48] text-white border-[#5069F7]"
                  : "bg-[#0E1338]/50 text-slate-400 border-transparent hover:text-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Team</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 text-[10px] font-bold">
                {approvedOrOtherMembers.length}
              </span>
            </button>
          </div>
        )}

        {/* Toast Feedback */}
        {toast && (
          <div
            className={`mx-4 sm:mx-5 mt-3 p-3 rounded-xl text-xs flex items-center gap-2 border ${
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {selectedMember ? (
            /* Step 2: Member Profile View */
            <div className="space-y-4">
              {/* Profile Header Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#0E1338] border border-[#1D2352]">
                {renderAvatar(selectedMember, "lg")}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-white truncate">
                      {selectedMember.fullName}
                    </h3>
                    {selectedIsOfficialAdmin && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        Official Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {selectedMember.email}
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        selectedMember.accountStatus === "active" &&
                        selectedMember.isActive
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : selectedMember.accountStatus === "pending_approval"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                      }`}
                    >
                      {selectedMember.accountStatus === "pending_approval"
                        ? "Pending Approval"
                        : selectedMember.isActive
                          ? "Active Member"
                          : selectedMember.accountStatus}
                    </span>
                    <span className="text-[11px] text-slate-400 capitalize">
                      •{" "}
                      {selectedMember.isBandLeader || selectedMember.systemRole === "leader"
                        ? selectedMember.leaderTitle || "Band Leader"
                        : "Band Member"}
                      {selectedMember.systemRole === "admin" ? " • Admin" : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Contact & Registration Info */}
              <div className="rounded-2xl bg-[#0E1338] border border-[#1D2352] divide-y divide-[#1D2352] text-xs">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-400 flex items-center gap-2 shrink-0">
                    <Mail className="w-4 h-4 text-slate-500" />
                    Email
                  </span>
                  <span className="text-white font-medium truncate">
                    {selectedMember.email}
                  </span>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-400 flex items-center gap-2 shrink-0">
                    <MessageCircle className="w-4 h-4 text-emerald-500" />
                    WhatsApp
                  </span>
                  <a
                    href={`https://wa.me/${(selectedMember.whatsAppNumber || selectedMember.phoneNumber || "").replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 font-semibold hover:underline truncate"
                  >
                    {selectedMember.whatsAppNumber ||
                      selectedMember.phoneNumber ||
                      "Not provided"}
                  </a>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-400 flex items-center gap-2 shrink-0">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    Registered
                  </span>
                  <span className="text-slate-200 font-medium">
                    {formatDate(selectedMember.registeredAt)}
                  </span>
                </div>
              </div>

              {/* Musical Roles / Instruments */}
              <div className="p-4 rounded-2xl bg-[#0E1338] border border-[#1D2352] space-y-2.5">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                  <Music className="w-4 h-4 text-purple-400" />
                  Musical Roles & Instruments
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMember.musicalRoles?.length ? (
                    selectedMember.musicalRoles.map((role) => (
                      <span
                        key={role}
                        className="px-3 py-1 rounded-xl bg-[#161E48] text-purple-200 text-xs font-medium border border-purple-500/20"
                      >
                        {role}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None selected</span>
                  )}
                </div>
              </div>

              {/* System Role Selector: Band Member & Band Leader (+ custom leader role) + independent Admin Access */}
              {(selectedIsPending || isAdmin) && (
                <div className="p-4 rounded-2xl bg-[#0E1338] border border-[#1D2352] space-y-3">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#5069F7]" />
                    {selectedIsPending ? "Assign Role" : "Band Role"}
                  </span>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setIsBandLeaderDraft(false);
                        if (
                          !selectedIsPending &&
                          (selectedMember.isBandLeader || selectedMember.systemRole === "leader")
                        ) {
                          void handleRoleChange(selectedMember, {
                            isBandLeader: false,
                            hasAdminAccess: hasAdminAccessDraft,
                          });
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl text-center text-xs font-semibold transition-all border ${
                        !isBandLeaderDraft
                          ? "bg-[#0C1075] text-white border-[#5069F7] shadow-md"
                          : "bg-[#0B0E24] text-slate-400 border-[#1D2352] hover:text-white"
                      }`}
                    >
                      Band Member
                    </button>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setIsBandLeaderDraft(true)}
                      className={`py-2.5 px-3 rounded-xl text-center text-xs font-semibold transition-all border ${
                        isBandLeaderDraft
                          ? "bg-[#0C1075] text-white border-[#5069F7] shadow-md"
                          : "bg-[#0B0E24] text-slate-400 border-[#1D2352] hover:text-white"
                      }`}
                    >
                      Band Leader
                    </button>
                  </div>

                  {isBandLeaderDraft && (
                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Type Leader Role
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={leaderTitleDraft}
                          onChange={(e) => setLeaderTitleDraft(e.target.value)}
                          placeholder="e.g. Worship Director, Choir Leader, Band Leader"
                          maxLength={60}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs placeholder:text-slate-600 outline-none transition-all"
                        />
                        {!selectedIsPending && (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() =>
                              void handleRoleChange(selectedMember, {
                                isBandLeader: true,
                                hasAdminAccess: hasAdminAccessDraft,
                                leaderTitle: leaderTitleDraft,
                              })
                            }
                            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shrink-0 disabled:opacity-50"
                          >
                            Save
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {isAdmin && !selectedIsOfficialAdmin && !selectedIsSelf && (
                    <div className="pt-2 border-t border-[#1D2352] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                          <span>System Admin Access</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Allow this member to accept registrations and manage admins
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          const nextAdmin = !hasAdminAccessDraft;
                          setHasAdminAccessDraft(nextAdmin);
                          if (!selectedIsPending) {
                            void handleRoleChange(selectedMember, {
                              isBandLeader: isBandLeaderDraft,
                              hasAdminAccess: nextAdmin,
                              leaderTitle: leaderTitleDraft,
                            });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 transition-all ${
                          hasAdminAccessDraft
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                            : "bg-[#0B0E24] text-slate-300 border-[#1D2352] hover:border-amber-500/40"
                        }`}
                      >
                        {hasAdminAccessDraft ? "Admin Enabled" : "Make Admin"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Step 1: Clean Mobile List of Registered Members */
            <div className="space-y-2">
              {listToDisplay.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <UserCheck className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    {activeTab === "pending" ? "No Pending Applicants" : "No Team Members Yet"}
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    {activeTab === "pending"
                      ? "All registrations have been reviewed."
                      : "Approved members will appear here."}
                  </p>
                </div>
              ) : (
                listToDisplay.map((member) => {
                  const memberIsOfficialAdmin =
                    member.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase();
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => openMemberProfile(member)}
                      className="w-full p-3.5 rounded-2xl bg-[#0E1338] hover:bg-[#141B4D] active:scale-[0.99] border border-[#1D2352] hover:border-[#3D4A9E] text-left transition-all flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {renderAvatar(member, "sm")}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-white truncate">
                              {member.fullName}
                            </p>
                            {memberIsOfficialAdmin && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30 shrink-0">
                                Official Admin
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate">
                            {member.musicalRoles?.[0] || "Worship Member"} •{" "}
                            {member.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            member.accountStatus === "pending_approval"
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : member.isActive
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          }`}
                        >
                          {member.accountStatus === "pending_approval"
                            ? "Pending"
                            : member.isActive
                              ? member.systemRole === "admin"
                                ? member.isBandLeader
                                  ? `${member.leaderTitle || "Leader"} • Admin`
                                  : "Admin"
                                : member.isBandLeader || member.systemRole === "leader"
                                  ? member.leaderTitle || "Leader"
                                  : "Member"
                              : member.accountStatus}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar (when viewing a profile that has actions) */}
        {selectedMember &&
          (selectedIsPending || canModifySelectedStatus || canDeleteSelected) && (
            <div className="p-4 sm:px-5 border-t border-[#1D2352] bg-[#0E1338] space-y-2.5">
              {selectedIsPending ? (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handleReject(selectedMember)}
                    className="flex-1 py-3 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Decline</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handleApprove(selectedMember)}
                    className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-[0.98] text-white font-bold text-xs shadow-lg border border-white/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Activate</span>
                  </button>
                </div>
              ) : (
                canModifySelectedStatus && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handleToggleStatus(selectedMember)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                      selectedMember.isActive
                        ? "bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20"
                    }`}
                  >
                    <Power className="w-4 h-4" />
                    <span>
                      {selectedMember.isActive
                        ? "Deactivate Member"
                        : "Reactivate Member"}
                    </span>
                  </button>
                )
              )}

              {canDeleteSelected &&
                (confirmDeleteId === selectedMember.id ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setConfirmDeleteId(null)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#12173B] text-slate-300 border border-[#252D66] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleDeleteUser(selectedMember)}
                      className="flex-[2] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirm Permanent Delete</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setConfirmDeleteId(selectedMember.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Member Account</span>
                  </button>
                ))}
            </div>
          )}
      </div>
    </div>
  );
}
