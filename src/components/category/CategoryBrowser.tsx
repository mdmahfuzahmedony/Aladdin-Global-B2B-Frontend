"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";

import CategoryCard from "@/components/cards/product/CategoryCard";
import ProductCard from "@/components/cards/product/New-Arrivals-ProductCartd";
import CategorySidebar, {
  type CategoryNode,
  type SidebarBrand,
} from "@/components/category/CategorySidebar";
import { useLanguage } from "@/context/LanguageContext";

/* ─── Types ────────────────────────────────────────────────────────────── */
type Product = {
  id: string;
  title: string;
  slug: string;
  createdAt?: string;
  images?: string[] | null;
  category?: { id?: string; name?: string } | null;
  brand?: { id: string; name: string } | null;
  pricing?: {
    customerRegularPrice?: number | string | null;
    customerSalePrice?: number | string | null;
  } | null;
  regularPrice?: number | string | null;
  price?: number | string | null;
  salePrice?: number | string | null;
  attributes?: {
    colors?: {
      color?: string;
      images?: string[];
      sizes?: { size?: string }[];
    }[];
  } | null;
  topRatedAttribute?: {
    averageRating?: number | string;
    totalReviews?: number | string;
  } | null;
  newArrivalAttribute?: {
    badgeText?: string | null;
  } | null;
  flashSaleAttribute?: {
    flashSalePrice?: number | string;
    flashSaleStock?: number | string;
    discountBadge?: string | null;
  } | null;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

/* ─── Helpers ──────────────────────────────────────────────────────────── */
function getProductImage(product: Product): string {
  const image = product.images?.find((item) => item?.trim());
  if (image) return image;

  for (const color of product.attributes?.colors ?? []) {
    const colorImage = color.images?.find((item) => item?.trim());
    if (colorImage) return colorImage;
  }

  return "";
}

function getCategoryIds(category: CategoryNode): Set<string> {
  const ids = new Set<string>([category.id]);

  const visit = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      ids.add(node.id);
      visit(node.children ?? []);
    }
  };

  visit(category.children ?? []);
  return ids;
}

function getRegularPrice(product: Product): number {
  const regular = Number(
    product.pricing?.customerRegularPrice ??
      product.regularPrice ??
      product.price ??
      0,
  );
  return Number.isFinite(regular) ? regular : 0;
}

function getEffectivePrice(product: Product): number {
  const sale =
    product.pricing?.customerSalePrice ??
    product.salePrice ??
    product.flashSaleAttribute?.flashSalePrice;
  const regular =
    product.pricing?.customerRegularPrice ??
    product.regularPrice ??
    product.price;

  const saleNum = Number(sale);
  const regNum = Number(regular);

  if (Number.isFinite(saleNum) && saleNum > 0) return saleNum;
  if (Number.isFinite(regNum) && regNum > 0) return regNum;
  return 0;
}

function getDiscountPercent(product: Product): number {
  const regular = getRegularPrice(product);
  const effective = getEffectivePrice(product);
  if (regular > 0 && effective > 0 && effective < regular) {
    return ((regular - effective) / regular) * 100;
  }
  return 0;
}

