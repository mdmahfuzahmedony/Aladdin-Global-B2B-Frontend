"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const arrowClass =
  "absolute top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md bg-white/90 text-slate-700 shadow-md hover:bg-white active:scale-95 sm:h-10 sm:w-9";

export default function PopularBrands() {
  const { t } = useLanguage();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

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
    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/brands`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to fetch brands");

        const result = await response.json();
        setBrands(
          result?.success && Array.isArray(result?.data) ? result.data : []
        );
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
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {t("popularBrands")}
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {t("exploreBrands")}
          </p>
        </div>

        {loading ? (
          <div className="aspect-[1500/390] w-full animate-pulse rounded-xl bg-slate-100" />
        ) : brands.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            {t("noBrands")}
          </div>
        ) : (
          <div
            className="relative overflow-hidden rounded-xl"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff =
                touchStartXRef.current - e.changedTouches[0].clientX;
              if (diff > 40) goTo(1);
              if (diff < -40) goTo(-1);
              touchStartXRef.current = null;
            }}
          >
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  className="block w-full shrink-0"
                >
                  <img
                    src={`/brand-banners/${brand.slug}.webp`}
                    alt={brand.name}
                    className="aspect-[1500/390] w-full object-cover"
                    onError={(e) => {
                      // banner na thakle ekbar logo try korbe
                      const img = e.currentTarget;
                      if (img.dataset.fallback || !brand.logo) return;
                      img.dataset.fallback = "true";
                      img.src = brand.logo;
                      img.style.objectFit = "contain";
                    }}
                  />
                </Link>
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