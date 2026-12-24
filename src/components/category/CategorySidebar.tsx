"use client";

import Link from "next/link";

export type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  icon: string | null;
  productCount: number;
  children: CategoryNode[];
};

export type SidebarBrand = {
  id: string;
  name: string;
};

type Props = {
  categories: CategoryNode[];
  categoriesLoading: boolean;
  selectedCategoryId?: string;
  brands: SidebarBrand[];
  selectedBrandId: string;
  onBrandChange: (id: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
};

const sortOptions = [
  { value: "best-seller", label: "Best Seller" },
  { value: "new-released", label: "New Released" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "discount-high-low", label: "Discount: High to Low" },
  { value: "discount-low-high", label: "Discount: Low to High" },
];

const boxClass = "rounded-xl border border-slate-200 bg-white p-3";
const titleClass = "mb-2 text-sm font-bold text-[#12233F]";

export default function CategorySidebar({
  categories,
  categoriesLoading,
  selectedCategoryId,
  brands,
  selectedBrandId,
  onBrandChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
}: Props) {
  const renderCategories = (nodes: CategoryNode[], level = 0) =>
    nodes.map((node) => (
      <div key={node.id}>
        <Link
          href={`/categories/${encodeURIComponent(node.slug)}`}
          style={{ paddingLeft: 8 + level * 12 }}
          className={`block rounded-lg py-1.5 pr-2 text-xs transition ${
            node.id === selectedCategoryId
              ? "bg-amber-50 font-bold text-[#12233F]"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          {node.name}
        </Link>
        {renderCategories(node.children ?? [], level + 1)}
      </div>
    ));

  return (
    <aside className="space-y-3">
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-600"
        >
          Clear Filters
        </button>
      )}

      <div className={boxClass}>
        <h3 className={titleClass}>Categories</h3>
        <div className="max-h-72 overflow-y-auto">
          {categoriesLoading ? (
            <p className="text-xs text-slate-400">Loading...</p>
          ) : (
            renderCategories(categories)
          )}
        </div>
      </div>

      <div className={boxClass}>
        <h3 className={titleClass}>Sort By</h3>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className={boxClass}>
        <h3 className={titleClass}>Brands</h3>
        <div className="max-h-60 space-y-1 overflow-y-auto">
          {[{ id: "", name: "All Brands" }, ...brands].map((brand) => (
            <label
              key={brand.id}
              className="flex cursor-pointer items-center gap-2 py-1 text-xs text-slate-600"
            >
              <input
                type="radio"
                checked={selectedBrandId === brand.id}
                onChange={() => onBrandChange(brand.id)}
                className="accent-amber-500"
              />
              {brand.name}
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
