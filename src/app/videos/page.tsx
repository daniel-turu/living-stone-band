"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { VideoFormModal } from "@/components/videos/VideoFormModal";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import { RegisteredMemberOption, WorshipVideo } from "@/types";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Music,
  Pencil,
  Play,
  PlayCircle,
  Plus,
  Search,
  Share2,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";

const CATEGORY_FILTERS = [
  "All",
  "Praise & Worship",
  "Ministration",
  "Call to Worship",
  "Choir Ministration",
  "Special Song",
  "Rehearsal",
  "Full Service",
];

function formatVideoDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function VideosPage() {
  const { currentUser } = useAuthStore();
  const [videos, setVideos] = useState<WorshipVideo[]>([]);
  const [registeredMembers, setRegisteredMembers] = useState<
    RegisteredMemberOption[]
  >([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  const [activeVideo, setActiveVideo] = useState<WorshipVideo | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<WorshipVideo | null>(null);

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [singerFilter, setSingerFilter] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isAdmin = currentUser?.systemRole === "admin";
  const loading = Boolean(currentUser) && loadedUserId !== currentUser?.id;

  const showTempToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!currentUser) return;
    let active = true;

    fetch("/api/videos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setVideos(Array.isArray(data.videos) ? (data.videos as WorshipVideo[]) : []);
          setRegisteredMembers(
            Array.isArray(data.members)
              ? (data.members as RegisteredMemberOption[])
              : []
          );
        }
        setLoadedUserId(currentUser.id);
      })
      .catch(() => {
        if (active) setLoadedUserId(currentUser.id);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (categoryFilter !== "All" && v.category !== categoryFilter) {
        return false;
      }
      if (
        singerFilter &&
        !v.singers.some(
          (s) => s.name.toLowerCase() === singerFilter.toLowerCase()
        )
      ) {
        return false;
      }
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        (v.serviceTitle || "").toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.singers.some((s) => s.name.toLowerCase().includes(q))
      );
    });
  }, [videos, categoryFilter, singerFilter, search]);

  const handleSaved = (saved: WorshipVideo) => {
    setVideos((prev) => {
      const exists = prev.some((v) => v.id === saved.id);
      if (exists) {
        return prev.map((v) => (v.id === saved.id ? saved : v));
      }
      return [saved, ...prev];
    });
    if (activeVideo?.id === saved.id) {
      setActiveVideo(saved);
    }
    setShowModal(false);
    setEditingVideo(null);
    showTempToast("success", `Saved "${saved.title}".`);
  };

  const handleDelete = async (videoId: string) => {
    try {
      const res = await fetch(`/api/videos/${encodeURIComponent(videoId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json();
        showTempToast("error", json.error || "Could not delete video.");
        return;
      }
      setVideos((prev) => prev.filter((v) => v.id !== videoId));
      if (activeVideo?.id === videoId) {
        setActiveVideo(null);
      }
      showTempToast("success", "Video removed.");
    } catch {
      showTempToast("error", "Network error while deleting video.");
    }
  };

  const shareVideoToWhatsApp = (video: WorshipVideo) => {
    const shareUrl = `${window.location.origin}/share/video/${video.id}`;
    const singersLine =
      video.singers.length > 0
        ? `\nMinisters: ${video.singers.map((s) => s.name).join(", ")}`
        : "";
    const text = `*LIVING STONE WORSHIP TEAM*\n*${video.title}*\n${formatVideoDate(video.date)}${video.serviceTitle ? ` • ${video.serviceTitle}` : ""}${singersLine}\n\nWatch in App: ${shareUrl}`;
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
          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                <PlayCircle className="w-6 h-6 text-rose-400" />
                <span>Worship Videos</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Watch YouTube recordings and see who ministered each session
              </p>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEditingVideo(null);
                  setShowModal(true);
                }}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-95 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Post Video</span>
              </button>
            )}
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

          {/* Active In-App YouTube Player */}
          {activeVideo && (
            <section className="glass-panel rounded-3xl overflow-hidden border border-[#3D4A9E] shadow-2xl">
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={getYouTubeEmbedUrl(activeVideo.youtubeId)}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>

              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[10px] font-bold border border-[#3D4A9E]">
                        {formatVideoDate(activeVideo.date)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                        {activeVideo.category}
                      </span>
                      {activeVideo.serviceTitle && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#12173B] text-slate-200 text-[10px] font-semibold border border-[#252D66]">
                          {activeVideo.serviceTitle}
                        </span>
                      )}
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      {activeVideo.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveVideo(null)}
                    className="p-1.5 rounded-xl bg-[#12173B] text-slate-400 hover:text-white border border-[#252D66]"
                    title="Close player"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeVideo.singers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-400 mr-1">
                      Ministers:
                    </span>
                    {activeVideo.singers.map((s, idx) => (
                      <button
                        key={`${s.name}-${idx}`}
                        type="button"
                        onClick={() => setSingerFilter(s.name)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#161E48] hover:bg-[#1E2963] text-white border border-[#2D377D] text-xs font-semibold"
                      >
                        {s.memberId && (
                          <UserCheck className="w-3 h-3 text-emerald-400" />
                        )}
                        <span>{s.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {activeVideo.notes && (
                  <p className="text-xs text-slate-300 bg-[#090D23] p-3 rounded-xl border border-[#1D2352]">
                    {activeVideo.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => shareVideoToWhatsApp(activeVideo)}
                    className="py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share to WhatsApp</span>
                  </button>
                  <a
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open on YouTube</span>
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Search & Filters */}
          <section className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by video title, service, or singer name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#0B0E24] border border-[#1D2352] focus:border-[#5069F7] text-white text-xs placeholder:text-slate-600 outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all ${
                    categoryFilter === cat
                      ? "bg-[#0C1075] text-white border-[#5069F7]"
                      : "bg-[#0B0E24] text-slate-400 border-[#1D2352] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {singerFilter && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Filtered by singer:</span>
                <button
                  type="button"
                  onClick={() => setSingerFilter(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold"
                >
                  <span>{singerFilter}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Videos Grid */}
          {loading ? (
            <div className="py-12 flex flex-col items-center gap-2 text-xs text-slate-400">
              <div className="w-6 h-6 border-2 border-[#0C1075] border-t-[#780B2B] rounded-full animate-spin" />
              <span>Loading worship videos...</span>
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 border border-[#1D2352] text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#12173B] border border-[#252D66] text-rose-400 flex items-center justify-center mx-auto">
                <PlayCircle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">No Videos Found</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                {videos.length === 0
                  ? isAdmin
                    ? "Post your first YouTube worship recording and tag who sang on that day."
                    : "No worship videos have been posted yet."
                  : "No videos matched your filter."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredVideos.map((video) => (
                <article
                  key={video.id}
                  className="glass-panel rounded-3xl overflow-hidden border border-[#1D2352] hover:border-[#3D4A9E] transition-all flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVideo(video);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="relative w-full aspect-video bg-black group block text-left"
                    >
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#0C1075] to-[#780B2B] border border-white/30 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold border border-white/15">
                        {video.category}
                      </span>
                    </button>

                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center gap-2 text-[11px] text-[#96A5FF] font-semibold">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{formatVideoDate(video.date)}</span>
                        {video.serviceTitle && (
                          <span className="text-slate-400 truncate">
                            • {video.serviceTitle}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-white line-clamp-2">
                        {video.title}
                      </h3>

                      {video.singers.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {video.singers.map((singer, idx) => {
                            const isMe =
                              (singer.memberId &&
                                singer.memberId === currentUser?.id) ||
                              singer.name.toLowerCase() ===
                                currentUser?.fullName.toLowerCase();
                            return (
                              <button
                                key={`${singer.name}-${idx}`}
                                type="button"
                                onClick={() => setSingerFilter(singer.name)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium border transition-colors ${
                                  isMe
                                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                                    : "bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border-[#252D66]"
                                }`}
                              >
                                <Music className="w-2.5 h-2.5 text-purple-400" />
                                <span>{singer.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-[#1D2352] bg-[#090D23] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => shareVideoToWhatsApp(video)}
                      className="py-1.5 px-3 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>

                    {isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingVideo(video);
                            setShowModal(true);
                          }}
                          className="p-2 rounded-xl bg-[#12173B] hover:bg-[#1A2254] text-slate-200 border border-[#252D66]"
                          title="Edit video"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#5069F7]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(video.id)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          title="Delete video"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {isAdmin && showModal && (
          <VideoFormModal
            isOpen={showModal}
            existingVideo={editingVideo}
            registeredMembers={registeredMembers}
            onSaved={handleSaved}
            onClose={() => {
              setShowModal(false);
              setEditingVideo(null);
            }}
          />
        )}

        <BottomNav />
      </div>
    </AuthGuard>
  );
}