/* ─── Main Component ───────────────────────────────────────────────────── */
export default function CategoryBrowser({ slug }: { slug?: string }) {
  const { t } = useLanguage();
  void t;

  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<SidebarBrand[]>([]);

  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState("");

  /* Filters & Sort */
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState("best-seller");

  /* Subcategory slider */
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  /* ─── Fetch Categories, Products and Brands ──────────────────────────── */
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setCategoriesLoading(true);
        setProductsLoading(true);
        setError("");

        const [categoryResponse, productResponse, brandResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/categories/main-with-count`, {
              cache: "no-store",
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/api/products`, {
              cache: "no-store",
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/api/brands`, {
              cache: "no-store",
              signal: controller.signal,
            }),
          ]);

        const [categoryJson, productJson, brandJson] = await Promise.all([
          categoryResponse.json(),
          productResponse.json(),
          brandResponse.ok
            ? brandResponse.json()
            : Promise.resolve({ data: [] }),
        ]);

        if (!categoryResponse.ok || categoryJson?.success === false) {
          throw new Error(categoryJson?.error || "Failed to load categories.");
        }
        if (!Array.isArray(categoryJson?.data)) {
          throw new Error("Category data not found.");
        }
        if (!productResponse.ok || productJson?.success === false) {
          throw new Error(productJson?.error || "Failed to load products.");
        }
        if (!Array.isArray(productJson?.data)) {
          throw new Error("Product data not found.");
        }

        setCategories(categoryJson.data as CategoryNode[]);
        setProducts(productJson.data as Product[]);

        const rawBrands: SidebarBrand[] = Array.isArray(brandJson)
          ? brandJson
          : Array.isArray(brandJson?.data)
            ? brandJson.data
            : [];

        setBrands(rawBrands.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Failed to load data.");
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
          setProductsLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  /* ─── Find Current Category ──────────────────────────────────────────── */
  const categoryPath = useMemo(() => {
    if (!slug) return [];

    const findCategoryPath = (
      nodes: CategoryNode[],
      ancestors: CategoryNode[] = [],
    ): CategoryNode[] | null => {
      for (const node of nodes) {
        const path = [...ancestors, node];
        if (node.slug === slug) return path;

        const childPath = findCategoryPath(node.children ?? [], path);
        if (childPath) return childPath;
      }
      return null;
    };

    return findCategoryPath(categories) ?? [];
  }, [categories, slug]);

  const currentCategory = categoryPath.at(-1);

  const subcategoryCards = useMemo(() => {
    if (!currentCategory) return [];

    if (currentCategory.children.length > 0) {
      return currentCategory.children;
    }

    const parentCategory = categoryPath.at(-2);
    if (!parentCategory) return [];

    return parentCategory.children.filter(
      (category) => category.id !== currentCategory.id,
    );
  }, [categoryPath, currentCategory]);

  const selectedCategoryIds = currentCategory
    ? getCategoryIds(currentCategory)
    : null;

  /* ─── Filter Products by Category ────────────────────────────────────── */
  const visibleProducts = useMemo(() => {
    if (!selectedCategoryIds) return products;
    return products.filter((product) =>
      selectedCategoryIds.has(product.category?.id ?? ""),
    );
  }, [products, selectedCategoryIds]);

  /* ─── Brands ─────────────────────────────────────────────────────────── */
  const effectiveBrands: SidebarBrand[] = useMemo(() => {
    if (brands.length > 0) return brands;

    const brandMap = new Map<string, string>();
    for (const product of visibleProducts) {
      if (product.brand?.id && product.brand.name) {
        brandMap.set(product.brand.id, product.brand.name);
      }
    }

    return [...brandMap.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [brands, visibleProducts]);

  /* ─── Filter & Sort Products ─────────────────────────────────────────── */
  const displayedProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = visibleProducts.filter((product) => {
      if (selectedBrandId && product.brand?.id !== selectedBrandId) {
        return false;
      }
      if (query && !product.title.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "new-released":
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
        );
        break;
      case "price-low-high":
        sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case "price-high-low":
        sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case "discount-high-low":
        sorted.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
        break;
      case "discount-low-high":
        sorted.sort((a, b) => getDiscountPercent(a) - getDiscountPercent(b));
        break;
      default:
        break;
    }

    return sorted;
  }, [visibleProducts, selectedBrandId, searchQuery, sortBy]);

  /* ─── Subcategory Slider Controls ────────────────────────────────────── */
  const updateScrollButtons = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    setCanLeft(element.scrollLeft > 4);
    setCanRight(
      element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
    );
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [subcategoryCards, updateScrollButtons]);

  const scrollSubcategories = (direction: "left" | "right") => {
    const element = scrollRef.current;
    if (!element) return;

    const firstCard = element.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard?.getBoundingClientRect().width || 80;
    const gap = parseFloat(window.getComputedStyle(element).columnGap) || 2;
    const cardsPerScroll = window.matchMedia("(max-width: 639px)").matches
      ? 3
      : 2;
    const distance = (cardWidth + gap) * cardsPerScroll;

    element.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const hasActiveFilters = Boolean(selectedBrandId || searchQuery.trim());

  const handleClearFilters = () => {
    setSelectedBrandId("");
    setSearchQuery("");
    setSortBy("best-seller");
  };

  /* ─── Render ─────────────────────────────────────────────────────────── */
  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-4 sm:py-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-[#12233F]"
        >
          <Home size={14} />
          <span>Home</span>
        </Link>

        {categoryPath.map((cat, idx) => (
          <span key={cat.id} className="inline-flex items-center gap-1.5">
            <ChevronRight size={13} className="text-slate-400" />
            {idx === categoryPath.length - 1 ? (
              <span className="font-semibold text-[#12233F]">{cat.name}</span>
            ) : (
              <Link
                href={`/categories/${encodeURIComponent(cat.slug)}`}
                className="hover:text-[#12233F]"
              >
                {cat.name}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Subcategory Slider (Shop by Category-র মতো বড় গোল কার্ড, দুই পাশে অ্যারো) */}
      {subcategoryCards.length > 0 && (
        <section className="mb-5">
          <h2 className="mb-2 text-sm font-bold text-[#12233F] sm:text-base">
            {currentCategory
              ? `${currentCategory.name} Subcategories`
              : "Subcategories"}
          </h2>

          <div className="relative flex min-w-0 items-center px-3 sm:px-4">
            {/* LEFT ARROW */}
            {(canLeft || canRight) && (
              <button
                type="button"
                onClick={() => scrollSubcategories("left")}
                disabled={!canLeft}
                aria-label="Scroll left"
                className="absolute left-0 top-1/2 z-20 flex h-7 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 disabled:opacity-40 sm:h-9 sm:w-8 lg:-left-1"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            {/* SCROLLABLE SUBCATEGORIES */}
            <div
              ref={scrollRef}
              onScroll={updateScrollButtons}
              className="flex w-full min-w-0 snap-x snap-mandatory gap-0.5 overflow-x-auto scroll-smooth pb-2 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {subcategoryCards.map((sub) => (
                <div
                  key={sub.id}
                  className="w-[calc((100%-4px)/3)] shrink-0 snap-start sm:w-[112px] lg:w-[calc((100%-18px)/10)]"
                >
                  <CategoryCard category={sub} size="large" />
                </div>
              ))}
            </div>

            {/* RIGHT ARROW */}
            {(canLeft || canRight) && (
              <button
                type="button"
                onClick={() => scrollSubcategories("right")}
                disabled={!canRight}
                aria-label="Scroll right"
                className="absolute right-0 top-1/2 z-20 flex h-7 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 disabled:opacity-40 sm:h-9 sm:w-8 lg:-right-1"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <CategorySidebar
            categories={categories}
            categoriesLoading={categoriesLoading}
            selectedCategoryId={currentCategory?.id}
            brands={effectiveBrands}
            selectedBrandId={selectedBrandId}
            onBrandChange={setSelectedBrandId}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Product Section */}
        <main className="min-w-0">
          {/* Top Bar: Title, Search & Mobile Filter Button */}
          <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-base font-bold text-[#12233F] sm:text-lg">
                {currentCategory?.name || "All Products"}
              </h1>
              <p className="text-xs text-slate-500">
                {productsLoading
                  ? "Loading products..."
                  : `${displayedProducts.length} products found`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:w-64">
                <Search size={14} className="shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#12233F] hover:bg-slate-50 lg:hidden"
              >
                <SlidersHorizontal size={14} className="text-amber-500" />
                <span>Filter</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-600">
              {error}
            </div>
          )}

          {/* Product Grid */}
          {productsLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, idx) => (
                <div
                  key={idx}
                  className="h-64 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : displayedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {displayedProducts.map((product) => {
                const isFlashSale = Boolean(product.flashSaleAttribute);
                const regularPrice = getRegularPrice(product);
                const flashPrice = Number(
                  product.flashSaleAttribute?.flashSalePrice ?? 0,
                );
                const effectivePrice = getEffectivePrice(product);

                return (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    slug={product.slug}
                    title={product.title}
                    image={getProductImage(product)}
                    price={
                      isFlashSale && flashPrice > 0 ? flashPrice : effectivePrice
                    }
                    regularPrice={regularPrice > 0 ? regularPrice : undefined}
                    rating={Number(product.topRatedAttribute?.averageRating ?? 0)}
                    reviewsCount={Number(
                      product.topRatedAttribute?.totalReviews ?? 0,
                    )}
                    moq={
                      product.attributes?.colors?.[0]?.sizes?.[0]?.size || "1"
                    }
                    isNew={Boolean(product.newArrivalAttribute)}
                    discountBadge={
                      isFlashSale
                        ? product.flashSaleAttribute?.discountBadge
                        : product.newArrivalAttribute?.badgeText
                    }
                    flashSalePrice={flashPrice > 0 ? flashPrice : undefined}
                    flashSaleStock={
                      product.flashSaleAttribute?.flashSaleStock != null
                        ? Number(product.flashSaleAttribute.flashSaleStock)
                        : undefined
                    }
                    isFlashSale={isFlashSale}
                  />
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#12233F]">
                No products found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your filters or searching another keyword.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-600"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-bold text-[#12233F]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <CategorySidebar
                categories={categories}
                categoriesLoading={categoriesLoading}
                selectedCategoryId={currentCategory?.id}
                brands={effectiveBrands}
                selectedBrandId={selectedBrandId}
                onBrandChange={(id) => {
                  setSelectedBrandId(id);
                  setMobileFiltersOpen(false);
                }}
                sortBy={sortBy}
                onSortChange={(sort) => {
                  setSortBy(sort);
                  setMobileFiltersOpen(false);
                }}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={() => {
                  handleClearFilters();
                  setMobileFiltersOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}