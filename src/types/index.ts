/**
 * Living Stone Worship Team - Type Definitions
 */

export type SystemRole = "admin" | "leader" | "member";

export type AccountStatus = "active" | "pending_approval" | "inactive" | "rejected";

export type MusicalRole =
  | "Singer"
  | "Acoustic Guitar"
  | "Electric Guitar"
  | "Bass Guitar"
  | "Keyboard"
  | "Drums"
  | "Percussion"
  | "Saxophone"
  | "Trumpet"
  | "Sound Engineer"
  | "Other Instrument"
  | string;

export type MemberAvailabilityStatus = "available" | "not_available" | "maybe" | "unspecified";

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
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

export type Member = User;

export type SongCategory =
  | "Praise"
  | "Worship"
  | "Opening"
  | "Closing"
  | "Offering"
  | "Thanksgiving"
  | "Communion"
  | "Special Ministration"
  | "Choir"
  | "Other"
  | string;


export type SongDifficulty = "Easy" | "Medium" | "Hard";



export interface Song {
  id: string;
  title: string;
  artist?: string;
  category: SongCategory;
  defaultKey: string;
  bpm?: number;
  lyrics?: string;
  chords?: string;
  youtubeUrl?: string;
  audioPracticeUrl?: string;
  difficulty?: SongDifficulty;
  generalNotes?: string;
  tags?: string[];
  dateAdded: string;
  isActive: boolean;
  timesPerformed?: number;
  lastPerformedDate?: string;
}

export interface SongAssignment {
  songId: string;
  order: number;
  customKey?: string;
  leadVocalId?: string;
  assignedMemberIds: {
    memberId: string;
    role: MusicalRole;
  }[];
  serviceSongNotes?: string;
  rehearsalStatus?: "not_started" | "practicing" | "needs_work" | "ready";
}

export interface ServiceTeamMember {
  memberId: string;
  role: MusicalRole;
  category: "vocals" | "instruments" | "sound" | "media";
}

export type ServiceStatus = "draft" | "planning" | "confirmed" | "completed" | "cancelled";

export interface SundayService {
  id: string;
  serviceDate: string; // YYYY-MM-DD
  serviceTitle: string; // e.g. "Sunday Worship - October 11"
  status: ServiceStatus;
  themeNotes?: string;
  songs: SongAssignment[];
  team: ServiceTeamMember[];
  rehearsalId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Rehearsal {
  id: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "17:00"
  location?: string;
  generalNotes?: string;
  songStatuses: Record<string, "not_started" | "practicing" | "needs_work" | "ready">;
  attendanceMemberIds?: string[];
}

export interface ServiceAvailability {
  serviceId: string;
  memberId: string;
  status: MemberAvailabilityStatus;
  note?: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  priority: "normal" | "important" | "urgent";
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}

export interface CalendarMinister {
  memberId?: string;
  name: string;
}

export interface CalendarSlot {
  id: string;
  category: string;
  ministers: CalendarMinister[];
  notes?: string;
}

export interface CalendarServiceBlock {
  id: string;
  serviceName: string;
  language?: string;
  slots: CalendarSlot[];
}

export type SundayServiceType = "english" | "hausa" | "combined" | "event";

export interface CalendarTask {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  title: string;
  serviceType?: SundayServiceType;
  slots: CalendarSlot[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisteredMemberOption {
  id: string;
  fullName: string;
  avatarUrl?: string;
  musicalRoles: MusicalRole[];
}

export interface WorshipVideo {
  id: string;
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  thumbnailUrl: string;
  date: string; // YYYY-MM-DD
  serviceTitle?: string;
  category: string;
  singers: CalendarMinister[];
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}
