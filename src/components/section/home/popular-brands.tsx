"use client";

import { useEffect, useRef, useState } from "react";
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

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);

  // ek bar e 1 ta slide (puro width) shorbe, shesh/shuru te ghure ashbe
  const scroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, clientWidth, scrollWidth } = container;
    const isAtStart = scrollLeft <= 10;
    const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 10;

    if (direction === "right" && isAtEnd) {
      container.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction === "left" && isAtStart) {
      container.scrollTo({ left: scrollWidth, behavior: "smooth" });
    } else {
      container.scrollBy({
        left: direction === "left" ? -clientWidth : clientWidth,
        behavior: "smooth",
      });
    }
  };

  // Auto slider (mouse rakhle thambe, proti 3.5 second e slide hobe)
  useEffect(() => {
    if (brands.length <= 1) return;

    const interval = setInterval(() => {
      if (!isHoveredRef.current) scroll("right");
    }, 3500);

    return () => clearInterval(interval);
  }, [brands]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/brands`);

        if (!response.ok) {
          throw new Error("Failed to fetch brands");
        }

        const result = await response.json();

        if (result?.success && Array.isArray(result?.data)) {
          setBrands(result.data);
        } else {
          setBrands([]);
        }
      } catch (error) {
        console.error("Failed to fetch brands:", error);
        setBrands([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, []);

  return (
    <section className="w-full min-w-0 py-6 sm:py-8">
      <div className="mx-auto w-full min-w-0 max-w-[1500px] px-2 sm:px-3">
        {/* HEADER */}
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {t("popularBrands")}
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {t("exploreBrands")}
          </p>
        </div>

        {/* BRANDS SLIDER */}
        <div
          className="relative flex min-w-0 items-center px-8 sm:px-10"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
        >
          {/* Left arrow */}
          {!loading && brands.length > 1 && (
            <button
              type="button"
              onClick={() => scroll("left")}
              className="absolute left-0 top-1/2 z-20 flex h-7 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 sm:h-9 sm:w-8"
              aria-label={t("scrollBrandsLeft") || "Previous Brands"}
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {/* Slider container */}
          <div
            ref={scrollContainerRef}
            className="flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto scroll-smooth pb-2 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {loading ? (
              <div className="flex w-full justify-center">
                <div className="h-[140px] w-[140px] animate-pulse rounded-full bg-slate-100 sm:h-[180px] sm:w-[180px]" />
              </div>
            ) : brands.length === 0 ? (
              <div className="w-full py-8 text-center text-xs text-slate-500 sm:text-sm">
                {t("noBrands")}
              </div>
            ) : (
              brands.map((brand) => (
                <div
                  key={brand.id}
                  data-brand-card
                  className="flex w-full shrink-0 snap-center justify-center"
                >
                  <div className="w-[140px] sm:w-[180px]">
                    <BrandCard brand={brand} />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right arrow */}
          {!loading && brands.length > 1 && (
            <button
              type="button"
              onClick={() => scroll("right")}
              className="absolute right-0 top-1/2 z-20 flex h-7 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-50 active:scale-95 sm:h-9 sm:w-8"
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