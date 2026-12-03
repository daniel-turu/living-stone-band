import { NextResponse } from "next/server";
import { getUsersCollection } from "@/lib/mongodb";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { OFFICIAL_ADMIN_EMAIL } from "@/lib/constants";

export async function GET() {
  try {
    const users = await getUsersCollection();
    const officialAdmin = await users.findOne({
      email: OFFICIAL_ADMIN_EMAIL.toLowerCase(),
      accountStatus: "active",
      isActive: true,
    });

    return NextResponse.json({
      needsSetup: !officialAdmin,
      cloudinaryEnabled: isCloudinaryConfigured(),
    });
  } catch (error) {
    console.error("Setup status check failed:", error);
    return NextResponse.json(
      { error: "Unable to connect to database." },
      { status: 500 }
    );
  }
}
