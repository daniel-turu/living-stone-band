import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import {
  extractYouTubeId,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube";

export async function GET(request: NextRequest) {
  try {
    const actor = await getAuthenticatedUser();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (actor.systemRole !== "admin") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const rawUrl = request.nextUrl.searchParams.get("url") || "";
    const youtubeId = extractYouTubeId(rawUrl);

    if (!youtubeId) {
      return NextResponse.json(
        { error: "Please enter a valid YouTube video link." },
        { status: 400 }
      );
    }

    const watchUrl = getYouTubeWatchUrl(youtubeId);
    const thumbnailUrl = getYouTubeThumbnailUrl(youtubeId);
    let title = "";

    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (oembedRes.ok) {
        const data = (await oembedRes.json()) as { title?: string };
        if (typeof data.title === "string") {
          title = data.title.trim();
        }
      }
    } catch {
      // Fallback to empty title so admin can still enter one manually
    }

    return NextResponse.json({
      youtubeId,
      youtubeUrl: watchUrl,
      thumbnailUrl,
      title,
    });
  } catch (error) {
    console.error("YouTube oEmbed error:", error);
    return NextResponse.json(
      { error: "Unable to read YouTube link." },
      { status: 500 }
    );
  }
}
