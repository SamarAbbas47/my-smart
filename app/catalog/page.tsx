'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Search,
  SlidersHorizontal,
  X,
  ShieldCheck,
  Package,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  Layers,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// --- Types matching GET /api/products response ---

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface BrandItem {
  id: string;
  name: string;
  slug: string;
}

interface ProductVariant {
  id: string;
  variant_name: string | null;
  sku: string | null;
  model_code: string | null;
  specs: Record<string, unknown> | string | null;
  selling_price: number | string | null;
}

interface ProductItem {
  id: string;
  category_id: string | null;
  brand_id: string | null;
  name: string;
  description: string | null;
  model_number: string | null;
  warranty_info: string | null;
  price: number | string | null;
  image_url: string | null;
  is_active: boolean;
  updated_at: string;
  categories: CategoryItem | null;
  brands: BrandItem | null;
  variants: ProductVariant[];
}

interface CatalogApiResponse {
  categories: CategoryItem[];
  brands: BrandItem[];
  products: ProductItem[];
}

type SortOption = 'name-asc' | 'price-asc' | 'price-desc' | 'newest';

const ITEMS_PER_PAGE = 6;

const APPLIANCE_FALLBACK_IMAGES: Record<string, string> = {
  ac: 'https://moderncenter.pk/wp-content/uploads/2026/04/W020250314482184504653_1200.webp',
  tv: 'https://s3.infra.brandquad.io/accounts-media/SHRP/DAM/origin/e2427a84-85a4-11f1-9749-76d46a097653.jpg',
  fridge: 'https://dealupstore.pk/wp-content/uploads/2026/10/9173-WB-ACCE-2.png',
  washer:
    'https://cdn.shopify.com/s/files/1/0650/4359/5418/files/Samsung_Front_Load_Washing_Machine_WW90DG5U34ABFA.webp?v=1772822365',
};

// --- Helpers ---

function toNumber(val: number | string | null | undefined): number {
  if (val === null || val === undefined) return 0;
  const num = typeof val === 'string' ? parseFloat(val) : Number(val);
  return Number.isFinite(num) ? num : 0;
}

function getEffectivePrice(
  product: ProductItem,
  selectedVariant?: ProductVariant | null
): number {
  if (
    selectedVariant &&
    selectedVariant.selling_price !== null &&
    selectedVariant.selling_price !== undefined
  ) {
    const vPrice = toNumber(selectedVariant.selling_price);
    if (vPrice > 0) return vPrice;
  }
  const basePrice = toNumber(product.price);
  if (basePrice > 0) return basePrice;

  const variantPrices = product.variants
    .map((v) => toNumber(v.selling_price))
    .filter((n) => n > 0);

  return variantPrices.length > 0 ? Math.min(...variantPrices) : 0;
}

function formatPKR(amount: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getFallbackImage(product: ProductItem): string | null {
  const haystack = `${product.categories?.slug ?? ''} ${product.categories?.name ?? ''} ${product.name}`.toLowerCase();
  if (haystack.includes('ac') || haystack.includes('air') || haystack.includes('inverter')) {
    return APPLIANCE_FALLBACK_IMAGES.ac;
  }
  if (haystack.includes('tv') || haystack.includes('led') || haystack.includes('smart')) {
    return APPLIANCE_FALLBACK_IMAGES.tv;
  }
  if (haystack.includes('fridge') || haystack.includes('refrigerator') || haystack.includes('freezer')) {
    return APPLIANCE_FALLBACK_IMAGES.fridge;
  }
  if (haystack.includes('wash') || haystack.includes('laundry')) {
    return APPLIANCE_FALLBACK_IMAGES.washer;
  }
  return null;
}

function renderSpecsEntries(
  specs: ProductVariant['specs']
): Array<[string, string]> {
  if (!specs) return [];
  if (typeof specs === 'string') {
    return [['Specifications', specs]];
  }
  if (typeof specs === 'object' && !Array.isArray(specs)) {
    return Object.entries(specs).map(([k, v]) => [
      k.replace(/_/g, ' '),
      typeof v === 'object' ? JSON.stringify(v) : String(v),
    ]);
  }
  return [];
}

function getPageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push('ellipsis');

  pages.push(totalPages);
  return pages;
}

// --- Filter Sidebar Content (reused in Desktop & Mobile Sheet) ---

