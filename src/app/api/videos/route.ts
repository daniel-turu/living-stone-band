import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser } from "@/lib/session";
import { getUsersCollection, getVideosCollection } from "@/lib/mongodb";
import { toRegisteredMemberOption, toWorshipVideo } from "@/lib/dto";
import {
  extractYouTubeId,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube";
import { CalendarMinister } from "@/types";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeSingers(raw: unknown): CalendarMinister[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 20)
    .map((item) => {
      const obj = (item && typeof item === "object" ? item : {}) as Record<
        string,
        unknown
      >;
      const name =
        typeof obj.name === "string" ? obj.name.trim().slice(0, 80) : "";
      const memberId =
        typeof obj.memberId === "string" && obj.memberId.trim()
          ? obj.memberId.trim()
          : undefined;
      return { memberId, name };
    })
    .filter((s) => Boolean(s.name));
}

async function fetchYouTubeTitleFallback(watchUrl: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return "";
    const data = (await res.json()) as { title?: string };
    return typeof data.title === "string" ? data.title.trim() : "";
  } catch {
    return "";
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const singerId = request.nextUrl.searchParams.get("singerId")?.trim() || "";
    const limitParam = Number(request.nextUrl.searchParams.get("limit") || "0");
    const limit =
      Number.isFinite(limitParam) && limitParam > 0
        ? Math.min(limitParam, 50)
        : 60;

    const videosCol = await getVideosCollection();
    const usersCol = await getUsersCollection();

    const filter = singerId ? { "singers.memberId": singerId } : {};

    const [videoDocs, memberDocs] = await Promise.all([
      videosCol
        .find(filter)
        .sort({ date: -1, createdAt: -1 })
        .limit(limit)
        .toArray(),
      usersCol
        .find({ accountStatus: "active", isActive: true })
        .sort({ fullName: 1 })
        .toArray(),
    ]);

    return NextResponse.json({
      videos: videoDocs.map(toWorshipVideo),
      members: memberDocs.map(toRegisteredMemberOption),
    });
  } catch (error) {
    console.error("Videos GET error:", error);
    return NextResponse.json(
      { error: "Failed to load worship videos." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await getAuthenticatedUser();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (actor.systemRole !== "admin") {
      return NextResponse.json(
        { error: "Only System Admins can post or edit worship videos." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const rawYoutubeUrl =
      typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
    const youtubeId = extractYouTubeId(rawYoutubeUrl);

    if (!youtubeId) {
      return NextResponse.json(
        { error: "Please enter a valid YouTube video URL." },
        { status: 400 }
      );
    }

    const date = typeof body.date === "string" ? body.date.trim() : "";
    if (!DATE_REGEX.test(date)) {
      return NextResponse.json(
        { error: "Please select a valid date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const watchUrl = getYouTubeWatchUrl(youtubeId);
    const thumbnailUrl = getYouTubeThumbnailUrl(youtubeId);

    let title =
      typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
    if (!title) {
      title =
        (await fetchYouTubeTitleFallback(watchUrl)) || "Worship Ministration";
    }

    const category =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim().slice(0, 60)
        : "Praise & Worship";
    const serviceTitle =
      typeof body.serviceTitle === "string" && body.serviceTitle.trim()
        ? body.serviceTitle.trim().slice(0, 100)
        : undefined;
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? body.notes.trim().slice(0, 300)
        : undefined;
    const singers = sanitizeSingers(body.singers);

    const videosCol = await getVideosCollection();
    const nowIso = new Date().toISOString();

    if (id && ObjectId.isValid(id)) {
      const updated = await videosCol.findOneAndUpdate(
        { _id: new ObjectId(id) },
        {
          $set: {
            youtubeId,
            youtubeUrl: watchUrl,
            thumbnailUrl,
            title,
            date,
            category,
            singers,
            ...(serviceTitle ? { serviceTitle } : {}),
            ...(notes ? { notes } : {}),
            updatedAt: nowIso,
          },
          ...(!serviceTitle || !notes
            ? {
                $unset: {
                  ...(!serviceTitle ? { serviceTitle: "" } : {}),
                  ...(!notes ? { notes: "" } : {}),
                },
              }
            : {}),
        },
        { returnDocument: "after" }
      );

      if (updated) {
        return NextResponse.json({ video: toWorshipVideo(updated) });
      }
    }

    const doc = {
      _id: new ObjectId(),
      youtubeId,
      youtubeUrl: watchUrl,
      thumbnailUrl,
      title,
      date,
      serviceTitle,
      category,
      singers,
      notes,
      createdBy: actor._id.toHexString(),
      createdByName: actor.fullName,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await videosCol.insertOne(doc);

    return NextResponse.json({ video: toWorshipVideo(doc) }, { status: 201 });
  } catch (error) {
    console.error("Videos POST error:", error);
    return NextResponse.json(
      { error: "Failed to save worship video." },
      { status: 500 }
    );
  }
}
