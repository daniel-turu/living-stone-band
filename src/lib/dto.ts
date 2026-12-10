import "server-only";
import {
  Announcement,
  CalendarTask,
  RegisteredMemberOption,
  User,
  WorshipVideo,
} from "@/types";
import {
  AnnouncementDocument,
  CalendarTaskDocument,
  UserDocument,
  WorshipVideoDocument,
} from "@/lib/mongodb";

/**
 * Maps a raw MongoDB user document to a safe public User DTO without sensitive fields.
 */
export function toPublicUser(doc: UserDocument): User {
  return {
    id: doc._id.toHexString(),
    email: doc.email,
    fullName: doc.fullName,
    avatarUrl: doc.avatarUrl,
    phoneNumber: doc.phoneNumber,
    whatsAppNumber: doc.whatsAppNumber,
    systemRole: doc.systemRole,
    isBandLeader: doc.isBandLeader ?? doc.systemRole === "leader",
    leaderTitle: doc.leaderTitle,
    musicalRoles: doc.musicalRoles,
    instruments: doc.instruments,
    accountStatus: doc.accountStatus,
    isActive: doc.isActive,
    registeredAt: doc.registeredAt,
    approvedAt: doc.approvedAt,
    approvedBy: doc.approvedBy,
    notes: doc.notes,
  };
}

export function toRegisteredMemberOption(
  doc: UserDocument
): RegisteredMemberOption {
  return {
    id: doc._id.toHexString(),
    fullName: doc.fullName,
    avatarUrl: doc.avatarUrl,
    musicalRoles: doc.musicalRoles,
  };
}

export function toCalendarTask(doc: CalendarTaskDocument): CalendarTask {
  const slots =
    Array.isArray(doc.slots) && doc.slots.length > 0
      ? doc.slots
      : Array.isArray(doc.services) && doc.services[0]?.slots
        ? doc.services[0].slots
        : [];

  return {
    id: doc._id.toHexString(),
    date: doc.date,
    time: doc.time,
    title: doc.title,
    serviceType: doc.serviceType,
    slots,
    createdBy: doc.createdBy,
    createdByName: doc.createdByName,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function toAnnouncement(doc: AnnouncementDocument): Announcement {
  return {
    id: doc._id.toHexString(),
    title: doc.title,
    content: doc.content,
    authorId: doc.authorId,
    authorName: doc.authorName,
    priority: doc.priority,
    createdAt: doc.createdAt,
  };
}

export function toWorshipVideo(doc: WorshipVideoDocument): WorshipVideo {
  return {
    id: doc._id.toHexString(),
    youtubeId: doc.youtubeId,
    youtubeUrl: doc.youtubeUrl,
    title: doc.title,
    thumbnailUrl: doc.thumbnailUrl,
    date: doc.date,
    serviceTitle: doc.serviceTitle,
    category: doc.category,
    singers: doc.singers || [],
    notes: doc.notes,
    createdBy: doc.createdBy,
    createdByName: doc.createdByName,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