interface FilterPanelProps {
  categories: CategoryItem[];
  brands: BrandItem[];
  selectedCategoryId: string;
  selectedBrandId: string;
  onSelectCategory: (id: string) => void;
  onSelectBrand: (id: string) => void;
  onResetFilters: () => void;
  activeFilterCount: number;
}

function FilterPanel({
  categories,
  brands,
  selectedCategoryId,
  selectedBrandId,
  onSelectCategory,
  onSelectBrand,
  onResetFilters,
  activeFilterCount,
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Filters
          </h2>
          {activeFilterCount > 0 && (
            <Badge
              variant="secondary"
              className="rounded-full px-2 py-0.5 text-xs"
            >
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1 h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>

      <Separator />

      {/* Categories */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Categories
        </label>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              selectedCategoryId === ''
                ? 'bg-primary font-medium text-primary-foreground shadow-xs'
                : 'text-foreground/80 hover:bg-muted'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(active ? '' : cat.id)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? 'bg-primary font-medium text-primary-foreground shadow-xs'
                    : 'text-foreground/80 hover:bg-muted'
                }`}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Brands */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Brands
        </label>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={selectedBrandId === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onSelectBrand('')}
            className="h-8 rounded-full text-xs"
          >
            All Brands
          </Button>
          {brands.map((brand) => {
            const active = selectedBrandId === brand.id;
            return (
              <Button
                key={brand.id}
                type="button"
                variant={active ? 'default' : 'outline'}
                size="sm"
                onClick={() => onSelectBrand(active ? '' : brand.id)}
                className="h-8 rounded-full text-xs"
              >
                {brand.name}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- Product Card ---

interface ProductCardProps {
  product: ProductItem;
  onInspect: (product: ProductItem) => void;
}

function ProductCard({ product, onInspect }: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id ?? ''
  );
  const [imgFailed, setImgFailed] = useState(false);

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) ?? null,
    [product.variants, selectedVariantId]
  );

  const displayPrice = getEffectivePrice(product, selectedVariant);
  const displayModel =
    selectedVariant?.model_code || product.model_number || selectedVariant?.sku;

  const activeImageSrc =
    !imgFailed && product.image_url
      ? product.image_url
      : getFallbackImage(product);

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-border/70 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      {/* Media Container */}
      <div
        onClick={() => onInspect(product)}
        className="relative aspect-4/3 w-full cursor-pointer overflow-hidden bg-muted/50"
      >
        {activeImageSrc ? (
          <Image
            src={activeImageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
            unoptimized
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Package className="h-9 w-9 stroke-[1.5]" />
            <span className="text-xs font-medium">No Image Available</span>
          </div>
        )}

        {/* Hover Quick-Inspect Pill */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-xs">
            <Eye className="h-3.5 w-3.5 text-primary" />
            Quick Specs
          </span>
        </div>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.brands?.name && (
            <Badge className="bg-background/90 text-foreground shadow-2xs backdrop-blur-xs hover:bg-background/90">
              {product.brands.name}
            </Badge>
          )}
          {product.categories?.name && (
            <Badge variant="secondary" className="backdrop-blur-xs">
              {product.categories.name}
            </Badge>
          )}
        </div>
      </div>

      {/* Card Body */}
      <CardHeader className="space-y-1.5 pb-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onInspect(product)}
            className="line-clamp-2 cursor-pointer text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary"
          >
            {product.name}
          </h3>
        </div>
        {displayModel && (
          <p className="font-mono text-xs text-muted-foreground">
            Model: {displayModel}
          </p>
        )}
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pb-3">
        {product.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        )}

        {/* Variant Selector Pills */}
        {product.variants.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Variants ({product.variants.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                const label =
                  variant.variant_name ||
                  variant.model_code ||
                  variant.sku ||
                  'Standard';
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Warranty Tag */}
        {product.warranty_info && (
          <div className="flex items-center gap-1.5 pt-1 text-xs text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{product.warranty_info}</span>
          </div>
        )}
      </CardContent>

      <Separator />

      {/* Price & Action */}
      <CardFooter className="flex items-center justify-between gap-2 pt-3.5">
        <div>
          <span className="block text-[11px] text-muted-foreground">Price</span>
          <span className="text-lg font-bold tracking-tight text-foreground">
            {displayPrice > 0 ? formatPKR(displayPrice) : 'Call for Price'}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onInspect(product)}
          className="rounded-lg"
        >
          View Specs
        </Button>
      </CardFooter>
    </Card>
  );
}

// --- Main Catalog Page ---

export default function ElectronicsCatalogPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(
    null
  );

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setCurrentPage(1);
      setDebouncedQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch from existing GET /api/products endpoint with AbortController
  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const params = new URLSearchParams();
        if (selectedCategoryId) params.set('categoryId', selectedCategoryId);
        if (selectedBrandId) params.set('brandId', selectedBrandId);
        if (debouncedQuery) params.set('q', debouncedQuery);

        const queryString = params.toString();
        const url = queryString
          ? `/api/products?${queryString}`
          : '/api/products';

        const res = await fetch(url, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Failed to load products (${res.status})`);
        }

        const data: CatalogApiResponse = await res.json();
        if (controller.signal.aborted) return;

        setCategories(data.categories ?? []);
        setBrands(data.brands ?? []);
        setProducts(data.products ?? []);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load electronics catalog.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCatalog();

    return () => {
      controller.abort();
    };
  }, [selectedCategoryId, selectedBrandId, debouncedQuery, reloadTick]);

  // Client-side sorting
  const sortedProducts = useMemo(() => {
    const copy = [...products];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      case 'price-desc':
        return copy.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      case 'newest':
        return copy.sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      case 'name-asc':
      default:
        return copy.sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [products, sortBy]);

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = useMemo(
    () => sortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [sortedProducts, startIndex]
  );

  const activeFilterCount =
    (selectedCategoryId ? 1 : 0) + (selectedBrandId ? 1 : 0);

  const handleSelectCategory = (id: string) => {
    setLoading(true);
    setCurrentPage(1);
    setSelectedCategoryId(id);
  };

  const handleSelectBrand = (id: string) => {
    setLoading(true);
    setCurrentPage(1);
    setSelectedBrandId(id);
  };

  const handleSortChange = (nextSort: SortOption) => {
    setCurrentPage(1);
    setSortBy(nextSort);
  };

  const handleResetFilters = () => {
    setLoading(true);
    setCurrentPage(1);
    setSelectedCategoryId('');
    setSelectedBrandId('');
    setSearchInput('');
    setDebouncedQuery('');
    setSortBy('name-asc');
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Storefront Header Banner */}
      <section className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Shahmeer Electronics • SmartElectro Catalog</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Home Appliances &amp; Electronics
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                Browse genuine models, compare variants and specifications, and
                find official warranty details across trusted electronics
                brands.
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:max-w-sm lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search model, SKU, variant, or appliance..."
                aria-label="Search products"
                className="h-11 rounded-xl bg-background pl-10 pr-9 shadow-2xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-6 rounded-2xl border bg-card p-5 shadow-2xs">
              <FilterPanel
                categories={categories}
                brands={brands}
                selectedCategoryId={selectedCategoryId}
                selectedBrandId={selectedBrandId}
                onSelectCategory={handleSelectCategory}
                onSelectBrand={handleSelectBrand}
                onResetFilters={handleResetFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </aside>

          {/* Catalog Column */}
          <div className="space-y-6 lg:col-span-9">
            {/* Toolbar: Mobile Filter Trigger, Result Count & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-2xs">
              <div className="flex items-center gap-3">
                {/* Mobile Sheet Trigger */}
                <Sheet
                  open={mobileFiltersOpen}
                  onOpenChange={setMobileFiltersOpen}
                >
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 rounded-lg lg:hidden"
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      <span>Filters</span>
                      {activeFilterCount > 0 && (
                        <Badge className="ml-0.5 h-5 px-1.5 text-[11px]">
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 overflow-y-auto">
                    <SheetHeader className="mb-4 text-left">
                      <SheetTitle>Filter Products</SheetTitle>
                      <SheetDescription>
                        Narrow down by category or brand.
                      </SheetDescription>
                    </SheetHeader>
                    <FilterPanel
                      categories={categories}
                      brands={brands}
                      selectedCategoryId={selectedCategoryId}
                      selectedBrandId={selectedBrandId}
                      onSelectCategory={(id) => {
                        handleSelectCategory(id);
                        setMobileFiltersOpen(false);
                      }}
                      onSelectBrand={(id) => {
                        handleSelectBrand(id);
                        setMobileFiltersOpen(false);
                      }}
                      onResetFilters={() => {
                        handleResetFilters();
                        setMobileFiltersOpen(false);
                      }}
                      activeFilterCount={activeFilterCount}
                    />
                  </SheetContent>
                </Sheet>

                <p className="text-sm text-muted-foreground">
                  {loading ? (
                    'Loading catalog...'
                  ) : sortedProducts.length === 0 ? (
                    <>
                      Showing <span className="font-semibold text-foreground">0</span>{' '}
                      products
                      {debouncedQuery ? ` for "${debouncedQuery}"` : ''}
                    </>
                  ) : (
                    <>
                      Showing{' '}
                      <span className="font-semibold text-foreground">
                        {startIndex + 1}–
                        {Math.min(
                          startIndex + ITEMS_PER_PAGE,
                          sortedProducts.length
                        )}
                      </span>{' '}
                      of{' '}
                      <span className="font-semibold text-foreground">
                        {sortedProducts.length}
                      </span>{' '}
                      {sortedProducts.length === 1 ? 'product' : 'products'}
                      {debouncedQuery ? ` for "${debouncedQuery}"` : ''}
                    </>
                  )}
                </p>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <ArrowUpDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
                <select
                  value={sortBy}
                  onChange={(event) =>
                    handleSortChange(event.target.value as SortOption)
                  }
                  aria-label="Sort products"
                  className="h-9 w-44 rounded-lg border border-input bg-background px-3 text-xs text-foreground shadow-2xs outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm"
                >
                  <option value="name-asc">Name: A to Z</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Recently Updated</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {(activeFilterCount > 0 || debouncedQuery) && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedCategoryId && (
                  <Badge
                    variant="secondary"
                    className="gap-1.5 py-1 pl-2.5 pr-1.5"
                  >
                    Category:{' '}
                    {categories.find((c) => c.id === selectedCategoryId)
                      ?.name ?? selectedCategoryId}
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('')}
                      className="rounded-full p-0.5 hover:bg-background/80"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {selectedBrandId && (
                  <Badge
                    variant="secondary"
                    className="gap-1.5 py-1 pl-2.5 pr-1.5"
                  >
                    Brand:{' '}
                    {brands.find((b) => b.id === selectedBrandId)?.name ??
                      selectedBrandId}
                    <button
                      type="button"
                      onClick={() => handleSelectBrand('')}
                      className="rounded-full p-0.5 hover:bg-background/80"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {debouncedQuery && (
                  <Badge
                    variant="secondary"
                    className="gap-1.5 py-1 pl-2.5 pr-1.5"
                  >
                    Search: &ldquo;{debouncedQuery}&rdquo;
                    <button
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        setCurrentPage(1);
                        setSearchInput('');
                        setDebouncedQuery('');
                      }}
                      className="rounded-full p-0.5 hover:bg-background/80"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    Could not load products
                  </h3>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
                <Button
                  onClick={() => {
                    setLoading(true);
                    setError(null);
                    setReloadTick((prev) => prev + 1);
                  }}
                  variant="outline"
                  size="sm"
                >
                  Try Again
                </Button>
              </div>
            )}

            {/* Loading Skeletons */}
            {loading && !error && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
                  <Card key={idx} className="overflow-hidden rounded-2xl">
                    <Skeleton className="aspect-4/3 w-full rounded-none" />
                    <CardHeader className="space-y-2 pt-4">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3.5 w-1/3" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Skeleton className="h-3.5 w-full" />
                      <Skeleton className="h-3.5 w-5/6" />
                    </CardContent>
                    <CardFooter className="flex items-center justify-between pt-3">
                      <Skeleton className="h-6 w-24" />
                      <Skeleton className="h-8 w-20 rounded-lg" />
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && sortedProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center shadow-2xs">
                <div className="rounded-full bg-muted p-3">
                  <Layers className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    No matching electronics found
                  </h3>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Try clearing a filter or searching by a different model
                    number, SKU, or appliance name.
                  </p>
                </div>
                <Button
                  onClick={handleResetFilters}
                  variant="default"
                  size="sm"
                  className="mt-1 rounded-lg"
                >
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Product Grid */}
            {!loading && !error && paginatedProducts.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {paginatedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onInspect={setInspectedProduct}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Catalog pagination"
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card px-4 py-3 shadow-2xs"
                  >
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Page{' '}
                      <span className="font-semibold text-foreground">
                        {safePage}
                      </span>{' '}
                      of{' '}
                      <span className="font-semibold text-foreground">
                        {totalPages}
                      </span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage <= 1}
                        onClick={() => goToPage(safePage - 1)}
                        className="h-8 rounded-lg px-2.5"
                      >
                        <ChevronLeft className="mr-1 h-4 w-4" />
                        <span className="hidden sm:inline">Previous</span>
                      </Button>

                      {getPageNumbers(safePage, totalPages).map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="px-2 text-xs text-muted-foreground"
                          >
                            ...
                          </span>
                        ) : (
                          <Button
                            key={item}
                            type="button"
                            variant={item === safePage ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => goToPage(item)}
                            aria-current={item === safePage ? 'page' : undefined}
                            className="h-8 w-8 rounded-lg p-0 text-xs font-medium"
                          >
                            {item}
                          </Button>
                        )
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage >= totalPages}
                        onClick={() => goToPage(safePage + 1)}
                        className="h-8 rounded-lg px-2.5"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Product Details & Variants Modal */}
      <Dialog
        open={Boolean(inspectedProduct)}
        onOpenChange={(open) => !open && setInspectedProduct(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
          {inspectedProduct && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  {inspectedProduct.brands?.name && (
                    <Badge>{inspectedProduct.brands.name}</Badge>
                  )}
                  {inspectedProduct.categories?.name && (
                    <Badge variant="secondary">
                      {inspectedProduct.categories.name}
                    </Badge>
                  )}
                  {inspectedProduct.model_number && (
                    <span className="font-mono text-xs text-muted-foreground">
                      Model: {inspectedProduct.model_number}
                    </span>
                  )}
                </div>
                <DialogTitle className="pt-1 text-xl">
                  {inspectedProduct.name}
                </DialogTitle>
                {inspectedProduct.description && (
                  <DialogDescription className="text-sm leading-relaxed">
                    {inspectedProduct.description}
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {(inspectedProduct.image_url ||
                  getFallbackImage(inspectedProduct)) && (
                  <div className="overflow-hidden rounded-xl border bg-muted/40">
                    <Image
                      src={
                        inspectedProduct.image_url ||
                        getFallbackImage(inspectedProduct) ||
                        ''
                      }
                      alt={inspectedProduct.name}
                      width={672}
                      height={288}
                      sizes="(max-width: 640px) 90vw, 672px"
                      unoptimized
                      className="max-h-72 w-full object-contain"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      Starting Price
                    </span>
                    <p className="text-2xl font-bold text-foreground">
                      {getEffectivePrice(inspectedProduct) > 0
                        ? formatPKR(getEffectivePrice(inspectedProduct))
                        : 'Call for Price'}
                    </p>
                  </div>
                  {inspectedProduct.warranty_info && (
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>{inspectedProduct.warranty_info}</span>
                    </div>
                  )}
                </div>

                {/* Variants & Specs */}
                {inspectedProduct.variants.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-foreground">
                      Available Variants ({inspectedProduct.variants.length})
                    </h4>
                    <div className="space-y-2.5">
                      {inspectedProduct.variants.map((variant) => {
                        const vPrice = toNumber(variant.selling_price);
                        const specEntries = renderSpecsEntries(variant.specs);
                        return (
                          <div
                            key={variant.id}
                            className="rounded-xl border p-3.5 text-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-semibold text-foreground">
                                {variant.variant_name || 'Standard Variant'}
                              </div>
                              {vPrice > 0 && (
                                <span className="font-semibold text-primary">
                                  {formatPKR(vPrice)}
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap gap-3 font-mono text-xs text-muted-foreground">
                              {variant.model_code && (
                                <span>Code: {variant.model_code}</span>
                              )}
                              {variant.sku && <span>SKU: {variant.sku}</span>}
                            </div>

                            {specEntries.length > 0 && (
                              <dl className="mt-3 grid grid-cols-1 gap-1.5 border-t pt-2.5 text-xs sm:grid-cols-2">
                                {specEntries.map(([key, val]) => (
                                  <div
                                    key={key}
                                    className="flex items-center justify-between gap-2 rounded bg-muted/40 px-2.5 py-1"
                                  >
                                    <dt className="capitalize text-muted-foreground">
                                      {key}
                                    </dt>
                                    <dd className="font-medium text-foreground">
                                      {val}
                                    </dd>
                                  </div>
                                ))}
                              </dl>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}