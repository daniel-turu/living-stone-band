import { NextResponse } from "next/server";
import {
  createAuthSession,
  deletePendingSession,
  getPendingSessionUser,
} from "@/lib/session";
import { toPublicUser } from "@/lib/dto";

export async function GET() {
  try {
    const user = await getPendingSessionUser();
    if (!user) {
      return NextResponse.json({ status: "unknown", user: null }, { status: 401 });
    }

    if (user.accountStatus === "active" && user.isActive) {
      await deletePendingSession();
      await createAuthSession(user._id);
      return NextResponse.json({
        status: "active",
        user: toPublicUser(user),
      });
    }

    if (user.accountStatus === "rejected" || user.accountStatus === "inactive") {
      await deletePendingSession();
      return NextResponse.json({
        status: user.accountStatus,
        user: null,
      });
    }

    return NextResponse.json({
      status: "pending_approval",
      user: {
        id: user._id.toHexString(),
        fullName: user.fullName,
        whatsAppNumber: user.whatsAppNumber,
        musicalRoles: user.musicalRoles,
        avatarUrl: user.avatarUrl,
        accountStatus: user.accountStatus,
      },
    });
  } catch (error) {
    console.error("Pending status check error:", error);
    return NextResponse.json(
      { error: "Unable to check approval status." },
      { status: 500 }
    );
  }
}
