"use client";

import Link from "next/link";

export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  icon: string | null;
  productCount: number;
};

export default function CategoryCard({
  category,
  size = "default",
}: {
  category: CategoryItem;
  size?: "default" | "large";
}) {
  const imageSize =
    size === "large"
      ? "h-auto w-full max-w-[88px] sm:max-w-[105px]"
      : "h-14 w-14 sm:h-16 md:h-18 lg:h-20";

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="block text-center"
    >
      <div
        className={`mx-auto flex ${imageSize} aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-xs`}
      >
        {category.image ? (
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-full w-full bg-gradient-to-br from-slate-100 to-slate-200"
          />
        )}
      </div>

      {/* Category Name */}
      <h3 className="mt-1.5 line-clamp-2 px-1 text-[10.5px] font-semibold leading-tight text-[#12233F] sm:text-xs lg:text-[12.5px]">
        {category.name}
      </h3>
    </Link>
  );
}