
"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  image?: string | null;
  bannerUrl?: string;
  status?: string;
  productCount?: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

function BrandLogoCard({ brand }: { brand: BrandItem }) {
  const [stage, setStage] = useState<"banner" | "logo" | "fallback">(
    "banner"
  );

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

  return (
    <div className="flex h-[100px] w-[125px] shrink-0 items-center justify-center px-1 sm:w-[145px]">
      {imgSrc ? (
        <img
          key={`${brand.id}-${stage}`}
          src={imgSrc}
          alt={brand.name}
          loading="lazy"
          draggable={false}
          className={
            stage === "banner"
              ? "h-[90px] w-full object-contain"
              : "h-[82px] max-w-[140px] object-contain"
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
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-lg font-bold text-slate-600">
          {brand.name?.charAt(0).toUpperCase() || "B"}
        </span>
      )}
    </div>
  );
}

export default function PopularBrands() {
  const { t } = useLanguage();

  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/brands`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch brands");
        }

        const result = await response.json();

        setBrands(
          result?.success && Array.isArray(result?.data)
            ? result.data
            : []
        );
      } catch (error) {
        if ((error as { name?: string })?.name !== "AbortError") {
          console.error("Failed to fetch brands:", error);
          setBrands([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBrands();

    return () => controller.abort();
  }, []);

  // Duplicate brands for seamless infinite scrolling.
  const scrollingBrands = useMemo(
    () => (brands.length > 0 ? [...brands, ...brands] : []),
    [brands]
  );

   return (
    <div className="flex h-[120px] w-[145px] shrink-0 items-center justify-center px-1 sm:w-[165px]">
      {imgSrc ? (
        <img
          key={`${brand.id}-${stage}`}
          src={imgSrc}
          alt={brand.name}
          loading="lazy"
          draggable={false}
          className={
            stage === "banner"
              ? "h-[110px] w-full object-contain"
              : "h-[102px] max-w-[160px] object-contain"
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
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-lg font-bold text-slate-600">
          {brand.name?.charAt(0).toUpperCase() || "B"}
        </span>
      )}
    </div>
  );
}
