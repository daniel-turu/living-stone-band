import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser, revokeAllUserSessions } from "@/lib/session";
import { getUsersCollection } from "@/lib/mongodb";
import { deleteAvatarByPublicId } from "@/lib/cloudinary";
import { toPublicUser } from "@/lib/dto";
import { MUSICAL_ROLES, OFFICIAL_ADMIN_EMAIL } from "@/lib/constants";
import { SystemRole } from "@/types";

const ALLOWED_SYSTEM_ROLES = new Set<SystemRole>(["admin", "leader", "member"]);
const ALLOWED_MUSICAL_ROLES = new Set<string>(MUSICAL_ROLES);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getAuthenticatedUser();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (actor.systemRole !== "admin" && actor.systemRole !== "leader") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    const targetId = new ObjectId(id);
    const body = await request.json();
    const action = typeof body.action === "string" ? body.action : "";

    const users = await getUsersCollection();
    const target = await users.findOne({ _id: targetId });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const targetIsOfficialAdmin =
      target.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase();

    if (action === "approve") {
      const requestedRole = body.systemRole as SystemRole;
      const hasAdminAccess =
        typeof body.hasAdminAccess === "boolean"
          ? body.hasAdminAccess
          : requestedRole === "admin";
      const isBandLeader =
        typeof body.isBandLeader === "boolean"
          ? body.isBandLeader
          : requestedRole === "leader";

      if (hasAdminAccess && actor.systemRole !== "admin") {
        return NextResponse.json(
          { error: "Only a System Admin can grant the Admin role." },
          { status: 403 }
        );
      }

      const rawMusicalRoles = Array.isArray(body.musicalRoles)
        ? (body.musicalRoles as unknown[])
            .map(String)
            .filter((r: string) => ALLOWED_MUSICAL_ROLES.has(r))
        : [];
      const assignedMusicalRoles =
        rawMusicalRoles.length > 0 ? rawMusicalRoles : target.musicalRoles;

      const finalRole: SystemRole =
        targetIsOfficialAdmin || hasAdminAccess
          ? "admin"
          : isBandLeader
            ? "leader"
            : "member";
      const rawLeaderTitle =
        typeof body.leaderTitle === "string" ? body.leaderTitle.trim().slice(0, 60) : "";

      const updated = await users.findOneAndUpdate(
        { _id: targetId },
        {
          $set: {
            accountStatus: "active",
            isActive: true,
            systemRole: finalRole,
            isBandLeader,
            musicalRoles: assignedMusicalRoles,
            approvedAt: new Date().toISOString(),
            approvedBy: actor._id.toHexString(),
            ...(isBandLeader
              ? { leaderTitle: rawLeaderTitle || "Band Leader" }
              : {}),
          },
          ...(!isBandLeader ? { $unset: { leaderTitle: "" } } : {}),
        },
        { returnDocument: "after" }
      );

      return NextResponse.json({
        user: updated ? toPublicUser(updated) : null,
      });
    }

    if (action === "updateRole") {
      if (actor.systemRole !== "admin") {
        return NextResponse.json(
          { error: "Only a System Admin can change member system roles." },
          { status: 403 }
        );
      }

      const requestedRole = body.systemRole as SystemRole | undefined;
      if (requestedRole && !ALLOWED_SYSTEM_ROLES.has(requestedRole)) {
        return NextResponse.json({ error: "Invalid system role." }, { status: 400 });
      }

      const hasAdminAccess =
        typeof body.hasAdminAccess === "boolean"
          ? body.hasAdminAccess
          : requestedRole === "admin";
      const isBandLeader =
        typeof body.isBandLeader === "boolean"
          ? body.isBandLeader
          : requestedRole === "leader";

      if (targetIsOfficialAdmin && !hasAdminAccess) {
        return NextResponse.json(
          { error: "The Official Admin cannot be demoted." },
          { status: 400 }
        );
      }

      if (targetId.equals(actor._id) && !hasAdminAccess) {
        return NextResponse.json(
          { error: "You cannot remove Admin access from your own account." },
          { status: 400 }
        );
      }

      const finalRole: SystemRole =
        targetIsOfficialAdmin || hasAdminAccess
          ? "admin"
          : isBandLeader
            ? "leader"
            : "member";
      const rawLeaderTitle =
        typeof body.leaderTitle === "string" ? body.leaderTitle.trim().slice(0, 60) : "";

      const updated = await users.findOneAndUpdate(
        { _id: targetId },
        {
          $set: {
            systemRole: finalRole,
            isBandLeader,
            ...(isBandLeader
              ? { leaderTitle: rawLeaderTitle || "Band Leader" }
              : {}),
          },
          ...(!isBandLeader ? { $unset: { leaderTitle: "" } } : {}),
        },
        { returnDocument: "after" }
      );

      return NextResponse.json({
        user: updated ? toPublicUser(updated) : null,
      });
    }

    if (action === "reject") {
      if (targetIsOfficialAdmin) {
        return NextResponse.json(
          { error: "The Official Admin account cannot be rejected." },
          { status: 400 }
        );
      }

      if (targetId.equals(actor._id)) {
        return NextResponse.json(
          { error: "You cannot reject your own account." },
          { status: 400 }
        );
      }

      if (target.systemRole === "admin" && actor.systemRole !== "admin") {
        return NextResponse.json(
          { error: "Only a System Admin can modify another Admin." },
          { status: 403 }
        );
      }

      const updated = await users.findOneAndUpdate(
        { _id: targetId },
        {
          $set: {
            accountStatus: "rejected",
            isActive: false,
          },
        },
        { returnDocument: "after" }
      );

      await revokeAllUserSessions(targetId);

      return NextResponse.json({
        user: updated ? toPublicUser(updated) : null,
      });
    }

    if (action === "toggleStatus") {
      if (targetIsOfficialAdmin) {
        return NextResponse.json(
          { error: "The Official Admin account cannot be deactivated." },
          { status: 400 }
        );
      }

      if (targetId.equals(actor._id)) {
        return NextResponse.json(
          { error: "You cannot deactivate your own account." },
          { status: 400 }
        );
      }

      if (target.systemRole === "admin" && actor.systemRole !== "admin") {
        return NextResponse.json(
          { error: "Only a System Admin can modify another Admin." },
          { status: 403 }
        );
      }

      const newActive = !target.isActive;
      const updated = await users.findOneAndUpdate(
        { _id: targetId },
        {
          $set: {
            isActive: newActive,
            accountStatus: newActive ? "active" : "inactive",
          },
        },
        { returnDocument: "after" }
      );

      if (!newActive) {
        await revokeAllUserSessions(targetId);
      }

      return NextResponse.json({
        user: updated ? toPublicUser(updated) : null,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (error) {
    console.error("Admin user update error:", error);
    return NextResponse.json(
      { error: "Failed to update user." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getAuthenticatedUser();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const actorIsOfficialAdmin =
      actor.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase();
    if (!actorIsOfficialAdmin) {
      return NextResponse.json(
        { error: "Only the Official Admin can delete member accounts." },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    const targetId = new ObjectId(id);
    const users = await getUsersCollection();
    const target = await users.findOne({ _id: targetId });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (
      targetId.equals(actor._id) ||
      target.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "The Official Admin account cannot be deleted." },
        { status: 400 }
      );
    }

    await revokeAllUserSessions(targetId);
    if (target.avatarPublicId) {
      await deleteAvatarByPublicId(target.avatarPublicId);
    }
    await users.deleteOne({ _id: targetId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin user delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete user account." },
      { status: 500 }
    );
  }
}
