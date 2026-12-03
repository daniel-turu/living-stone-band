import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getUsersCollection } from "@/lib/mongodb";
import { uploadAvatarFile } from "@/lib/cloudinary";
import { createAuthSession, createPendingSession } from "@/lib/session";
import { toPublicUser } from "@/lib/dto";
import { MUSICAL_ROLES, OFFICIAL_ADMIN_EMAIL } from "@/lib/constants";
import { MusicalRole } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES_SET = new Set<string>(MUSICAL_ROLES);

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let fullName = "";
    let email = "";
    let password = "";
    let phoneNumber = "";
    let whatsAppNumber = "";
    let notes = "";
    let musicalRoles: MusicalRole[] = [];
    let avatarFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      fullName = String(formData.get("fullName") || "");
      email = String(formData.get("email") || "");
      password = String(formData.get("password") || "");
      phoneNumber = String(formData.get("phoneNumber") || "");
      whatsAppNumber = String(formData.get("whatsAppNumber") || "");
      notes = String(formData.get("notes") || "");
      const rolesRaw = String(formData.get("musicalRoles") || "[]");
      try {
        const parsed = JSON.parse(rolesRaw);
        if (Array.isArray(parsed)) {
          musicalRoles = parsed.map(String);
        }
      } catch {
        musicalRoles = [];
      }
      const maybeFile = formData.get("avatar");
      if (maybeFile instanceof File && maybeFile.size > 0) {
        avatarFile = maybeFile;
      }
    } else {
      const body = await request.json();
      fullName = String(body.fullName || "");
      email = String(body.email || "");
      password = String(body.password || "");
      phoneNumber = String(body.phoneNumber || "");
      whatsAppNumber = String(body.whatsAppNumber || "");
      notes = String(body.notes || "");
      musicalRoles = Array.isArray(body.musicalRoles)
        ? body.musicalRoles.map(String)
        : [];
    }

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedWhatsApp = whatsAppNumber.trim();
    const trimmedPhone = (phoneNumber || whatsAppNumber).trim();
    const validRoles = musicalRoles.filter((r) => ALLOWED_ROLES_SET.has(r));

    if (trimmedName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!trimmedWhatsApp) {
      return NextResponse.json(
        { error: "WhatsApp number is required for Sunday coordination." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (validRoles.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one valid musical role." },
        { status: 400 }
      );
    }

    const users = await getUsersCollection();
    const existing = await users.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    let avatarUrl: string | undefined;
    let avatarPublicId: string | undefined;
    if (avatarFile) {
      const uploaded = await uploadAvatarFile(avatarFile);
      avatarUrl = uploaded.url;
      avatarPublicId = uploaded.publicId;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const nowIso = new Date().toISOString();
    const isOfficialAdmin =
      normalizedEmail === OFFICIAL_ADMIN_EMAIL.toLowerCase();
    const newId = new ObjectId();

    const newUserDoc = {
      _id: newId,
      email: normalizedEmail,
      passwordHash,
      fullName: trimmedName,
      avatarUrl,
      avatarPublicId,
      phoneNumber: trimmedPhone,
      whatsAppNumber: trimmedWhatsApp,
      systemRole: isOfficialAdmin ? ("admin" as const) : ("member" as const),
      musicalRoles: validRoles,
      instruments: [],
      accountStatus: isOfficialAdmin
        ? ("active" as const)
        : ("pending_approval" as const),
      isActive: isOfficialAdmin,
      registeredAt: nowIso,
      ...(isOfficialAdmin
        ? { approvedAt: nowIso, approvedBy: "official_admin" }
        : {}),
      notes: notes.trim() || undefined,
    };

    await users.insertOne(newUserDoc);

    if (isOfficialAdmin) {
      await createAuthSession(newId);
    } else {
      await createPendingSession(newId);
    }

    return NextResponse.json(
      {
        user: toPublicUser(newUserDoc),
        activated: isOfficialAdmin,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to register account.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
