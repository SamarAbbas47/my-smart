import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import {
  getCurrentProfile,
  requireAuth,
  requireRole,
  handleApiError,
} from '@/lib/auth-guard';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource') ?? 'all';
    const status = searchParams.get('status')?.trim();
    const search = searchParams.get('search')?.trim();

    const policies =
      resource === 'policies' || resource === 'all'
        ? await prisma.store_policies.findMany({
            orderBy: { updated_at: 'desc' },
          })
        : [];

    if (resource === 'policies') {
      return NextResponse.json({ policies });
    }

    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({
        policies,
        orders: [],
        installment_plans: [],
      });
    }

    const isStaff =
      profile.role === 'owner' || profile.role === 'sales_staff';

    if (!isStaff && !profile.phone) {
      return NextResponse.json({
        policies,
        orders: [],
        installment_plans: [],
      });
    }

    const customerPhoneFilter: Prisma.ordersWhereInput = isStaff
      ? {}
      : { customer_phone: profile.phone! };

    const statusFilter: Prisma.ordersWhereInput =
      status && status !== 'all' ? { status } : {};

    const searchFilter: Prisma.ordersWhereInput = search
      ? {
          OR: [
            { order_number: { contains: search, mode: 'insensitive' } },
            { customer_name: { contains: search, mode: 'insensitive' } },
            { customer_phone: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [orders, installment_plans] = await Promise.all([
      prisma.orders.findMany({
        where: {
          AND: [customerPhoneFilter, statusFilter, searchFilter],
        },
        orderBy: { serial_no: 'desc' },
        include: {
          order_items: {
            include: {
              variants: {
                select: {
                  id: true,
                  variant_name: true,
                  sku: true,
                  model_code: true,
                  selling_price: true,
                  products: { select: { id: true, name: true, model_number: true } },
                },
              },
            },
          },
          installment_plans: true,
        },
      }),
      prisma.installment_plans.findMany({
        where: isStaff ? {} : { customer_phone: profile.phone! },
        orderBy: { created_at: 'desc' },
      }),
    ]);

    return NextResponse.json({
      policies,
      orders,
      installment_plans,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type } = body;

    if (type === 'policy') {
      const owner = await requireRole(['owner']);
      const { key, title_en, title_ur, content_en, content_ur } = body;

      if (!key || !title_en || !content_en) {
        return NextResponse.json(
          { error: 'key, title_en, and content_en are required please enter data' },
          { status: 400 }
        );
      }

      const policy = await prisma.$transaction(async (tx) => {
        const created = await tx.store_policies.create({
          data: {
            key: String(key).trim(),
            title_en: String(title_en).trim(),
            title_ur: title_ur ? String(title_ur).trim() : null,
            content_en: String(content_en),
            content_ur: content_ur ? String(content_ur) : null,
            updated_at: new Date(),
          },
        });

        await tx.audit_events.create({
          data: {
            actor_id: owner.id,
            action: 'STORE_POLICY_CREATED',
            entity_type: 'store_policies',
            entity_id: created.id,
            details: { key: created.key, title_en: created.title_en },
          },
        });

        return created;
      });

      return NextResponse.json({ policy }, { status: 201 });
    }

    // Create order
    const user = await requireAuth();
    const {
      order_number,
      customer_name,
      customer_phone,
      channel = 'web',
      payment_method = 'cash',
      items,
      installment_plan,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Order must include at least one item' },
        { status: 400 }
      );
    }

    const resolvedName =
      String(customer_name ?? user.full_name ?? '').trim() || 'Customer';
    const resolvedPhone =
      String(customer_phone ?? user.phone ?? '').trim();

    if (!resolvedPhone) {
      return NextResponse.json(
        { error: 'Customer phone number is required to place an order.' },
        { status: 400 }
      );
    }

    const resolvedChannel = String(channel ?? '').trim() || 'web';
    const resolvedPaymentMethod = String(payment_method ?? '').trim() || 'cash';

    const order = await prisma.$transaction(async (tx) => {
      const normalizedItems = await Promise.all(
        items.map(
          async (item: {
            variant_id?: string;
            model_code?: string;
            color?: string;
            quantity: number;
            unit_price?: number;
            unit_cost?: number;
          }) => {
            const identifier = String(
              item.variant_id || item.model_code || ''
            ).trim();
            const color = item.color ? String(item.color).trim() : '';

            if (!identifier) {
              throw new Error('Item must include variant_id or model_code');
            }

            let variant = null;

            if (UUID_REGEX.test(identifier)) {
              variant = await tx.variants.findUnique({
                where: { id: identifier },
              });
            } else {
              const modelMatchCondition = {
                OR: [
                  { model_code: { equals: identifier, mode: 'insensitive' as const } },
                  { sku: { equals: identifier, mode: 'insensitive' as const } },
                  {
                    products: {
                      model_number: { equals: identifier, mode: 'insensitive' as const },
                    },
                  },
                ],
              };

              if (color && color.toLowerCase() !== 'standard') {
                variant = await tx.variants.findFirst({
                  where: {
                    AND: [
                      modelMatchCondition,
                      {
                        OR: [
                          { variant_name: { equals: color, mode: 'insensitive' } },
                          { variant_name: { contains: color, mode: 'insensitive' } },
                        ],
                      },
                    ],
                  },
                });
              }

              if (!variant) {
                variant = await tx.variants.findFirst({
                  where: modelMatchCondition,
                });
              }
            }

            if (!variant) {
              throw new Error(
                `Product variant not found for model/id: "${identifier}"${
                  color ? ` (Color: ${color})` : ''
                }`
              );
            }

            const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));

            const dbSellingPrice = Number(variant.selling_price);
            const price =
              dbSellingPrice > 0
                ? dbSellingPrice
                : Number(item.unit_price ?? 0);

            const cost =
              item.unit_cost !== undefined && item.unit_cost !== null
                ? Number(item.unit_cost)
                : variant.purchase_cost !== null
                ? Number(variant.purchase_cost)
                : 0;

            return {
              variant_id: variant.id,
              quantity: qty,
              unit_price: price,
              unit_cost: cost,
              line_total: qty * price,
            };
          }
        )
      );

      const totalAmount = normalizedItems.reduce(
        (sum, item) => sum + item.line_total,
        0
      );

      const generatedOrderNo =
        order_number || `SE-${Date.now().toString().slice(-6)}`;

      const createdOrder = await tx.orders.create({
        data: {
          order_number: generatedOrderNo,
          customer_name: resolvedName,
          customer_phone: resolvedPhone,
          channel: resolvedChannel,
          payment_method: resolvedPaymentMethod,
          status: 'pending',
          total_amount: totalAmount,
          order_items: {
            create: normalizedItems,
          },
        },
        include: { order_items: true },
      });

      await tx.inventory_movements.createMany({
        data: normalizedItems.map((item) => ({
          variant_id: item.variant_id,
          movement_type: 'sale',
          qty_delta: -Math.abs(item.quantity),
          unit_cost: item.unit_cost,
          reference_id: createdOrder.id,
          created_by: user.id,
        })),
      });

      let createdPlan = null;
      if (installment_plan) {
        createdPlan = await tx.installment_plans.create({
          data: {
            order_id: createdOrder.id,
            customer_name: installment_plan.customer_name || resolvedName,
            customer_cnic: String(installment_plan.customer_cnic ?? ''),
            customer_phone: installment_plan.customer_phone || resolvedPhone,
            total_payable: Number(installment_plan.total_payable ?? totalAmount),
            down_payment: Number(installment_plan.down_payment ?? 0),
            monthly_installment: Number(installment_plan.monthly_installment),
            tenure_months: Number(installment_plan.tenure_months),
            installments_paid: Number(installment_plan.installments_paid ?? 0),
            next_due_date: installment_plan.next_due_date
              ? new Date(installment_plan.next_due_date)
              : null,
            status: 'active',
          },
        });
      }

      await tx.audit_events.create({
        data: {
          actor_id: user.id,
          action: 'ORDER_CREATED',
          entity_type: 'orders',
          entity_id: createdOrder.id,
          details: {
            order_number: createdOrder.order_number,
            total_amount: totalAmount,
            has_installment_plan: Boolean(createdPlan),
          },
        },
      });

      return { ...createdOrder, installment_plan: createdPlan };
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes('Product variant not found')) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, id } = body;

    if (!id) {
      return NextResponse.json({ error: 'id is required for update' }, { status: 400 });
    }

    if (type === 'policy') {
      const owner = await requireRole(['owner']);

      const updated = await prisma.$transaction(async (tx) => {
        const policy = await tx.store_policies.update({
          where: { id },
          data: {
            ...(body.key !== undefined ? { key: String(body.key) } : {}),
            ...(body.title_en !== undefined ? { title_en: String(body.title_en) } : {}),
            ...(body.title_ur !== undefined ? { title_ur: body.title_ur } : {}),
            ...(body.content_en !== undefined ? { content_en: String(body.content_en) } : {}),
            ...(body.content_ur !== undefined ? { content_ur: body.content_ur } : {}),
            updated_at: new Date(),
          },
        });

        await tx.audit_events.create({
          data: {
            actor_id: owner.id,
            action: 'STORE_POLICY_UPDATED',
            entity_type: 'store_policies',
            entity_id: id,
            details: { key: policy.key },
          },
        });

        return policy;
      });

      return NextResponse.json({ policy: updated });
    }

    if (type === 'installment_plan') {
      const staff = await requireRole(['owner', 'sales_staff']);

      const updatedPlan = await prisma.$transaction(async (tx) => {
        const plan = await tx.installment_plans.update({
          where: { id },
          data: {
            ...(body.installments_paid !== undefined
              ? { installments_paid: Number(body.installments_paid) }
              : {}),
            ...(body.next_due_date !== undefined
              ? {
                  next_due_date: body.next_due_date
                    ? new Date(body.next_due_date)
                    : null,
                }
              : {}),
            ...(body.status !== undefined ? { status: String(body.status) } : {}),
          },
        });

        await tx.audit_events.create({
          data: {
            actor_id: staff.id,
            action: 'INSTALLMENT_PLAN_UPDATED',
            entity_type: 'installment_plans',
            entity_id: id,
            details: {
              installments_paid: plan.installments_paid,
              status: plan.status,
            },
          },
        });

        return plan;
      });

      return NextResponse.json({ installment_plan: updatedPlan });
    }

    const staff = await requireRole(['owner', 'sales_staff']);

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.orders.update({
        where: { id },
        data: {
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.payment_method !== undefined
            ? { payment_method: String(body.payment_method) }
            : {}),
        },
      });

      if (body.status === 'cancelled') {
        const existingDeductions = await tx.inventory_movements.findMany({
          where: { reference_id: id, movement_type: 'sale' },
        });
        const alreadyRestored = await tx.inventory_movements.findFirst({
          where: { reference_id: id, movement_type: 'order_cancelled' },
        });

        if (existingDeductions.length > 0 && !alreadyRestored) {
          await tx.inventory_movements.createMany({
            data: existingDeductions.map((m) => ({
              variant_id: m.variant_id,
              movement_type: 'order_cancelled',
              qty_delta: Math.abs(m.qty_delta),
              unit_cost: m.unit_cost,
              reference_id: id,
              created_by: staff.id,
            })),
          });
        }
      }

      await tx.audit_events.create({
        data: {
          actor_id: staff.id,
          action: 'ORDER_UPDATED',
          entity_type: 'orders',
          entity_id: id,
          details: { status: order.status },
        },
      });

      return order;
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const owner = await requireRole(['owner']);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'policy';
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'id query param is required' },
        { status: 400 }
      );
    }

    if (type === 'policy') {
      await prisma.$transaction(async (tx) => {
        await tx.store_policies.delete({ where: { id } });
        await tx.audit_events.create({
          data: {
            actor_id: owner.id,
            action: 'STORE_POLICY_DELETED',
            entity_type: 'store_policies',
            entity_id: id,
            details: {},
          },
        });
      });

      return NextResponse.json({ deleted: true, id });
    }

    await prisma.$transaction(async (tx) => {
      await tx.inventory_movements.deleteMany({ where: { reference_id: id } });
      await tx.installment_plans.deleteMany({ where: { order_id: id } });
      await tx.order_items.deleteMany({ where: { order_id: id } });
      await tx.orders.delete({ where: { id } });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'ORDER_DELETED',
          entity_type: 'orders',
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