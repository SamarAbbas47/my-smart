import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  requireAuth,
  requireRole,
  handleApiError,
} from '@/lib/auth-guard';

const OUTBOUND_TYPES = new Set(['OUT', 'SALE', 'DAMAGE', 'ADJUSTMENT_SUB']);

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
//only logged in user can view this 
    const { searchParams } = new URL(req.url);
    const variantId = searchParams.get('variantId');
    const now = new Date();

    const [movements, reservations, variants, movementSums, reservationSums] =
      await Promise.all([
        prisma.inventory_movements.findMany({
          where: variantId ? { variant_id: variantId } : {},
          orderBy: { created_at: 'desc' },
          take: 200,
          include: {
            variants: {
              select: {
                id: true,
                variant_name: true,
                sku: true,
                model_code: true,
                products: { select: { id: true, name: true } },
              },
            },
          },
        }),
        //akri reservations jo expire nahi hoi 
        prisma.stock_reservations.findMany({
          where: {
            ...(variantId ? { variant_id: variantId } : {}),
            status: 'active',
            OR: [{ expires_at: null }, { expires_at: { gt: now } }],
          },
          orderBy: { created_at: 'desc' },
        }),
        prisma.variants.findMany({
          where: variantId ? { id: variantId } : {},
          select: {
            id: true,
            variant_name: true,
            sku: true,
            model_code: true,
            low_stock_threshold: true,
            products: { select: { id: true, name: true } },
          },
        }),
        prisma.inventory_movements.groupBy({
          by: ['variant_id'],
          where: variantId ? { variant_id: variantId } : {},
          _sum: { qty_delta: true },
        }),
        prisma.stock_reservations.groupBy({
          by: ['variant_id'],
          where: {
            ...(variantId ? { variant_id: variantId } : {}),
            status: 'active',
            OR: [{ expires_at: null }, { expires_at: { gt: now } }],
          },
          _sum: { quantity: true },
        }),
      ]);

    const physicalMap = new Map<string, number>(
      movementSums.map((row) => [row.variant_id, row._sum?.qty_delta ?? 0])
    );
    const reservedMap = new Map<string, number>(
      reservationSums.map((row) => [row.variant_id, row._sum?.quantity ?? 0])
    );

    const stock_levels = variants.map((v) => {
      const physical_stock = physicalMap.get(v.id) ?? 0;
      const reserved_stock = reservedMap.get(v.id) ?? 0;
      const available_stock = physical_stock - reserved_stock;
      const threshold = v.low_stock_threshold ?? 0;

      return {
        variant_id: v.id,
        variant_name: v.variant_name,
        sku: v.sku,
        model_code: v.model_code,
        product_name: v.products?.name ?? null,
        low_stock_threshold: threshold,
        physical_stock,
        reserved_stock,
        available_stock,
        is_low_stock: available_stock <= threshold,
      };
    });

    return NextResponse.json({
      stock_levels,
      movements,
      reservations,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const staff = await requireRole(['owner', 'sales_staff']);
    const body = await req.json();

    const {
      variant_id,
      movement_type,
      qty_delta,
      quantity,
      unit_cost,
      reference_id,
      note,
    } = body;

    const rawDelta = typeof qty_delta === 'number' ? qty_delta : Number(quantity);
    if (!variant_id || !movement_type || !Number.isFinite(rawDelta) || rawDelta === 0) {
      return NextResponse.json(
        { error: 'variant_id, movement_type, and non-zero qty_delta or quantity  are required' },
        { status: 400 }
      );
    }

    const normalizedType = String(movement_type).toUpperCase();
    const signedDelta = OUTBOUND_TYPES.has(normalizedType)
      ? -Math.abs(rawDelta)
      : rawDelta;

    const result = await prisma.$transaction(async (tx) => {
      const movement = await tx.inventory_movements.create({
        data: {
          variant_id,
          movement_type: normalizedType,
          qty_delta: Math.trunc(signedDelta),//remove decimal 
          unit_cost:
            unit_cost !== undefined && unit_cost !== null ? Number(unit_cost) : null,
          reference_id: reference_id ?? null,
          created_by: staff.id,
        },
      });

      await tx.audit_events.create({
        data: {
          actor_id: staff.id,
          action: 'INVENTORY_MOVEMENT_RECORDED',
          entity_type: 'inventory_movements',
          entity_id: movement.id,
          details: {
            variant_id,
            movement_type: normalizedType,
            qty_delta: movement.qty_delta,
            unit_cost: unit_cost ?? null,
            note: note ?? null,
          },
        },
      });

      return movement;
    });

    return NextResponse.json({ movement: result }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const owner = await requireRole(['owner']);
    const body = await req.json();
    const { id, qty_delta, unit_cost, movement_type } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Movement id is required' },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const movement = await tx.inventory_movements.update({
        where: { id },
        data: {
          ...(qty_delta !== undefined ? { qty_delta: Math.trunc(Number(qty_delta)) } : {}),
          ...(unit_cost !== undefined
            ? { unit_cost: unit_cost === null ? null : Number(unit_cost) }
            : {}),
          ...(movement_type !== undefined
            ? { movement_type: String(movement_type).toUpperCase() }
            : {}),
        },
      });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'INVENTORY_MOVEMENT_UPDATED',
          entity_type: 'inventory_movements',
          entity_id: id,
          details: { qty_delta, unit_cost, movement_type },
        },
      });

      return movement;
    });

    return NextResponse.json({ movement: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const owner = await requireRole(['owner']);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Movement id query param is required' },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.inventory_movements.delete({ where: { id } });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'INVENTORY_MOVEMENT_DELETED',
          entity_type: 'inventory_movements',
          entity_id: id,
          details: {},
        },
      });
    });

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}