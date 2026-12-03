import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { getUsersCollection } from "@/lib/mongodb";
import { toPublicUser } from "@/lib/dto";

export async function GET() {
  try {
    const actor = await getAuthenticatedUser();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (actor.systemRole !== "admin" && actor.systemRole !== "leader") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const users = await getUsersCollection();
    const pendingDocs = await users
      .find({ accountStatus: "pending_approval" })
      .sort({ registeredAt: -1 })
      .toArray();

    return NextResponse.json({
      users: pendingDocs.map(toPublicUser),
    });
  } catch (error) {
    console.error("Pending users fetch error:", error);
    return NextResponse.json(
      { error: "Failed to load pending approvals." },
      { status: 500 }
    );
  }
}
