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
const GAP_PX = 10;

const arrowClass =
  "absolute top-1/2 z-20 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-white active:scale-95 sm:h-9 sm:w-8";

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
      className="group block w-[220px] shrink-0 sm:w-[260px] lg:w-[290px]"
    >
      <div className="relative flex h-[100px] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition-all duration-300 group-hover:border-[#d6a419] group-hover:shadow-md">
        {imgSrc ? (
          <img
            key={`${brand.id}-${stage}`}
            src={imgSrc}
            alt={brand.name}
            className={
              stage === "banner"
                ? "h-[100px] w-full object-cover"
                : "h-[70px] w-auto max-w-[220px] object-contain"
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
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-xl font-bold text-slate-500">
            {brand.name?.charAt(0).toUpperCase() || "B"}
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
  const [isHovered, setIsHovered] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  const loopBrands = useMemo(
    () => (brands.length > 1 ? [...brands, ...brands] : brands),
    [brands]
  );

  const getStepSize = useCallback(() => {
    const firstCard = trackRef.current?.firstElementChild as HTMLElement | null;
    if (!firstCard) return 300;
    return firstCard.offsetWidth + GAP_PX;
  }, []);

  const scrollByStep = useCallback(
    (direction: "left" | "right") => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track || brands.length <= 1) return;

      const step = getStepSize();
      const halfWidth = track.scrollWidth / 2;

      if (direction === "right") {
        if (viewport.scrollLeft + step >= halfWidth) {
          viewport.scrollTo({ left: 0, behavior: "auto" });
          requestAnimationFrame(() => {
            viewport.scrollBy({ left: step, behavior: "smooth" });
          });
        } else {
          viewport.scrollBy({ left: step, behavior: "smooth" });
        }
      } else {
        if (viewport.scrollLeft - step < 0) {
          viewport.scrollTo({ left: halfWidth, behavior: "auto" });
          requestAnimationFrame(() => {
            viewport.scrollBy({ left: -step, behavior: "smooth" });
          });
        } else {
          viewport.scrollBy({ left: -step, behavior: "smooth" });
        }
      }
    },
    [brands.length, getStepSize]
  );

  useEffect(() => {
    if (brands.length <= 1 || isHovered) return;
    const interval = setInterval(() => scrollByStep("right"), 2800);
    return () => clearInterval(interval);
  }, [brands.length, isHovered, scrollByStep]);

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
          <div className="flex gap-[10px]">
            <div className="h-[100px] w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : brands.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            {t("noBrands")}
          </div>
        ) : (
          <div
            className="relative"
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
              if (diff > 40) scrollByStep("right");
              if (diff < -40) scrollByStep("left");
              touchStartXRef.current = null;
            }}
          >
            <div
              ref={viewportRef}
              className="overflow-x-auto scroll-smooth rounded-xl [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div
                ref={trackRef}
                className="flex w-max items-stretch"
                style={{ gap: `${GAP_PX}px` }}
              >
                {loopBrands.map((brand, idx) => (
                  <BrandLogoCard key={`${brand.id}-${idx}`} brand={brand} />
                ))}
              </div>
            </div>

            {brands.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => scrollByStep("left")}
                  className={`${arrowClass} left-2`}
                  aria-label="Previous"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByStep("right")}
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