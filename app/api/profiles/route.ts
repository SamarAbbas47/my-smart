import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  getCurrentProfile,
  requireAuth,
  handleApiError,
} from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const listAll = searchParams.get('all') === 'true';

    const currentProfile = await getCurrentProfile();
    if (!currentProfile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only 'owner' can list all profiles
    if (listAll) {
      if (currentProfile.role !== 'owner') {
        return NextResponse.json(
          { error: 'Forbidden: Only owner can list all profiles' },
          { status: 403 }//403 mean ijazt nahi 
        );
      }

      const profiles = await prisma.profiles.findMany({
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          email: true,
          full_name: true,
          phone: true,
          role: true,
          preferred_language: true,
          email_verified_at: true,
          created_at: true,
        },
      });

      return NextResponse.json({ profiles });
    }

    // Lookup specific profile (self or owner)
    const targetId = searchParams.get('id') || currentProfile.id;
    if (targetId !== currentProfile.id && currentProfile.role !== 'owner') {
      return NextResponse.json(
        { error: 'Forbidden: Cannot view another user profile' },
        { status: 403 }
      );
    }

    const profile = await prisma.profiles.findUnique({
      where: { id: targetId },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        role: true,
        preferred_language: true,
        email_verified_at: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const currentUser = await requireAuth();
    const body = await req.json();

    const targetId = body.id ?? currentUser.id;

    // Self-profile update rule (unless owner is updating staff role)
    if (targetId !== currentUser.id && currentUser.role !== 'owner') {
      return NextResponse.json(
        { error: 'Forbidden: You can only update your own profile' },
        { status: 403 }
      );
    }

    // Prevent non-owners from escalating their own role
    const updateData: Record<string, unknown> = {};
    if (typeof body.full_name === 'string') updateData.full_name = body.full_name.trim();
    if (typeof body.phone === 'string') updateData.phone = body.phone.trim();
    if (typeof body.preferred_language === 'string') updateData.preferred_language = body.preferred_language;

    if (body.role !== undefined) {
      if (currentUser.role !== 'owner') {
        return NextResponse.json(
          { error: 'Forbidden: Only owner can modify roles' },
          { status: 403 }
        );
      }
      if (!['owner', 'sales_staff', 'customer'].includes(body.role)) {
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
      }
      updateData.role = body.role;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const profile = await tx.profiles.update({
        where: { id: targetId },
        data: updateData,
      });

      if (body.role !== undefined) {
        await tx.audit_events.create({
          data: {
            actor_id: currentUser.id,
            action: 'ROLE_CHANGED now ',
            entity_type: 'profiles',
            entity_id: targetId,
            details: { new_role: body.role },
          },
        });
      }

      return profile;
    });

    return NextResponse.json({
      profile: {
        id: updated.id,
        email: updated.email,
        full_name: updated.full_name,
        phone: updated.phone,
        role: updated.role,
        preferred_language: updated.preferred_language,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
