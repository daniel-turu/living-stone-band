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
    const docs = await users.find({}).sort({ registeredAt: -1 }).toArray();

    return NextResponse.json({
      users: docs.map(toPublicUser),
    });
  } catch (error) {
    console.error("Users fetch error:", error);
    return NextResponse.json(
      { error: "Failed to load team members." },
      { status: 500 }
    );
  }
}
