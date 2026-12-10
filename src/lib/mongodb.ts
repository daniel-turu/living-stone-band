import "server-only";
import { MongoClient, Db, Collection, ObjectId } from "mongodb";
import {
  AccountStatus,
  Announcement,
  CalendarMinister,
  CalendarServiceBlock,
  CalendarSlot,
  MusicalRole,
  SundayServiceType,
  SystemRole,
} from "@/types";

export interface UserDocument {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  fullName: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  phoneNumber?: string;
  whatsAppNumber?: string;
  systemRole: SystemRole;
  isBandLeader?: boolean;
  leaderTitle?: string;
  musicalRoles: MusicalRole[];
  instruments?: string[];
  accountStatus: AccountStatus;
  isActive: boolean;
  registeredAt: string;
  approvedAt?: string;
  approvedBy?: string;
  notes?: string;
}

export interface SessionDocument {
  _id?: ObjectId;
  tokenHash: string;
  userId: ObjectId;
  type: "auth" | "pending";
  createdAt: Date;
  expiresAt: Date;
}

export interface CalendarTaskDocument {
  _id: ObjectId;
  date: string;
  time?: string;
  title: string;
  serviceType?: SundayServiceType;
  slots?: CalendarSlot[];
  services?: CalendarServiceBlock[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementDocument {
  _id: ObjectId;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  priority: Announcement["priority"];
  createdAt: string;
}

export interface WorshipVideoDocument {
  _id: ObjectId;
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  thumbnailUrl: string;
  date: string;
  serviceTitle?: string;
  category: string;
  singers: CalendarMinister[];
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoIndexesReady: Promise<void> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }
  return uri;
}

function getClientPromise(): Promise<MongoClient> {
  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
    });
    globalThis._mongoClientPromise = client.connect().catch((err) => {
      globalThis._mongoClientPromise = undefined;
      throw err;
    });
  }
  return globalThis._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB?.trim();
  const db = dbName ? client.db(dbName) : client.db();

  if (!globalThis._mongoIndexesReady) {
    globalThis._mongoIndexesReady = ensureAuthIndexes(db).catch((err) => {
      globalThis._mongoIndexesReady = undefined;
      throw err;
    });
  }
  await globalThis._mongoIndexesReady;

  return db;
}

async function ensureAuthIndexes(db: Db): Promise<void> {
  const users = db.collection<UserDocument>("users");
  const sessions = db.collection<SessionDocument>("sessions");
  const calendarTasks = db.collection<CalendarTaskDocument>("calendar_tasks");
  const announcements = db.collection<AnnouncementDocument>("announcements");
  const videos = db.collection<WorshipVideoDocument>("worship_videos");

  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    users.createIndex({ accountStatus: 1 }),
    sessions.createIndex({ tokenHash: 1 }, { unique: true }),
    sessions.createIndex({ userId: 1 }),
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    calendarTasks.createIndex({ date: 1 }),
    announcements.createIndex({ createdAt: -1 }),
    videos.createIndex({ date: -1, createdAt: -1 }),
    videos.createIndex({ "singers.memberId": 1 }),
  ]);
}

export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const db = await getDb();
  return db.collection<UserDocument>("users");
}

export async function getSessionsCollection(): Promise<Collection<SessionDocument>> {
  const db = await getDb();
  return db.collection<SessionDocument>("sessions");
}

export async function getCalendarTasksCollection(): Promise<
  Collection<CalendarTaskDocument>
> {
  const db = await getDb();
  return db.collection<CalendarTaskDocument>("calendar_tasks");
}

export async function getAnnouncementsCollection(): Promise<
  Collection<AnnouncementDocument>
> {
  const db = await getDb();
  return db.collection<AnnouncementDocument>("announcements");
}

export async function getVideosCollection(): Promise<
  Collection<WorshipVideoDocument>
> {
  const db = await getDb();
  return db.collection<WorshipVideoDocument>("worship_videos");
}
