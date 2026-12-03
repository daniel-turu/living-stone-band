import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getUsersCollection } from "@/lib/mongodb";
import {
  createAuthSession,
  createPendingSession,
  deleteAuthSession,
  deletePendingSession,
} from "@/lib/session";
import { toPublicUser } from "@/lib/dto";

// Precomputed dummy hash to keep timing consistent when email does not exist
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6q8G8x7Z7N8fW5U3vW1R3vL8X/n9K2m";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const users = await getUsersCollection();
    const user = await users.findOne({ email });

    const passwordMatches = user
      ? await bcrypt.compare(password, user.passwordHash)
      : await bcrypt.compare(password, DUMMY_BCRYPT_HASH);

    if (!user || !passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.accountStatus === "pending_approval") {
      await deleteAuthSession();
      await createPendingSession(user._id);
      return NextResponse.json(
        {
          status: "pending_approval",
          error: "Your account is pending activation by a system administrator.",
        },
        { status: 403 }
      );
    }

    if (user.accountStatus === "rejected") {
      await deleteAuthSession();
      await deletePendingSession();
      return NextResponse.json(
        {
          status: "rejected",
          error:
            "Your account registration was not approved. Please contact the music director.",
        },
        { status: 403 }
      );
    }

    if (user.accountStatus === "inactive" || !user.isActive) {
      await deleteAuthSession();
      await deletePendingSession();
      return NextResponse.json(
        {
          status: "inactive",
          error:
            "This account is currently deactivated. Please contact an administrator.",
        },
        { status: 403 }
      );
    }

    await createAuthSession(user._id);

    return NextResponse.json({
      status: "active",
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
