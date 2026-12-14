import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  getCurrentProfile,
  requireRole,
  handleApiError,
} from '@/lib/auth-guard';

export async function GET(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    const isStaff =
      profile?.role === 'owner' || profile?.role === 'sales_staff';
    const isOwner = profile?.role === 'owner';

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    const variantSelect = {
      id: true,
      variant_name: true,
      sku: true,
      model_code: true,
      specs: true,
      selling_price: true,
      ...(isStaff ? { low_stock_threshold: true } : {}),
      ...(isOwner ? { purchase_cost: true } : {}),
    };

    if (id) {
      const product = await prisma.products.findFirst({
        where: {
          id,
          ...(isStaff ? {} : { is_active: true }),
        },
        include: {
          categories: true,
          brands: true,
          variants: { select: variantSelect },
        },
      });

      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      return NextResponse.json({ product });
    }

    const products = await prisma.products.findMany({
      where: isStaff ? {} : { is_active: true },
      orderBy: { name: 'asc' },
      include: {
        categories: true,
        brands: true,
        variants: { select: variantSelect },
      },
    });

    return NextResponse.json({ products });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const owner = await requireRole(['owner']);
    const body = await req.json();

    const {
      name,
      description,
      model_number,
      warranty_info,
      price,
      category_id,
      brand_id,
      image_url,
      is_active = true,
      variants = [],
    } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Product name is required' },
        { status: 400 }
      );
    }

    const createdProduct = await prisma.$transaction(async (tx) => {
      const product = await tx.products.create({
        data: {
          name: name.trim(),
          description: description ?? null,
          model_number: model_number ?? null,
          warranty_info: warranty_info ?? null,
          price: price !== undefined && price !== null ? Number(price) : null,
          category_id: category_id ?? null,
          brand_id: brand_id ?? null,
          image_url: image_url ?? null,
          is_active: Boolean(is_active),
          updated_at: new Date(),
          variants:
            Array.isArray(variants) && variants.length > 0
              ? {
                //format every event into database format 
                  create: variants.map((v: Record<string, unknown>) => ({
                    variant_name: v.variant_name ? String(v.variant_name) : null,
                    sku: String(v.sku ?? ''),
                    model_code: v.model_code ? String(v.model_code) : null,
                    specs: (v.specs as object) ?? {},
                    selling_price: Number(v.selling_price ?? 0),
                    purchase_cost:
                      v.purchase_cost !== undefined && v.purchase_cost !== null
                        ? Number(v.purchase_cost)
                        : null,
                    low_stock_threshold:
                      v.low_stock_threshold !== undefined
                        ? Number(v.low_stock_threshold)
                        : 5,
                  })),
                }
              : undefined,
        },
        include: { variants: true },
      });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'PRODUCT_CREATED',
          entity_type: 'products',
          entity_id: product.id,
          details: {
            name: product.name,
            variant_count: product.variants.length,
          },
        },
      });

      return product;
    });

    return NextResponse.json({ product: createdProduct }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const owner = await requireRole(['owner']);
    const body = await req.json();
    const { id, variants, ...fields } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Product id is required' },
        { status: 400 }
      );
    }

    const updatedProduct = await prisma.$transaction(async (tx) => {
      await tx.products.update({
        where: { id },
        data: {
          ...(fields.name !== undefined ? { name: String(fields.name).trim() } : {}),
          ...(fields.description !== undefined ? { description: fields.description } : {}),
          ...(fields.model_number !== undefined ? { model_number: fields.model_number } : {}),
          ...(fields.warranty_info !== undefined ? { warranty_info: fields.warranty_info } : {}),
          ...(fields.price !== undefined
            ? { price: fields.price === null ? null : Number(fields.price) }
            : {}),
          ...(fields.category_id !== undefined ? { category_id: fields.category_id } : {}),
          ...(fields.brand_id !== undefined ? { brand_id: fields.brand_id } : {}),
          ...(fields.image_url !== undefined ? { image_url: fields.image_url } : {}),
          ...(fields.is_active !== undefined
            ? { is_active: Boolean(fields.is_active) }
            : {}),
          updated_at: new Date(),
        },
      });

      if (Array.isArray(variants)) {
        for (const v of variants) {
          if (v.id) {
            //current varient update 
            await tx.variants.update({
              where: { id: v.id },
              data: {
                ...(v.variant_name !== undefined ? { variant_name: v.variant_name } : {}),
                ...(v.sku !== undefined ? { sku: String(v.sku) } : {}),
                ...(v.model_code !== undefined ? { model_code: v.model_code } : {}),
                ...(v.specs !== undefined ? { specs: v.specs } : {}),
                ...(v.selling_price !== undefined
                  ? { selling_price: Number(v.selling_price) }
                  : {}),
                ...(v.purchase_cost !== undefined
                  ? { purchase_cost: Number(v.purchase_cost) }
                  : {}),
                ...(v.low_stock_threshold !== undefined
                  ? { low_stock_threshold: Number(v.low_stock_threshold) }
                  : {}),
              },
            });
          } else {
            //new varient 
            await tx.variants.create({
              data: {
                product_id: id,
                variant_name: v.variant_name ?? null,
                sku: String(v.sku ?? ''),
                model_code: v.model_code ?? null,
                specs: v.specs ?? {},
                selling_price: Number(v.selling_price ?? 0),
                purchase_cost:
                  v.purchase_cost !== undefined ? Number(v.purchase_cost) : null,
                low_stock_threshold:
                  v.low_stock_threshold !== undefined
                    ? Number(v.low_stock_threshold)
                    : 5,
              },
            });
          }
        }
      }

      const fullProduct = await tx.products.findUnique({
        where: { id },
        include: { variants: true },
      });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'PRODUCT_UPDATED',
          entity_type: 'products',
          entity_id: id,
          details: { updated_fields: Object.keys(fields) },
        },
      });

      return fullProduct;
    });

    return NextResponse.json({ product: updatedProduct });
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
        { error: 'Product id query param is required' },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.variants.deleteMany({ where: { product_id: id } });
      await tx.products.delete({ where: { id } });

      await tx.audit_events.create({
        data: {
          actor_id: owner.id,
          action: 'PRODUCT_DELETED',
          entity_type: 'products',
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