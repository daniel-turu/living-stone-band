import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser } from "@/lib/session";
import { getAnnouncementsCollection } from "@/lib/mongodb";
import { toAnnouncement } from "@/lib/dto";
import { Announcement } from "@/types";

const ALLOWED_PRIORITIES = new Set<Announcement["priority"]>([
  "normal",
  "important",
  "urgent",
]);

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const col = await getAnnouncementsCollection();
    const docs = await col.find({}).sort({ createdAt: -1 }).limit(30).toArray();

    return NextResponse.json({
      announcements: docs.map(toAnnouncement),
    });
  } catch (error) {
    console.error("Announcements GET error:", error);
    return NextResponse.json(
      { error: "Failed to load announcements." },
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
        { error: "Only System Admins can create announcements." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const title =
      typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
    const content =
      typeof body.content === "string" ? body.content.trim().slice(0, 1500) : "";
    const priority: Announcement["priority"] = ALLOWED_PRIORITIES.has(
      body.priority as Announcement["priority"]
    )
      ? (body.priority as Announcement["priority"])
      : "normal";

    if (!title) {
      return NextResponse.json(
        { error: "Announcement title is required." },
        { status: 400 }
      );
    }

    if (!content) {
      return NextResponse.json(
        { error: "Announcement message is required." },
        { status: 400 }
      );
    }

    const col = await getAnnouncementsCollection();
    const doc = {
      _id: new ObjectId(),
      title,
      content,
      authorId: actor._id.toHexString(),
      authorName: actor.fullName,
      priority,
      createdAt: new Date().toISOString(),
    };

    await col.insertOne(doc);

    return NextResponse.json(
      { announcement: toAnnouncement(doc) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Announcements POST error:", error);
    return NextResponse.json(
      { error: "Failed to create announcement." },
      { status: 500 }
    );
  }
}
