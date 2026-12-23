"use client";

import { useState } from "react";
import Link from "next/link";

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  status?: string;
  productCount?: number;
};

export default function BrandCard({ brand }: { brand: BrandItem }) {
  const [imgError, setImgError] = useState(false);
  const brandImg = brand.logo || (brand as { image?: string | null })?.image || "";
  const showImage = Boolean(brandImg) && !imgError;

  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group block w-full max-w-[1500px] mx-auto"
    >
      <div
        className="
          relative flex h-[100px] w-full items-center justify-between gap-4
          overflow-hidden rounded-xl border border-slate-200 bg-white px-5
          shadow-sm transition-all duration-300
          group-hover:border-[#d6a419] group-hover:shadow-md
        "
      >
        {/* Left: Brand Logo / Banner */}
        <div className="flex h-full min-w-0 flex-1 items-center gap-4">
          {showImage ? (
            <img
              src={brandImg}
              alt={brand.name}
              loading="lazy"
              className="
                h-[76px] w-auto max-w-[320px] shrink-0
                rounded-lg object-contain object-left
                transition-transform duration-300 group-hover:scale-[1.02]
              "
              onError={() => setImgError(true)}
            />
          ) : (
            <span
              aria-hidden="true"
              className="
                flex h-16 w-16 shrink-0 items-center justify-center
                rounded-lg bg-gradient-to-br from-slate-100 to-slate-200
                text-xl font-bold text-slate-500
              "
            >
              {brand.name?.charAt(0).toUpperCase() || "B"}
            </span>
          )}

          {/* Brand Name */}
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-black sm:text-lg">
            {brand.name}
          </h3>
        </div>

        {/* Right: Optional Product Count */}
        {typeof brand.productCount === "number" && (
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {brand.productCount} products
          </span>
        )}
      </div>
    </Link>
  );
}