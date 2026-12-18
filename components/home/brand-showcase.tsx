"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface CatalogBrand {
  id: string;
  name: string;
  slug: string;
}

interface CatalogProduct {
  id: string;
  brand_id: string | null;
  name: string;
  description: string | null;
  image_url: string | null;
  categories: { name: string; slug: string } | null;
}

interface CatalogResponse {
  brands: CatalogBrand[];
  products: CatalogProduct[];
}

const fallbackImages = {
  airConditioner:
    "https://moderncenter.pk/wp-content/uploads/2026/04/W020250314482184504653_1200.webp",
  television:
    "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1200&q=80",
  refrigerator:
    "https://dealupstore.pk/wp-content/uploads/2026/10/9173-WB-ACCE-2.png",
  washingMachine:
    "https://cdn.shopify.com/s/files/1/0650/4359/5418/files/Samsung_Front_Load_Washing_Machine_WW90DG5U34ABFA.webp?v=1772822365",
} as const;

const preferredCategories: Record<string, string> = {
  dawlance: "refrigerator",
  gree: "air conditioner",
  haier: "washing machine",
  inverex: "air conditioner",
  orient: "led tv",
  pel: "refrigerator",
  samsung: "washing machine",
  tcl: "led tv",
};

function normalizeCategory(value: string) {
  return value.toLowerCase().replace(/[-_]+/g, " ").trim();
}

function getFallbackImage(product: CatalogProduct): string | null {
  const details =
    `${product.categories?.slug ?? ""} ${product.categories?.name ?? ""} ${product.name}`.toLowerCase();

  if (details.includes("air conditioner") || /\bac\b/.test(details)) {
    return fallbackImages.airConditioner;
  }
  if (
    details.includes("refrigerator") ||
    details.includes("fridge") ||
    details.includes("freezer")
  ) {
    return fallbackImages.refrigerator;
  }
  if (
    details.includes("washing") ||
    details.includes("washer") ||
    details.includes("laundry")
  ) {
    return fallbackImages.washingMachine;
  }
  if (
    details.includes("television") ||
    details.includes("tv") ||
    details.includes("led")
  ) {
    return fallbackImages.television;
  }
  return null;
}

export function BrandShowcase() {
  const [brands, setBrands] = useState<CatalogBrand[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBrands() {
      try {
        const response = await fetch("/api/catalog", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Could not load brands (${response.status}).`);
        }

        const data = (await response.json()) as CatalogResponse;
        if (!Array.isArray(data.brands) || !Array.isArray(data.products)) {
          throw new Error("The catalog did not return brand and product lists.");
        }

        setBrands(data.brands);
        setProducts(data.products);
        setError(null);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the brand collection."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadBrands();
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="brand-showcase-heading">
      <div className="mb-7 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Featured brands
        </p>
        <h2
          id="brand-showcase-heading"
          className="home-heading-motion mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Trusted names for every home.
        </h2>
        <p className="mt-2 leading-6 text-muted-foreground">
          Explore a featured product from each brand in our catalog.
        </p>
      </div>

      {loading && (
        <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          Loading brands from the catalog…
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-card p-5 text-sm"
        >
          <p className="font-medium">Brand collection is unavailable.</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
          <Link
            href="/catalog"
            className="mt-3 inline-block font-medium text-primary underline-offset-4 hover:underline"
          >
            Open the catalog
          </Link>
        </div>
      )}

      {!loading && !error && brands.length === 0 && (
        <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          No brands are available in the catalog yet.
        </p>
      )}

      {!loading && !error && brands.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {brands.map((brand, index) => {
              const brandProducts = products.filter(
                (product) => product.brand_id === brand.id
              );
              const preferredCategory = preferredCategories[brand.slug];
              const featuredProduct =
                brandProducts.find((product) => product.image_url) ??
                brandProducts.find(
                  (product) =>
                    normalizeCategory(product.categories?.name ?? "") ===
                    preferredCategory
                ) ??
                brandProducts.find((product) => getFallbackImage(product)) ??
                brandProducts[0];
              const image =
                featuredProduct?.image_url ??
                (featuredProduct ? getFallbackImage(featuredProduct) : null) ??
                fallbackImages.airConditioner;

              return (
                <article
                  key={brand.id}
                  style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}
                  className="service-reveal group overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted/40">
                    <Image
                      src={image}
                      alt={
                        featuredProduct
                          ? featuredProduct.image_url
                            ? `${brand.name} ${featuredProduct.name}`
                            : `${featuredProduct.name} - representative appliance image`
                          : `${brand.name} appliance`
                      }
                      width={720}
                      height={540}
                      unoptimized
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Brand {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">{brand.name}</h3>
                    {featuredProduct && (
                      <>
                        <p className="mt-2 line-clamp-2 text-sm font-medium">
                          {featuredProduct.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {featuredProduct.description ??
                            `Explore ${brand.name} products in our catalog.`}
                        </p>
                      </>
                    )}
                    <Link
                      href="/catalog"
                      className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Explore {brand.name}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Product photos are representative where a brand-specific catalog
            image is not available.
          </p>
        </>
      )}
    </section>
  );
}
