import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireRole, handleApiError } from '@/lib/auth-guard';

export async function GET(req: NextRequest) {
  try {
    await requireRole(['owner', 'sales_staff']);

    const { searchParams } = new URL(req.url);
    const entityType = searchParams.get('entityType');
    const entityId = searchParams.get('entityId');
    const limit = Math.min(Number(searchParams.get('limit') ?? 100), 500);

    const events = await prisma.audit_events.findMany({
      where: {
        ...(entityType ? { entity_type: entityType } : {}),
        ...(entityId ? { entity_id: entityId } : {}),
      },
      orderBy: { created_at: 'desc' },
      take: limit,
    });

    return NextResponse.json({ events });
  } catch (err) {
    return handleApiError(err);
  }
}
//staff apni marzi ka action  lik k sakta hain 
export async function POST(req: NextRequest) {
  try {
    const staff = await requireRole(['owner', 'sales_staff']);
    const body = await req.json();

    const { action, entity_type, entity_id, details, metadata } = body;

    if (!action || !entity_type) {
      return NextResponse.json(
        { error: 'action and entity_type are required' },
        { status: 400 }
      );
    }

    const event = await prisma.audit_events.create({
      data: {
        actor_id: staff.id,
        action: String(action),
        entity_type: String(entity_type),
        entity_id: entity_id ? String(entity_id) : null,
        details: details ?? metadata ?? {},
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}