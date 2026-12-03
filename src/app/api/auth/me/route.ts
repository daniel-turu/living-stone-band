import { NextRequest, NextResponse } from "next/server";
import { deleteAuthSession, getAuthenticatedUser } from "@/lib/session";
import { getUsersCollection } from "@/lib/mongodb";
import { toPublicUser } from "@/lib/dto";
import { MUSICAL_ROLES } from "@/lib/constants";

const ALLOWED_ROLES_SET = new Set<string>(MUSICAL_ROLES);

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      await deleteAuthSession();
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const whatsAppNumber =
      typeof body.whatsAppNumber === "string" ? body.whatsAppNumber.trim() : "";
    const phoneNumber =
      typeof body.phoneNumber === "string" && body.phoneNumber.trim()
        ? body.phoneNumber.trim()
        : whatsAppNumber;

    const musicalRoles = Array.isArray(body.musicalRoles)
      ? (body.musicalRoles as unknown[])
          .map(String)
          .filter((r: string) => ALLOWED_ROLES_SET.has(r))
      : [];

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (!whatsAppNumber) {
      return NextResponse.json(
        { error: "WhatsApp number is required." },
        { status: 400 }
      );
    }

    if (musicalRoles.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one musical role or instrument." },
        { status: 400 }
      );
    }

    const users = await getUsersCollection();
    const updated = await users.findOneAndUpdate(
      { _id: currentUser._id },
      {
        $set: {
          fullName,
          whatsAppNumber,
          phoneNumber,
          musicalRoles,
        },
      },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user: toPublicUser(updated) });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
