"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  image?: string | null;
  status?: string;
  productCount?: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const arrowClass =
  "absolute top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-white active:scale-95 sm:h-9 sm:w-8";

function BrandSlide({ brand }: { brand: BrandItem }) {
  const [stage, setStage] = useState<"banner" | "logo" | "fallback">("banner");
  const logoSrc = brand.logo || brand.image || "";

  useEffect(() => {
    setStage("banner");
  }, [brand.id, brand.slug, logoSrc]);

  const imgSrc =
    stage === "banner"
      ? `/brand-banners/${brand.slug}.webp`
      : stage === "logo" && logoSrc
      ? logoSrc
      : "";

  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group block w-full shrink-0"
    >
      <div className="relative flex h-[100px] w-full items-center justify-between overflow-hidden rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition-all duration-300 group-hover:border-[#d6a419] group-hover:shadow-md">
        {imgSrc ? (
          <img
            key={`${brand.id}-${stage}`}
            src={imgSrc}
            alt={brand.name}
            className={
              stage === "banner"
                ? "h-[100px] w-full object-cover"
                : "h-[76px] w-auto max-w-[300px] object-contain"
            }
            onError={() => {
              if (stage === "banner" && logoSrc) {
                setStage("logo");
              } else {
                setStage("fallback");
              }
            }}
          />
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100 text-lg font-bold text-slate-600">
              {brand.name?.charAt(0).toUpperCase() || "B"}
            </span>
            <span className="text-base font-bold text-slate-900">
              {brand.name}
            </span>
          </div>
        )}

        {stage !== "banner" && (
          <span className="ml-4 shrink-0 text-sm font-bold text-slate-900 sm:text-base">
            {brand.name}
          </span>
        )}
      </div>
    </Link>
  );
}

export default function PopularBrands() {
  const { t } = useLanguage();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const goTo = useCallback(
    (step: 1 | -1) => {
      if (brands.length <= 1) return;
      setActiveIndex((prev) => (prev + step + brands.length) % brands.length);
    },
    [brands.length]
  );

  useEffect(() => {
    if (brands.length <= 1 || isHovered) return;
    const interval = setInterval(() => goTo(1), 3500);
    return () => clearInterval(interval);
  }, [brands.length, isHovered, goTo]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/brands`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch brands");

        const result = await response.json();
        const list =
          result?.success && Array.isArray(result?.data) ? result.data : [];
        setBrands(list);
        setActiveIndex(0);
      } catch (error) {
        if ((error as { name?: string })?.name !== "AbortError") {
          console.error("Failed to fetch brands:", error);
          setBrands([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
    return () => controller.abort();
  }, []);

  return (
    <section className="w-full min-w-0 py-6 sm:py-8">
      <div className="mx-auto w-full min-w-0 max-w-[1500px] px-2 sm:px-3">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {t("popularBrands")}
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {t("exploreBrands")}
          </p>
        </div>

        {loading ? (
          <div className="h-[100px] w-full animate-pulse rounded-xl bg-slate-100" />
        ) : brands.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            {t("noBrands")}
          </div>
        ) : (
          <div
            className="relative overflow-hidden rounded-xl"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const diff = touchStartX - endX;
              if (diff > 40) goTo(1);
              if (diff < -40) goTo(-1);
              setTouchStartX(null);
            }}
          >
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {brands.map((brand) => (
                <BrandSlide key={brand.id} brand={brand} />
              ))}
            </div>

            {brands.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(-1)}
                  className={`${arrowClass} left-2`}
                  aria-label="Previous"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className={`${arrowClass} right-2`}
                  aria-label="Next"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}