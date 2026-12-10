import "server-only";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import {
  getAnnouncementsCollection,
  getCalendarTasksCollection,
  getVideosCollection,
} from "@/lib/mongodb";
import { toAnnouncement, toCalendarTask, toWorshipVideo } from "@/lib/dto";
import { Announcement, CalendarTask, WorshipVideo } from "@/types";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function getRequestBaseUrl(): Promise<string> {
  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ||
    headerStore.get("host") ||
    "localhost:3000";
  const proto =
    headerStore.get("x-forwarded-proto") ||
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");
  return `${proto}://${host}`;
}

export async function getAnnouncementById(
  id: string
): Promise<Announcement | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getAnnouncementsCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? toAnnouncement(doc) : null;
}

export async function getCalendarTaskById(
  id: string
): Promise<CalendarTask | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getCalendarTasksCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? toCalendarTask(doc) : null;
}

export async function getCalendarTasksByDate(
  date: string
): Promise<CalendarTask[]> {
  if (!DATE_REGEX.test(date)) return [];
  const col = await getCalendarTasksCollection();
  const docs = await col
    .find({ date })
    .sort({ time: 1, createdAt: 1 })
    .toArray();
  return docs.map(toCalendarTask);
}

export async function getWorshipVideoById(
  id: string
): Promise<WorshipVideo | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getVideosCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? toWorshipVideo(doc) : null;
}

export function formatShareDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShareTime(timeStr?: string): string | null {
  if (!timeStr) return null;
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function summarizeTaskSlots(task: CalendarTask): string {
  const parts = task.slots
    .filter((s) => s.ministers.length > 0)
    .map((s) => `${s.category}: ${s.ministers.map((m) => m.name).join(", ")}`);
  return parts.join(" • ");
}
