import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { handleApiError } from '@/lib/auth-guard';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId');
    const brandId = searchParams.get('brandId');
    const search = searchParams.get('q')?.trim();

    const [categories, brands, products] = await Promise.all([
      prisma.categories.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),
      prisma.brands.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,//url wala name 
        },
      }),
      prisma.products.findMany({
        where: {
          is_active: true,
          ...(categoryId ? { category_id: categoryId } : {}),
          ...(brandId ? { brand_id: brandId } : {}),
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { description: { contains: search, mode: 'insensitive' } },
                  { model_number: { contains: search, mode: 'insensitive' } },
                  {
                    variants: {
                      some: {
                        OR: [
                          { sku: { contains: search, mode: 'insensitive' } },
                          { model_code: { contains: search, mode: 'insensitive' } },
                          { variant_name: { contains: search, mode: 'insensitive' } },
                        ],
                      },
                    },
                  },
                ],
              }
            : {}),
        },
        orderBy: { name: 'asc' },
        select: {//elect use becauese purchase costjesi fields public ko nahijati 
          id: true,
          category_id: true,
          brand_id: true,
          name: true,
          description: true,
          model_number: true,
          warranty_info: true,
          price: true,
          image_url: true,
          is_active: true,
          updated_at: true,
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          brands: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          variants: {
            select: {
              id: true,
              variant_name: true,
              sku: true,
              model_code: true,
              specs: true,
              selling_price: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      categories,
      brands,
      products,
    });
  } catch (err) {
    return handleApiError(err);
  }
}