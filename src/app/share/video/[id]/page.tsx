import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthenticatedUser } from "@/lib/session";
import {
  formatShareDate,
  getRequestBaseUrl,
  getWorshipVideoById,
} from "@/lib/share-data";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Lock,
  Music,
  PlayCircle,
  UserCheck,
} from "lucide-react";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [baseUrl, video] = await Promise.all([
    getRequestBaseUrl(),
    getWorshipVideoById(id),
  ]);

  if (!video) {
    return {
      title: "Worship Video • Living Stone Worship Team",
      description: "Sign in to watch this worship ministration inside the Living Stone App.",
    };
  }

  const title = `${video.title} — Living Stone Worship Team`;
  const singersText =
    video.singers.length > 0
      ? `Ministers: ${video.singers.map((s) => s.name).join(", ")}`
      : "";
  const description = [
    `${formatShareDate(video.date)}${video.serviceTitle ? ` (${video.serviceTitle})` : ""}`,
    video.category,
    singersText,
    video.notes || "",
  ]
    .filter(Boolean)
    .join(" • ")
    .slice(0, 320);

  const ogImage = `${baseUrl}/api/og?type=video&id=${encodeURIComponent(id)}`;
  const shareUrl = `${baseUrl}/share/video/${encodeURIComponent(id)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: shareUrl,
      siteName: "Living Stone Worship Team",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: video.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SharedVideoPage({ params }: Props) {
  const { id } = await params;
  const [authUser, video] = await Promise.all([
    getAuthenticatedUser(),
    getWorshipVideoById(id),
  ]);

  if (!authUser) {
    return (
      <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-[#1D2352] shadow-2xl text-center space-y-5">
          <div className="inline-block px-5 py-3 rounded-3xl bg-[#0D0E73] border border-white/20 shadow-xl">
            <LivingStoneLogo variant="full" size="sm" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-bold">
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Worship Video</span>
            </div>
            <h1 className="text-xl font-black text-white">
              {video ? video.title : "Living Stone Worship Video"}
            </h1>
            {video && (
              <p className="text-xs text-slate-300 font-medium">
                {formatShareDate(video.date)}
                {video.serviceTitle ? ` • ${video.serviceTitle}` : ""}
              </p>
            )}
            <p className="text-xs text-slate-400">
              Sign in with your band account to watch this video and see tagged singers.
            </p>
          </div>

          <Link
            href={`/login?next=${encodeURIComponent(`/share/video/${id}`)}`}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to Watch Video</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#060814] flex flex-col pb-24">
      <TopBar />

      <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 space-y-4">
        <Link
          href="/videos"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Videos</span>
        </Link>

        {!video ? (
          <div className="glass-panel rounded-3xl p-8 border border-[#1D2352] text-center space-y-3">
            <h1 className="text-base font-bold text-white">Video Not Found</h1>
            <p className="text-xs text-slate-400">
              This worship video may have been removed by an admin.
            </p>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#12173B] text-white text-xs font-bold border border-[#252D66]"
            >
              Go to Videos
            </Link>
          </div>
        ) : (
          <article className="glass-panel rounded-3xl overflow-hidden border border-[#1D2352] shadow-xl">
            <div className="aspect-video w-full bg-black">
              <iframe
                src={getYouTubeEmbedUrl(video.youtubeId)}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] text-[11px] font-bold border border-[#3D4A9E]">
                  <Calendar className="w-3 h-3" />
                  {formatShareDate(video.date)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[11px] font-bold border border-purple-500/30">
                  {video.category}
                </span>
                {video.serviceTitle && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#12173B] text-slate-200 text-[11px] font-semibold border border-[#252D66]">
                    {video.serviceTitle}
                  </span>
                )}
              </div>

              <h1 className="text-lg sm:text-xl font-black text-white">
                {video.title}
              </h1>

              {video.singers.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-purple-400" />
                    <span>Ministers / Singers</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {video.singers.map((singer, idx) => {
                      const isMe =
                        (singer.memberId &&
                          singer.memberId === authUser._id.toHexString()) ||
                        singer.name.toLowerCase() ===
                          authUser.fullName.toLowerCase();
                      return (
                        <span
                          key={`${singer.name}-${idx}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border ${
                            isMe
                              ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                              : "bg-[#161E48] text-white border-[#2D377D]"
                          }`}
                        >
                          {singer.memberId && (
                            <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                          )}
                          <span>{singer.name}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {video.notes && (
                <p className="text-xs text-slate-300 bg-[#090D23] p-3 rounded-xl border border-[#1D2352]">
                  {video.notes}
                </p>
              )}
            </div>
          </article>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
