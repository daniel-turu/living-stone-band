import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser } from "@/lib/session";
import {
  getCalendarTasksCollection,
  getUsersCollection,
} from "@/lib/mongodb";
import { toCalendarTask, toRegisteredMemberOption } from "@/lib/dto";
import { CalendarMinister, CalendarSlot, SundayServiceType } from "@/types";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;
const ALLOWED_SERVICE_TYPES = new Set<SundayServiceType>([
  "english",
  "hausa",
  "combined",
  "event",
]);

function sanitizeSlots(rawSlots: unknown): CalendarSlot[] {
  if (!Array.isArray(rawSlots)) return [];

  return rawSlots.slice(0, 15).map((slot, slotIdx) => {
    const slotObj = (slot && typeof slot === "object" ? slot : {}) as Record<
      string,
      unknown
    >;
    const category =
      typeof slotObj.category === "string" && slotObj.category.trim()
        ? slotObj.category.trim().slice(0, 60)
        : `Slot ${slotIdx + 1}`;
    const notes =
      typeof slotObj.notes === "string" && slotObj.notes.trim()
        ? slotObj.notes.trim().slice(0, 200)
        : undefined;

    const rawMinisters = Array.isArray(slotObj.ministers) ? slotObj.ministers : [];
    const ministers: CalendarMinister[] = rawMinisters
      .slice(0, 15)
      .map((m) => {
        const mObj = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
        const name = typeof mObj.name === "string" ? mObj.name.trim().slice(0, 80) : "";
        const memberId =
          typeof mObj.memberId === "string" && mObj.memberId.trim()
            ? mObj.memberId.trim()
            : undefined;
        return { memberId, name };
      })
      .filter((m) => Boolean(m.name));

    return {
      id:
        typeof slotObj.id === "string" && slotObj.id.trim()
          ? slotObj.id.trim()
          : `slot-${slotIdx}`,
      category,
      ministers,
      notes,
    };
  });
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const month = request.nextUrl.searchParams.get("month")?.trim() || "";
    const exactDate = request.nextUrl.searchParams.get("date")?.trim() || "";
    const upcoming = request.nextUrl.searchParams.get("upcoming") === "true";
    const fromDate = request.nextUrl.searchParams.get("from")?.trim() || "";
    const tasksCol = await getCalendarTasksCollection();
    const usersCol = await getUsersCollection();

    const filter = DATE_REGEX.test(exactDate)
      ? { date: exactDate }
      : MONTH_REGEX.test(month)
        ? { date: { $regex: `^${month}-` } }
        : upcoming && DATE_REGEX.test(fromDate)
          ? { date: { $gte: fromDate } }
          : {};

    const taskCursor = tasksCol.find(filter).sort({ date: 1, time: 1, createdAt: 1 });
    const [taskDocs, memberDocs] = await Promise.all([
      upcoming ? taskCursor.limit(10).toArray() : taskCursor.toArray(),
      usersCol
        .find({ accountStatus: "active", isActive: true })
        .sort({ fullName: 1 })
        .toArray(),
    ]);

    return NextResponse.json({
      tasks: taskDocs.map(toCalendarTask),
      members: memberDocs.map(toRegisteredMemberOption),
    });
  } catch (error) {
    console.error("Calendar GET error:", error);
    return NextResponse.json(
      { error: "Failed to load calendar schedules." },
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
        { error: "Only Admins can schedule calendar tasks." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const date = typeof body.date === "string" ? body.date.trim() : "";
    const rawTime = typeof body.time === "string" ? body.time.trim() : "";
    const time = TIME_REGEX.test(rawTime) ? rawTime : undefined;
    const title =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim().slice(0, 100)
        : "Church Service";
    const serviceType: SundayServiceType = ALLOWED_SERVICE_TYPES.has(
      body.serviceType as SundayServiceType
    )
      ? (body.serviceType as SundayServiceType)
      : "event";
    const slots = sanitizeSlots(body.slots);

    if (!DATE_REGEX.test(date)) {
      return NextResponse.json(
        { error: "Please select a valid date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const hasAtLeastOneMinister = slots.some((slot) => slot.ministers.length > 0);
    if (!hasAtLeastOneMinister) {
      return NextResponse.json(
        { error: "Please assign at least one minister or singer." },
        { status: 400 }
      );
    }

    const tasksCol = await getCalendarTasksCollection();
    const nowIso = new Date().toISOString();

    if (id && ObjectId.isValid(id)) {
      const updated = await tasksCol.findOneAndUpdate(
        { _id: new ObjectId(id) },
        {
          $set: {
            date,
            ...(time ? { time } : {}),
            title,
            serviceType,
            slots,
            updatedAt: nowIso,
          },
          ...(!time ? { $unset: { time: "" } } : {}),
        },
        { returnDocument: "after" }
      );

      if (updated) {
        return NextResponse.json({ task: toCalendarTask(updated) });
      }
    }

    const newDoc = {
      _id: new ObjectId(),
      date,
      time,
      title,
      serviceType,
      slots,
      createdBy: actor._id.toHexString(),
      createdByName: actor.fullName,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await tasksCol.insertOne(newDoc);

    return NextResponse.json({ task: toCalendarTask(newDoc) }, { status: 201 });
  } catch (error) {
    console.error("Calendar POST error:", error);
    return NextResponse.json(
      { error: "Failed to save calendar task." },
      { status: 500 }
    );
  }
}
