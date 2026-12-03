import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { getUsersCollection } from "@/lib/mongodb";
import { deleteAvatarByPublicId, uploadAvatarFile } from "@/lib/cloudinary";
import { toPublicUser } from "@/lib/dto";

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const uploaded = await uploadAvatarFile(file);
    const oldPublicId = currentUser.avatarPublicId;

    const users = await getUsersCollection();
    const updated = await users.findOneAndUpdate(
      { _id: currentUser._id },
      {
        $set: {
          avatarUrl: uploaded.url,
          avatarPublicId: uploaded.publicId,
        },
      },
      { returnDocument: "after" }
    );

    if (oldPublicId && oldPublicId !== uploaded.publicId) {
      await deleteAvatarByPublicId(oldPublicId);
    }

    return NextResponse.json({
      url: uploaded.url,
      user: updated ? toPublicUser(updated) : undefined,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to upload avatar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
