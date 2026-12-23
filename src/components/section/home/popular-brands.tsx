"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  image?: string | null;
  href?: string;
  bannerUrl?: string;
  status?: string;
  productCount?: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
const VISIBLE_COUNT = 10;

const arrowClass =
  "absolute top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md bg-white/90 text-slate-700 hover:bg-white active:scale-95 sm:h-9 sm:w-8";

function BrandLogoCard({ brand }: { brand: BrandItem }) {
  const [stage, setStage] = useState<"banner" | "logo" | "fallback">("banner");
  const logoSrc = brand.logo || brand.image || "";
  const bannerSrc = brand.bannerUrl || `/brand-banners/${brand.slug}.webp`;

  useEffect(() => {
    setStage("banner");
  }, [brand.id, brand.slug, logoSrc, bannerSrc]);

  const imgSrc =
    stage === "banner"
      ? bannerSrc
      : stage === "logo" && logoSrc
      ? logoSrc
      : "";

  const targetHref = brand.href || `/brands/${brand.slug}`;

  return (
    <Link
      href={targetHref}
      aria-label={brand.name}
      className="flex h-[100px] min-w-0 flex-1 items-center justify-center overflow-hidden bg-white"
    >
      {imgSrc ? (
        <img
          key={`${brand.id}-${stage}`}
          src={imgSrc}
          alt={brand.name}
          className={
            stage === "banner"
              ? "h-[100px] w-full object-cover"
              : "h-[70px] w-auto max-w-full object-contain px-2"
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
        <span className="flex h-12 w-12 items-center justify-center bg-slate-100 text-lg font-bold text-slate-600">
          {brand.name?.charAt(0).toUpperCase() || "B"}
        </span>
      )}
    </Link>
  );
}

export default function PopularBrands() {
  const { t } = useLanguage();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [startIndex, setStartIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const visibleBrands = useMemo(() => {
    if (brands.length === 0) return [];
    const count = Math.min(VISIBLE_COUNT, brands.length);
    return Array.from({ length: count }, (_, i) => {
      return brands[(startIndex + i) % brands.length];
    });
  }, [brands, startIndex]);

  const goTo = useCallback(
    (step: 1 | -1) => {
      if (brands.length <= VISIBLE_COUNT) return;
      setStartIndex((prev) => (prev + step + brands.length) % brands.length);
    },
    [brands.length]
  );

  useEffect(() => {
    if (brands.length <= VISIBLE_COUNT || isHovered) return;
    const interval = setInterval(() => goTo(1), 2800);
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
        setBrands(
          result?.success && Array.isArray(result?.data) ? result.data : []
        );
        setStartIndex(0);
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
          <div className="grid h-[100px] w-full grid-cols-10 animate-pulse bg-slate-100" />
        ) : visibleBrands.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            {t("noBrands")}
          </div>
        ) : (
          <div
            className="relative overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff =
                touchStartXRef.current -
                (e.changedTouches[0]?.clientX ?? touchStartXRef.current);
              if (diff > 40) goTo(1);
              if (diff < -40) goTo(-1);
              touchStartXRef.current = null;
            }}
          >
            <div className="flex w-full items-stretch">
              {visibleBrands.map((brand) => (
                <BrandLogoCard key={brand.id} brand={brand} />
              ))}
            </div>

            {brands.length > VISIBLE_COUNT && (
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