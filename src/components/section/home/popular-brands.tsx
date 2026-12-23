"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import BrandCard, {
  type BrandItem,
} from "@/components/cards/product/BrandCard";
import { useLanguage } from "@/context/LanguageContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PopularBrands() {
  const { t } = useLanguage();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const touchStartXRef = useRef<number | null>(null);

  const goTo = useCallback(
    (direction: "left" | "right") => {
      if (brands.length <= 1) return;

      setActiveIndex((prev) => {
        if (direction === "right") {
          return (prev + 1) % brands.length;
        }
        return (prev - 1 + brands.length) % brands.length;
      });
    },
    [brands.length]
  );

  // Auto slider: right -> left smooth slide, last er por abar 0 te loop
  useEffect(() => {
    if (brands.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % brands.length);
    }, 3500);

    return () => clearInterval(interval);
  }, [brands.length, isHovered]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/brands`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch brands");
        }

        const result = await response.json();

        if (result?.success && Array.isArray(result?.data)) {
          setBrands(result.data);
          setActiveIndex(0);
        } else {
          setBrands([]);
        }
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
        {/* HEADER */}
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {t("popularBrands")}
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {t("exploreBrands")}
            </p>
          </div>

          {/* Slide indicators */}
          {!loading && brands.length > 1 && (
            <div className="flex items-center gap-1.5">
              {brands.map((brand, idx) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to ${brand.name}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-6 bg-[#d6a419]"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* BRANDS SLIDER */}
        <div
          className="relative flex min-w-0 items-center px-8 sm:px-10"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const diff = touchStartXRef.current - endX;
            if (diff > 40) goTo("right");
            if (diff < -40) goTo("left");
            touchStartXRef.current = null;
          }}
        >
          {/* Left arrow */}
          {!loading && brands.length > 1 && (
            <button
              type="button"
              onClick={() => goTo("left")}
              className="absolute left-0 top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 sm:h-9 sm:w-8"
              aria-label={t("scrollBrandsLeft") || "Previous Brands"}
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {/* Track viewport */}
          <div className="w-full overflow-hidden rounded-xl py-1">
            {loading ? (
              <div className="h-[100px] w-full animate-pulse rounded-xl bg-slate-100" />
            ) : brands.length === 0 ? (
              <div className="w-full py-8 text-center text-xs text-slate-500 sm:text-sm">
                {t("noBrands")}
              </div>
            ) : (
              <div
                className="flex transition-transform duration-700 ease-in-out will-change-transform"
                style={{
                  transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
                }}
              >
                {brands.map((brand) => (
                  <div
                    key={brand.id}
                    data-brand-card
                    className="w-full shrink-0"
                  >
                    <BrandCard brand={brand} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right arrow */}
          {!loading && brands.length > 1 && (
            <button
              type="button"
              onClick={() => goTo("right")}
              className="absolute right-0 top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 sm:h-9 sm:w-8"
              aria-label={t("scrollBrandsRight") || "Next Brands"}
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}