import { NextResponse } from "next/server";
import { deleteAuthSession, deletePendingSession } from "@/lib/session";

export async function POST() {
  try {
    await deleteAuthSession();
    await deletePendingSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ success: true });
  }
}
