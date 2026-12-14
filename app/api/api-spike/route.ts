import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireRole, handleApiError } from '@/lib/auth-guard';

export async function GET() {
  try {
    const staff = await requireRole(['owner', 'sales_staff']);
    const t0 = performance.now();

    const [productCount, variantCount, categoryCount, recentAudit] =
      await prisma.$transaction([
        prisma.products.count(),
        prisma.variants.count(),
        prisma.categories.count(),
        prisma.audit_events.findMany({
          take: 5,
          orderBy: { created_at: 'desc' },
        }),
      ]);
//decimAL tak round 
    const durationMs = Math.round((performance.now() - t0) * 100) / 100;

    return NextResponse.json({
      ok: true,
      actor: { id: staff.id, role: staff.role },
      metrics: {
        durationMs,
        counts: {
          products: productCount,
          variants: variantCount,
          categories: categoryCount,
        },
      },
      recentAudit,
    });
  } catch (err) {
    return handleApiError(err);
  }
}