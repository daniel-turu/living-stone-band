/**
 * Living Stone Worship Team - Brand & System Constants
 */

export const OFFICIAL_ADMIN_EMAIL = "danielturu30@gmail.com";

export const BRAND_COLORS = {
  // Primary: Living Stone Royal Navy Blue
  primary: {
    DEFAULT: "#0C1075",
    50: "#EEF0FF",
    100: "#DCE1FF",
    200: "#B9C3FF",
    300: "#96A5FF",
    400: "#5069F7",
    500: "#223BD9",
    600: "#1327B2",
    700: "#0C1075", // Core brand royal blue
    800: "#070A52",
    900: "#040638",
    950: "#020320",
  },
  // Secondary / Accent: Living Stone Deep Maroon / Burgundy
  accent: {
    DEFAULT: "#780B2B",
    50: "#FFF0F3",
    100: "#FFE0E6",
    200: "#FFC2CD",
    300: "#FFA3B5",
    400: "#F43F6E",
    500: "#D9164A",
    600: "#A30E36",
    700: "#780B2B", // Core brand maroon / burgundy
    800: "#57061E",
    900: "#3D0314",
    950: "#24010B",
  },
  // Dark mode surfaces (Android Native feel)
  surface: {
    bg: "#060814",
    card: "#0B0E24",
    elevated: "#12173B",
    glass: "rgba(11, 14, 36, 0.85)",
    border: "#1D2352",
    borderHighlight: "#2D377D",
  },
  // Semantic category colors
  semantic: {
    worship: "#38BDF8",     // Sky Blue
    praise: "#F59E0B",      // Amber Gold
    rehearsal: "#A855F7",   // Purple
    confirmed: "#10B981",   // Emerald Green
    planning: "#F59E0B",    // Amber
    draft: "#64748B",       // Slate
    needsWork: "#EF4444",   // Red
    whatsApp: "#25D366",    // Official WhatsApp Green
  },
} as const;

export const SYSTEM_ROLES = [
  { id: "admin", label: "Admin", description: "Full control over users, songs, services, and system settings" },
  { id: "leader", label: "Band Leader", description: "Plans Sunday services, assigns songs, musicians, and shares to WhatsApp" },
  { id: "member", label: "Band Member", description: "Views assigned services, songs, sets availability, and accesses practice resources" },
] as const;

export const MUSICAL_ROLES = [
  "Singer",
  "Acoustic Guitar",
  "Electric Guitar",
  "Bass Guitar",
  "Keyboard",
  "Drums",
  "Percussion",
  "Saxophone",
  "Trumpet",
  "Sound Engineer",
  "Other Instrument",
] as const;

export const SONG_CATEGORIES = [
  "Praise",
  "Worship",
  "Opening",
  "Closing",
  "Offering",
  "Thanksgiving",
  "Communion",
  "Special Ministration",
  "Choir",
  "Other",
] as const;

export const MUSICAL_KEYS = [
  "C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb", "G", "G#", "Ab", "A", "A#", "Bb", "B",
  "Cm", "C#m", "Dbm", "Dm", "D#m", "Ebm", "Em", "Fm", "F#m", "Gbm", "Gm", "G#m", "Abm", "Am", "A#m", "Bbm", "Bm"
] as const;

export const SERVICE_STATUSES = [
  { id: "draft", label: "Draft", color: "slate" },
  { id: "planning", label: "Planning", color: "amber" },
  { id: "confirmed", label: "Confirmed", color: "emerald" },
  { id: "completed", label: "Completed", color: "blue" },
  { id: "cancelled", label: "Cancelled", color: "rose" },
] as const;

export const REHEARSAL_STATUSES = [
  { id: "not_started", label: "Not Started", color: "slate" },
  { id: "practicing", label: "Practicing", color: "amber" },
  { id: "needs_work", label: "Needs Work", color: "rose" },
  { id: "ready", label: "Ready", color: "emerald" },
] as const;
