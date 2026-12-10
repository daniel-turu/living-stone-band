"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { PendingApprovalsDrawer } from "@/components/admin/PendingApprovalsDrawer";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import { MUSICAL_ROLES } from "@/lib/constants";
import { MusicalRole, WorshipVideo } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  Users,
  Clock,
  CheckCircle2,
  Camera,
  AlertCircle,
  User as UserIcon,
  Mail,
  MessageCircle,
  Music,
  Shield,
  Pencil,
  Save,
  X,
  Calendar,
  PlayCircle,
  ArrowRight,
} from "lucide-react";

export default function ProfilePage() {
  const { currentUser, pendingUsers, uploadAvatar, updateProfile } = useAuthStore();
  const [showApprovals, setShowApprovals] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftWhatsApp, setDraftWhatsApp] = useState("");
  const [draftRoles, setDraftRoles] = useState<MusicalRole[]>([]);
  const [myVideos, setMyVideos] = useState<WorshipVideo[]>([]);
  const [loadedVideosUserId, setLoadedVideosUserId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isAdminOrLeader =
    currentUser?.systemRole === "admin" ||
    currentUser?.systemRole === "leader" ||
    Boolean(currentUser?.isBandLeader);
  const loadingMyVideos = Boolean(currentUser) && loadedVideosUserId !== currentUser?.id;

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    fetch(`/api/videos?singerId=${encodeURIComponent(currentUser.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.videos) {
          setMyVideos(data.videos as WorshipVideo[]);
        }
        setLoadedVideosUserId(currentUser.id);
      })
      .catch(() => {
        if (active) setLoadedVideosUserId(currentUser.id);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  const showTempFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setFeedback(null);
    const res = await uploadAvatar(file);
    setUploadingAvatar(false);

    if (res.success) {
      showTempFeedback("success", "Profile photo updated!");
    } else {
      showTempFeedback("error", res.error || "Failed to upload photo.");
    }
    e.target.value = "";
  };

  const startEditingProfile = () => {
    if (!currentUser) return;
    setDraftName(currentUser.fullName);
    setDraftWhatsApp(currentUser.whatsAppNumber || currentUser.phoneNumber || "");
    setDraftRoles(currentUser.musicalRoles || []);
    setFeedback(null);
    setIsEditingProfile(true);
  };

  const toggleDraftRole = (role: MusicalRole) => {
    if (draftRoles.includes(role)) {
      if (draftRoles.length > 1) {
        setDraftRoles(draftRoles.filter((r) => r !== role));
      }
    } else {
      setDraftRoles([...draftRoles, role]);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setFeedback(null);

    const res = await updateProfile({
      fullName: draftName,
      whatsAppNumber: draftWhatsApp,
      musicalRoles: draftRoles,
    });

    setIsSavingProfile(false);
    if (res.success) {
      setIsEditingProfile(false);
      showTempFeedback("success", "Your profile has been updated.");
    } else {
      showTempFeedback("error", res.error || "Could not save profile changes.");
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#060814] flex flex-col pb-24">
        <TopBar />

        <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
          {/* Active User Welcome Banner */}
          {currentUser && (
            <div className="relative rounded-3xl p-6 sm:p-8 ls-gradient-brand shadow-2xl border border-white/20 overflow-hidden">
              <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-white/10 to-transparent pointer-events-none" />

              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                      className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/30 bg-black/30 flex items-center justify-center group shadow-xl"
                      title="Update profile photo"
                    >
                      {currentUser.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-black text-white">
                          {currentUser.fullName.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera className="w-5 h-5 text-white" />
                      </span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => void handleAvatarSelected(e)}
                      className="hidden"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>
                        {currentUser.isBandLeader || currentUser.systemRole === "leader"
                          ? (currentUser.leaderTitle || "Band Leader").toUpperCase()
                          : "BAND MEMBER"}
                        {currentUser.systemRole === "admin" ? " • ADMIN" : ""}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {currentUser.fullName}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-200">
                      Living Stone Worship Team • {currentUser.musicalRoles.join(" • ")}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 p-1.5 rounded-2xl bg-[#0D0E73] border border-white/20 shadow-lg">
                  <LivingStoneLogo variant="icon" size="sm" />
                </div>
              </div>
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

          {/* Admin / Leader Notification Card for Pending Approvals */}
          {isAdminOrLeader && (
            <div
              className={`p-5 rounded-3xl border transition-all ${
                pendingUsers.length > 0
                  ? "bg-gradient-to-r from-[#12173B] to-[#360513] border-[#780B2B]/60 shadow-xl"
                  : "glass-panel border-[#1D2352]"
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`p-3 rounded-2xl border ${
                      pendingUsers.length > 0
                        ? "bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse"
                        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    }`}
                  >
                    {pendingUsers.length > 0 ? (
                      <Clock className="w-6 h-6" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6" />
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>Band Member Activation System</span>
                      {pendingUsers.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold shadow-sm">
                          {pendingUsers.length} Pending
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {pendingUsers.length > 0
                        ? `There are ${pendingUsers.length} applicant(s) waiting for role assignment and account activation.`
                        : "All member registrations have been reviewed. No pending approvals."}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowApprovals(true)}
                  className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-95 text-white text-xs font-bold shadow-lg shadow-[#0C1075]/40 border border-white/20 transition-all flex items-center justify-center gap-2 shrink-0"
                >
                  <Users className="w-4 h-4" />
                  <span>Manage Approvals & Roles ({pendingUsers.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* My Profile Section */}
          {currentUser && (
            <section className="glass-panel rounded-3xl p-5 sm:p-6 border border-[#1D2352] shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1D2352]">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#5069F7]/10 border border-[#5069F7]/30 text-[#5069F7]">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">My Profile</h2>
                    <p className="text-xs text-slate-400">
                      View and update your worship team details and instruments
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2 px-3 rounded-xl bg-[#12173B] hover:bg-[#161E48] text-slate-200 hover:text-white border border-[#1D2352] text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#5069F7]" />
                    <span>{uploadingAvatar ? "Uploading..." : "Change Photo"}</span>
                  </button>

                  {!isEditingProfile && (
                    <button
                      type="button"
                      onClick={startEditingProfile}
                      className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  )}
                </div>
              </div>

              {isEditingProfile ? (
                <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Full Name <span className="text-rose-400">*</span>
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Email Address <span className="text-slate-500 font-normal">(Fixed)</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          disabled
                          value={currentUser.email}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814]/50 border border-[#1D2352]/60 text-slate-400 text-xs cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                        <span>
                          Phone / WhatsApp Number <span className="text-rose-400">*</span>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-normal">
                          WhatsApp recommended
                        </span>
                      </label>
                      <div className="relative">
                        <MessageCircle className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          placeholder="+234 800 000 0000"
                          value={draftWhatsApp}
                          onChange={(e) => setDraftWhatsApp(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-white text-xs placeholder:text-slate-600 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Musical Roles Editor */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-purple-400" />
                      <span>Musical Roles & Instruments</span>
                    </label>
                    <div className="flex flex-wrap gap-2 p-3 bg-[#060814] rounded-2xl border border-[#1D2352]">
                      {MUSICAL_ROLES.map((role) => {
                        const isSelected = draftRoles.includes(role);
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => toggleDraftRole(role)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border active:scale-95 ${
                              isSelected
                                ? "bg-gradient-to-r from-[#0C1075] to-[#780B2B] text-white border-white/30 shadow-md"
                                : "bg-[#0E1338] text-slate-400 border-[#1D2352] hover:text-slate-200 hover:border-[#2D377D]"
                            }`}
                          >
                            {isSelected ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <span className="text-slate-500">+</span>
                            )}
                            <span>{role}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={isSavingProfile}
                      onClick={() => setIsEditingProfile(false)}
                      className="py-2.5 px-4 rounded-xl bg-[#12173B] hover:bg-[#161E48] text-slate-300 text-xs font-semibold border border-[#1D2352] flex items-center gap-1.5 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingProfile ? "Saving..." : "Save Changes"}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                        Full Name
                      </span>
                      <p className="font-semibold text-white">{currentUser.fullName}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        Email Address
                      </span>
                      <p className="font-semibold text-white truncate">{currentUser.email}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-1 sm:col-span-2">
                      <span className="text-[11px] text-slate-400 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                          Phone / WhatsApp Number
                        </span>
                        <span className="text-[10px] text-emerald-400/90">
                          WhatsApp recommended
                        </span>
                      </span>
                      <p className="font-semibold text-emerald-400">
                        {currentUser.whatsAppNumber || currentUser.phoneNumber || "Not set"}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#5069F7]" />
                        System Role
                      </span>
                      <p className="font-semibold text-white capitalize">
                        {currentUser.isBandLeader || currentUser.systemRole === "leader"
                          ? currentUser.leaderTitle || "Band Leader"
                          : "Band Member"}
                        {currentUser.systemRole === "admin" ? " • System Admin" : ""}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        Member Since
                      </span>
                      <p className="font-semibold text-slate-200">
                        {formatDate(currentUser.registeredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#060814] border border-[#1D2352] space-y-2">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-purple-400" />
                      Musical Roles & Instruments
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {currentUser.musicalRoles.map((role) => (
                        <span
                          key={role}
                          className="px-3 py-1 rounded-xl bg-[#161E48] text-purple-200 text-xs font-medium border border-purple-500/20"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* My Ministration Videos */}
          {currentUser && (
            <section className="p-5 sm:p-6 rounded-3xl bg-[#0B0F29]/90 border border-[#1D2352] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center">
                    <PlayCircle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      My Ministration Videos
                    </h2>
                    <p className="text-xs text-slate-400">
                      Worship videos where you were tagged
                    </p>
                  </div>
                </div>

                <Link
                  href="/videos"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0E1338] hover:bg-[#161E48] border border-[#252D66] text-xs font-semibold text-slate-200 transition-all"
                >
                  <span>All Videos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loadingMyVideos ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  Loading your videos...
                </div>
              ) : myVideos.length === 0 ? (
                <div className="p-5 rounded-2xl bg-[#060814]/80 border border-[#1D2352] text-center space-y-1">
                  <p className="text-sm font-semibold text-slate-200">
                    No tagged videos yet
                  </p>
                  <p className="text-xs text-slate-400">
                    When an admin tags your name on an uploaded worship video, it will show up here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myVideos.map((video) => (
                    <Link
                      key={video.id}
                      href="/videos"
                      className="group rounded-2xl bg-[#060814]/90 border border-[#1D2352] hover:border-rose-400/50 overflow-hidden transition-all flex flex-col"
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/80 text-white text-[10px] font-bold">
                            {video.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-black/70 text-slate-200 text-[10px] font-medium">
                            {video.date}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-white line-clamp-2 group-hover:text-rose-200 transition-colors">
                            {video.title}
                          </h3>
                          {video.serviceTitle && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {video.serviceTitle}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {video.singers.map((singer, idx) => (
                            <span
                              key={`${singer.name}-${idx}`}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-medium border ${
                                singer.memberId === currentUser.id
                                  ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                                  : "bg-[#12173B] text-slate-300 border-[#252D66]"
                              }`}
                            >
                              {singer.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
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
