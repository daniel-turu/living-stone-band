import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthenticatedUser } from "@/lib/session";
import {
  getAnnouncementById,
  getRequestBaseUrl,
} from "@/lib/share-data";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Lock, Megaphone } from "lucide-react";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [baseUrl, ann] = await Promise.all([
    getRequestBaseUrl(),
    getAnnouncementById(id),
  ]);

  if (!ann) {
    return {
      title: "Announcement • Living Stone Worship Team",
      description: "Sign in to the Living Stone Worship Team App to view updates.",
    };
  }

  const title = `${ann.title} — Living Stone Worship Team`;
  const description = ann.content.replace(/\s+/g, " ").trim().slice(0, 320);
  const ogImage = `${baseUrl}/api/og?type=announcement&id=${encodeURIComponent(id)}`;
  const shareUrl = `${baseUrl}/share/announcement/${encodeURIComponent(id)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: shareUrl,
      siteName: "Living Stone Worship Team",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: ann.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SharedAnnouncementPage({ params }: Props) {
  const { id } = await params;
  const [authUser, ann] = await Promise.all([
    getAuthenticatedUser(),
    getAnnouncementById(id),
  ]);

  if (!authUser) {
    return (
      <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-[#1D2352] shadow-2xl text-center space-y-5">
          <div className="inline-block px-5 py-3 rounded-3xl bg-[#0D0E73] border border-white/20 shadow-xl">
            <LivingStoneLogo variant="full" size="sm" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
              <Megaphone className="w-3.5 h-3.5" />
              <span>Team Announcement</span>
            </div>
            <h1 className="text-xl font-black text-white">
              {ann ? ann.title : "Living Stone Announcement"}
            </h1>
            <p className="text-xs text-slate-400">
              Sign in with your band account to read the full announcement inside the app.
            </p>
          </div>

          <Link
            href={`/login?next=${encodeURIComponent(`/share/announcement/${id}`)}`}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to View Announcement</span>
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
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        {!ann ? (
          <div className="glass-panel rounded-3xl p-8 border border-[#1D2352] text-center space-y-3">
            <h1 className="text-base font-bold text-white">Announcement Not Found</h1>
            <p className="text-xs text-slate-400">
              This announcement may have been removed by an admin.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#12173B] text-white text-xs font-bold border border-[#252D66]"
            >
              Go to Home
            </Link>
          </div>
        ) : (
          <article className="glass-panel rounded-3xl p-6 border border-[#1D2352] shadow-xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Megaphone className="w-4 h-4" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#161E48] text-[#96A5FF] border border-[#3D4A9E] text-[10px] font-bold uppercase">
                {ann.priority}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white">
              {ann.title}
            </h1>

            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {ann.content}
            </p>

            <p className="text-xs text-slate-400 pt-3 border-t border-[#1D2352]">
              Posted by {ann.authorName} • {formatDate(ann.createdAt)}
            </p>
          </article>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
