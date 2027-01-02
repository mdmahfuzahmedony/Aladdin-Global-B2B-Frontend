
"use client";

import * as appAuth from "@/lib/auth-session";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  ClipboardList,
  GripVertical,
  Save,
  Pencil,
  Check,
  Sparkles,
  RotateCcw,
  Image as ImageIcon,
  Upload,
  Trash2,
} from "lucide-react";

import {
  FASHION_CATEGORY_TREE_TEXT,
  KIDS_FOOTWEAR_CATEGORY_TREE_TEXT,
} from "./product-field/Fashion/FashionCategoryTree";

import CategoryIcon, {
  getCategoryIconForName,
  getCategoryIconSuggestions,
  isCustomCategoryIconUrl,
} from "@/components/category/CategoryIcon";

// =====================================================
// TYPES
// =====================================================

type Category = {
  id: string;
  name: string;
  slug: string;
  type: string | null;
  fieldsConfig: unknown;
  parentId: string | null;
  image?: string | null;
  icon?: string | null;
  sortOrder: number;
};

type PathItem = {
  id: string;
  name: string;
};

type Mode = "manual" | "subcategory" | "paste";

type PasteNode = {
  name: string;
  children: PasteNode[];
};

type CategoryModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
};

// =====================================================
// API
// =====================================================

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001";

// =====================================================
// ICON OPTIONS
// =====================================================


const CATEGORY_ICON_OPTIONS = [
  "shopping-basket",
  "shopping-bag",
  "couch",
  "backpack",
  "shirt",
  "smartphone",
  "laptop",
  "camera",
  "book-open",
  "cake",
  "carrot",
  "coffee",
  "cookie",
  "cup-soda",
  "drumstick",
  "egg",
  "fish",
  "milk",
  "wheat",
  "snowflake",
  "footprints",
  "watch",
  "gift",
  "gem",
  "heart",
  "heart-pulse",
  "house",
  "sofa",
  "gamepad-2",
  "dumbbell",
  "plane",
  "baby",
  "paw-print",
  "briefcase-business",
  "wrench",
  "utensils",
  "sparkles",
  "music",
  "grid-2x2",
  "flower-2",
  "heart-plus",
  "paintbrush",
  "pill",
  "spray-can",
  "stethoscope",
  "spa",
] as const;


// =====================================================
// HELPERS
// =====================================================

function normalizeCategoryName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// =====================================================
// ICON PICKER
// =====================================================

function AdminCategoryIconPicker({
  value,
  categoryName,
  onChange,
  onUploadFile,
  disabled = false,
}: {
  value: string | null;
  categoryName: string;
  onChange: (icon: string | null) => void;
  onUploadFile?: (file: File) => Promise<string>;
  disabled?: boolean;
}) {
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const previewIcon = value || getCategoryIconForName(categoryName);
  const suggestedIcons = getCategoryIconSuggestions(categoryName);
  const isCustomUploaded = isCustomCategoryIconUrl(value);

  async function handleCustomIconSelect(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUploadFile) return;

    try {
      setUploadingIcon(true);
      setUploadError("");
      const url = await onUploadFile(file);
      onChange(url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Icon আপলোড করা যায়নি।",
      );
    } finally {
      setUploadingIcon(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-700">
            Category Icon (All Categories Menu)
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            Default, তালিকা থেকে Icon অথবা নিজের কাস্টম আইকন আপলোড করুন।
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {onUploadFile && (
            <label
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100 ${
                disabled || uploadingIcon ? "pointer-events-none opacity-40" : ""
              }`}
            >
              <Upload size={11} />
              {uploadingIcon ? "Uploading..." : "Custom Icon"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleCustomIconSelect(e)}
                disabled={disabled || uploadingIcon}
                className="hidden"
              />
            </label>
          )}

          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={disabled || uploadingIcon || !value}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:border-amber-400 disabled:opacity-40"
          >
            <RotateCcw size={11} />
            Auto Default
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="mb-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10px] text-rose-600">
          {uploadError}
        </p>
      )}

      {categoryName.trim() && (
        <div className="mb-3">
          <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
            Recommended for {categoryName}
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {suggestedIcons.map((iconName) => {
              const selected = value === iconName;

              return (
                <button
                  key={iconName}
                  type="button"
                  title={iconName}
                  aria-label={`Select recommended ${iconName} icon`}
                  aria-pressed={selected}
                  onClick={() => onChange(selected ? null : iconName)}
                  disabled={disabled || uploadingIcon}
                  className={`flex h-9 items-center justify-center rounded-lg border transition disabled:opacity-40 ${
                    selected
                      ? "border-[#D6A419] bg-amber-100 text-[#12233F]"
                      : "border-slate-200 bg-white text-slate-500 hover:border-amber-400"
                  }`}
                >
                  <CategoryIcon icon={iconName} name="" size={18} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
        All icons
      </p>
      <div className="grid grid-cols-7 gap-1.5">
        {CATEGORY_ICON_OPTIONS.map((iconName) => {
          const selected = value === iconName;

          return (
            <button
              key={iconName}
              type="button"
              title={iconName}
              aria-label={`Select ${iconName} icon`}
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : iconName)}
              disabled={disabled || uploadingIcon}
              className={`flex h-9 items-center justify-center rounded-lg border transition disabled:opacity-40 ${
                selected
                  ? "border-[#D6A419] bg-amber-100 text-[#12233F]"
                  : "border-slate-200 bg-white text-slate-500 hover:border-amber-400"
              }`}
            >
              <CategoryIcon icon={iconName} name="" size={18} />
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-lg bg-white px-3 py-2">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-amber-50 text-[#D6A419]">
          <CategoryIcon icon={previewIcon} name={categoryName} size={23} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-slate-700">
            {isCustomUploaded
              ? "Custom Uploaded Icon"
              : value
                ? "Manual Icon"
                : "Automatic Default Icon"}
          </p>
          <p className="truncate text-[10px] text-slate-400">
            {isCustomUploaded ? "Uploaded image icon" : previewIcon}
          </p>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// CATEGORY IMAGE UPLOADER (FOR HOMEPAGE SLIDER)
// =====================================================

function AdminCategoryImageUploader({
  value,
  categoryName,
  onChange,
  onUploadFile,
  disabled = false,
  title = "Category Image (Slide Category)",
  description = "হোমপেজের Category Slider-এ গোল কার্ডে এই ছবিটি দেখাবে।",
}: {
  value: string | null;
  categoryName: string;
  onChange: (imageUrl: string | null) => void;
  onUploadFile: (file: File) => Promise<string>;
  disabled?: boolean;
  title?: string;
  description?: string;
}) {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFileSelect(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setUploadingImage(true);
      setUploadError("");
      const url = await onUploadFile(file);
      onChange(url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি।",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-700">
            {title}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            {description}
          </p>
        </div>

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={disabled || uploadingImage}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1.5 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
          >
            <Trash2 size={11} />
            Remove
          </button>
        )}
      </div>

      {uploadError && (
        <p className="mb-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10px] text-rose-600">
          {uploadError}
        </p>
      )}

      <div className="flex items-center gap-3 rounded-lg bg-white p-2.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
          {value ? (
            <img
              src={value}
              alt={categoryName || "Category"}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon size={20} className="text-slate-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <label
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-[#12233F] hover:border-amber-400 hover:bg-amber-50 ${
              disabled || uploadingImage ? "pointer-events-none opacity-40" : ""
            }`}
          >
            <Upload size={13} />
            {uploadingImage
              ? "Uploading..."
              : value
                ? "Change Image"
                : "Upload Category Image"}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileSelect(e)}
              disabled={disabled || uploadingImage}
              className="hidden"
            />
          </label>
          <p className="mt-1 text-[10px] text-slate-400">
            JPG, PNG বা WebP (সর্বোচ্চ ৫ MB, বর্গাকার ছবি সেরা)
          </p>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// CATEGORY MODAL
// =====================================================

export default function CategoryModal({
  open,
  onClose,
  onCreated,
}: CategoryModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedMainCategory, setSelectedMainCategory] =
    useState<Category | null>(null);

  const [currentParent, setCurrentParent] =
    useState<Category | null>(null);

  const [categoryPath, setCategoryPath] = useState<PathItem[]>([]);

  const [mainCategoryName, setMainCategoryName] = useState("");
  const [mainCategoryIcon, setMainCategoryIcon] =
    useState<string | null>(null);
  const [mainCategoryImage, setMainCategoryImage] =
    useState<string | null>(null);

  const [subcategoryName, setSubcategoryName] = useState("");
  const [subcategoryImage, setSubcategoryImage] =
    useState<string | null>(null);

  const [editingCategoryId, setEditingCategoryId] =
    useState<string | null>(null);

  const [categoryNameDraft, setCategoryNameDraft] = useState("");

  const [savingCategoryName, setSavingCategoryName] = useState(false);

  const [editingCategoryIconId, setEditingCategoryIconId] =
    useState<string | null>(null);

  const [categoryIconDraft, setCategoryIconDraft] =
    useState<string | null>(null);

  const [savingCategoryIcon, setSavingCategoryIcon] = useState(false);

  const [editingCategoryImageId, setEditingCategoryImageId] =
    useState<string | null>(null);

  const [categoryImageDraft, setCategoryImageDraft] =
    useState<string | null>(null);

  const [savingCategoryImage, setSavingCategoryImage] = useState(false);

  const [pasteText, setPasteText] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const [mode, setMode] = useState<Mode>("manual");

  const [loading, setLoading] = useState(false);

  const [fetchingCategories, setFetchingCategories] = useState(false);

  const [savingOrder, setSavingOrder] = useState(false);

  const [orderChanged, setOrderChanged] = useState(false);

  const [draggingId, setDraggingId] = useState<string | null>(null);

  const [error, setError] = useState("");

  // =====================================================
  // CATEGORY LISTS
  // =====================================================

  const mainCategories = useMemo(
    () =>
      categories
        .filter((item) => item.parentId === null)
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder ||
            a.name.localeCompare(b.name),
        ),
    [categories],
  );

  const currentChildren = useMemo(
    () =>
      currentParent
        ? categories
            .filter((item) => item.parentId === currentParent.id)
            .sort(
              (a, b) =>
                a.sortOrder - b.sortOrder ||
                a.name.localeCompare(b.name),
            )
        : [],
    [categories, currentParent],
  );

  // =====================================================
  // AUTH
  // =====================================================

  async function getToken() {
    const {
      data: { session },
      error: sessionError,
    } = await appAuth.getAuthSession();

    if (sessionError) throw sessionError;

    if (!session?.access_token) {
      throw new Error(
        "আপনার login session পাওয়া যায়নি। আবার login করুন।",
      );
    }

    return session.access_token;
  }

  // =====================================================
  // FETCH CATEGORIES
  // =====================================================

  async function fetchCategories(): Promise<Category[]> {
    try {
      setFetchingCategories(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/categories`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error || "Categories fetch করা যায়নি।",
        );
      }

      const items: Category[] = (result?.data ?? []).map(
        (item: Category) => ({
          ...item,
          sortOrder: Number(item.sortOrder ?? 0),
        }),
      );

      setCategories(items);

      return items;
    } finally {
      setFetchingCategories(false);
    }
  }

  // =====================================================
  // RESET
  // =====================================================

  function resetModal() {
    setSelectedMainCategory(null);
    setCurrentParent(null);
    setCategoryPath([]);

    setMainCategoryName("");
    setMainCategoryIcon(null);
    setMainCategoryImage(null);

    setSubcategoryName("");
    setSubcategoryImage(null);

    setPasteText("");
    setSuccessMessage("");

    setMode("manual");
    setError("");

    setLoading(false);
    setSavingOrder(false);
    setOrderChanged(false);
    setDraggingId(null);

    setEditingCategoryId(null);
    setCategoryNameDraft("");

    setEditingCategoryIconId(null);
    setCategoryIconDraft(null);

    setEditingCategoryImageId(null);
    setCategoryImageDraft(null);
  }

  useEffect(() => {
    if (!open) return;

    resetModal();

    void fetchCategories().catch((err: unknown) => {
      setError(
        err instanceof Error
          ? err.message
          : "Categories fetch করা যায়নি।",
      );
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleClose() {
    if (
      loading ||
      savingOrder ||
      savingCategoryName ||
      savingCategoryIcon ||
      savingCategoryImage
    ) {
      return;
    }

    resetModal();
    onClose();
  }

  // =====================================================
  // CATEGORY SELECTION
  // =====================================================

  function selectMainCategory(category: Category) {
    setSelectedMainCategory(category);
    setCurrentParent(category);

    setCategoryPath([
      {
        id: category.id,
        name: category.name,
      },
    ]);

    setSubcategoryName("");
    setSubcategoryImage(null);
    setError("");
    setSuccessMessage("");

    setMode("subcategory");
  }

  // =====================================================
  // CREATE CATEGORY
  // =====================================================

  async function uploadCategoryAsset(file: File): Promise<string> {
    if (!file.type.startsWith("image/")) {
      throw new Error("শুধু image ফাইল আপলোড করা যাবে।");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।");
    }

    const token = await getToken();
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_URL}/api/uploads/category-image`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();
    const uploadedUrl = result?.data?.url || result?.url;

    if (!response.ok || !uploadedUrl) {
      throw new Error(result?.error || "ছবি আপলোড করা যায়নি।");
    }

    return String(uploadedUrl);
  }

  async function createOneCategory(
    name: string,
    parentId: string | null,
    icon?: string | null,
    image?: string | null,
  ) {
    const token = await getToken();

    const response = await fetch(`${API_URL}/api/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        parentId,
        icon: parentId === null ? icon ?? null : null,
        image: image ?? null,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error || "Category create করা যায়নি।",
      );
    }

    if (!result?.data?.id) {
      throw new Error(
        "Category তৈরি হয়েছে কিন্তু ID পাওয়া যায়নি।",
      );
    }

    return result.data as Category;
  }

  // =====================================================
  // UPDATE CATEGORY NAME
  // =====================================================

  async function handleSaveCategoryName(category: Category) {
    const name = categoryNameDraft.trim();

    if (!name) {
      setError("Category name দিতে হবে।");
      return;
    }

    try {
      setSavingCategoryName(true);
      setError("");
      setSuccessMessage("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/categories/${encodeURIComponent(category.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result?.success || !result?.data?.id) {
        throw new Error(
          result?.error || "Category name update করা যায়নি।",
        );
      }

      const updatedCategory = result.data as Category;

      setCategories((previous) =>
        previous.map((item) =>
          item.id === updatedCategory.id
            ? updatedCategory
            : item,
        ),
      );

      setCurrentParent((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setSelectedMainCategory((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setCategoryPath((previous) =>
        previous.map((item) =>
          item.id === updatedCategory.id
            ? {
                ...item,
                name: updatedCategory.name,
              }
            : item,
        ),
      );

      setEditingCategoryId(null);

      setSuccessMessage(
        `Category name "${updatedCategory.name}" save হয়েছে।`,
      );

      onCreated?.();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Category name update করা যায়নি।",
      );
    } finally {
      setSavingCategoryName(false);
    }
  }

  // =====================================================
  // UPDATE MAIN CATEGORY ICON
  // =====================================================

  async function handleSaveCategoryIcon(category: Category) {
    if (category.parentId !== null) {
      setError("শুধু Main Category-তে Icon পরিবর্তন করা যাবে।");
      return;
    }

    try {
      setSavingCategoryIcon(true);
      setError("");
      setSuccessMessage("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/categories/${encodeURIComponent(category.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            icon: categoryIconDraft,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result?.success || !result?.data?.id) {
        throw new Error(
          result?.error || "Category icon update করা যায়নি।",
        );
      }

      const updatedCategory = result.data as Category;

      setCategories((previous) =>
        previous.map((item) =>
          item.id === updatedCategory.id
            ? updatedCategory
            : item,
        ),
      );

      setCurrentParent((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setSelectedMainCategory((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setEditingCategoryIconId(null);
      setCategoryIconDraft(null);

      setSuccessMessage(
        categoryIconDraft
          ? `${updatedCategory.name} icon save হয়েছে।`
          : `${updatedCategory.name} Default Icon-এ ফিরে গেছে।`,
      );

      onCreated?.();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Category icon update করা যায়নি।",
      );
    } finally {
      setSavingCategoryIcon(false);
    }
  }

  // =====================================================
  // UPDATE MAIN CATEGORY IMAGE
  // =====================================================

  async function handleSaveCategoryImage(category: Category) {
    try {
      setSavingCategoryImage(true);
      setError("");
      setSuccessMessage("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/categories/${encodeURIComponent(category.id)}/image`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            image: categoryImageDraft,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result?.success || !result?.data?.id) {
        throw new Error(
          result?.error || "Category image update করা যায়নি।",
        );
      }

      const updatedCategory = result.data as Category;

      setCategories((previous) =>
        previous.map((item) =>
          item.id === updatedCategory.id ? { ...item, ...updatedCategory } : item,
        ),
      );

      setCurrentParent((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setSelectedMainCategory((previous) =>
        previous?.id === updatedCategory.id
          ? { ...previous, ...updatedCategory }
          : previous,
      );

      setEditingCategoryImageId(null);
      setCategoryImageDraft(null);

      setSuccessMessage(
        updatedCategory.image
          ? updatedCategory.parentId === null
            ? `${updatedCategory.name} image save হয়েছে (Category Slider-এ দেখাবে)।`
            : `${updatedCategory.name} image save হয়েছে।`
          : `${updatedCategory.name} image মুছে ফেলা হয়েছে।`,
      );

      onCreated?.();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Category image update করা যায়নি।",
      );
    } finally {
      setSavingCategoryImage(false);
    }
  }

  // =====================================================
  // CREATE MAIN CATEGORY
  // =====================================================

  async function handleCreateMainCategory() {
    const name = mainCategoryName.trim();

    if (!name) {
      setError("Main category name দিতে হবে।");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      const created = await createOneCategory(
        name,
        null,
        mainCategoryIcon,
        mainCategoryImage,
      );

      const items = await fetchCategories();

      const fresh =
        items.find((item) => item.id === created.id) ?? created;

      setMainCategoryName("");
      setMainCategoryIcon(null);
      setMainCategoryImage(null);

      selectMainCategory(fresh);

      setSuccessMessage(
        `"${fresh.name}" Main Category তৈরি হয়েছে।`,
      );

      onCreated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Category create করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // CREATE SUBCATEGORY
  // =====================================================

  async function handleAddSubcategory() {
    const name = subcategoryName.trim();

    if (!name) {
      setError("Subcategory name দিতে হবে।");
      return;
    }

    if (!currentParent) {
      setError("আগে একটি parent category select করুন।");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      const created = await createOneCategory(
        name,
        currentParent.id,
        null,
        subcategoryImage,
      );

      const items = await fetchCategories();

      const fresh =
        items.find((item) => item.id === created.id) ?? created;

      setSuccessMessage(
        `"${fresh.name}" যোগ হয়েছে: ${categoryPath
          .map((item) => item.name)
          .join(" > ")} > ${fresh.name}`,
      );

      setCurrentParent(fresh);

      setCategoryPath((previous) => [
        ...previous,
        {
          id: fresh.id,
          name: fresh.name,
        },
      ]);

      setSubcategoryName("");
    setSubcategoryImage(null);
      setMode("subcategory");

      onCreated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Subcategory create করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // BREADCRUMB
  // =====================================================

  function handlePathClick(index: number) {
    const item = categoryPath[index];
    if (!item) return;

    const category = categories.find(
      (entry) => entry.id === item.id,
    );

    if (!category) return;

    setCurrentParent(category);

    setCategoryPath((previous) =>
      previous.slice(0, index + 1),
    );

    setEditingCategoryImageId(null);
    setCategoryImageDraft(null);
    setSubcategoryImage(null);
    setError("");
    setMode("subcategory");
  }

  function handleChildClick(child: Category) {
    setCurrentParent(child);

    setCategoryPath((previous) => {
      const index = previous.findIndex(
        (item) => item.id === child.id,
      );

      if (index >= 0) {
        return previous.slice(0, index + 1);
      }

      return [
        ...previous,
        {
          id: child.id,
          name: child.name,
        },
      ];
    });

    setEditingCategoryImageId(null);
    setCategoryImageDraft(null);
    setSubcategoryImage(null);
    setError("");
  }

  function handleBack() {
    setEditingCategoryImageId(null);
    setCategoryImageDraft(null);
    setSubcategoryImage(null);
    if (categoryPath.length <= 1) {
      setSelectedMainCategory(null);
      setCurrentParent(null);
      setCategoryPath([]);
      setMode("manual");
      setError("");
      return;
    }

    const nextPath = categoryPath.slice(0, -1);

    const previous = categories.find(
      (item) => item.id === nextPath[nextPath.length - 1].id,
    );

    if (!previous) return;

    setCategoryPath(nextPath);
    setCurrentParent(previous);
    setMode("subcategory");
    setError("");
  }

  // =====================================================
  // DRAG AND DROP
  // =====================================================

  function handleDrop(
    draggedId: string,
    targetId: string,
    parentId: string | null,
  ) {
    if (draggedId === targetId) return;

    const siblings = categories
      .filter((item) => item.parentId === parentId)
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.name.localeCompare(b.name),
      );

    const fromIndex = siblings.findIndex(
      (item) => item.id === draggedId,
    );

    const toIndex = siblings.findIndex(
      (item) => item.id === targetId,
    );

    if (fromIndex < 0 || toIndex < 0) return;

    const reordered = [...siblings];

    const [moved] = reordered.splice(fromIndex, 1);

    reordered.splice(toIndex, 0, moved);

    const orderMap = new Map(
      reordered.map((item, index) => [
        item.id,
        index + 1,
      ]),
    );

    setCategories((previous) =>
      previous.map((item) => {
        const newOrder = orderMap.get(item.id);

        return newOrder === undefined
          ? item
          : {
              ...item,
              sortOrder: newOrder,
            };
      }),
    );

    setOrderChanged(true);
    setDraggingId(null);
    setError("");
    setSuccessMessage("");
  }

  // =====================================================
  // SAVE ORDER
  // =====================================================

  async function handleSaveOrder() {
    try {
      setSavingOrder(true);
      setError("");
      setSuccessMessage("");

      const token = await getToken();

      const parentId = currentParent?.id ?? null;

      const siblings = categories
        .filter((item) => item.parentId === parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const response = await fetch(
        `${API_URL}/api/categories/reorder`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            parentId,
            categoryIds: siblings.map((item) => item.id),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error || "Category order save করা যায়নি।",
        );
      }

      await fetchCategories();

      setOrderChanged(false);

      setSuccessMessage(
        "Category order সফলভাবে সংরক্ষণ হয়েছে।",
      );

      onCreated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Category order save করা যায়নি।",
      );
    } finally {
      setSavingOrder(false);
    }
  }

  // =====================================================
  // PARSE PASTE TREE
  // =====================================================

  function parseIndentedText(text: string): PasteNode[] {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.replace(/\t/g, "    "))
      .filter((line) => line.trim());

    const roots: PasteNode[] = [];

    const stack: {
      level: number;
      node: PasteNode;
    }[] = [];

    for (const line of lines) {
      const spaces = line.match(/^ */)?.[0].length ?? 0;

      const level = Math.floor(spaces / 2);

      const node: PasteNode = {
        name: line.trim(),
        children: [],
      };

      while (
        stack.length &&
        stack[stack.length - 1].level >= level
      ) {
        stack.pop();
      }

      if (!stack.length) {
        roots.push(node);
      } else {
        stack[stack.length - 1].node.children.push(node);
      }

      stack.push({
        level,
        node,
      });
    }

    return roots;
  }

  // =====================================================
  // RECURSIVE PASTE CREATE
  // =====================================================

  async function createPasteTree(
    nodes: PasteNode[],
    parentId: string | null,
    token: string,
    known: Category[],
    counts: {
      created: number;
      reused: number;
    },
  ): Promise<void> {
    for (const node of nodes) {
      const normalized = normalizeCategoryName(node.name);

      let category = known.find(
        (item) =>
          item.parentId === parentId &&
          normalizeCategoryName(item.name) === normalized,
      );

      if (category) {
        counts.reused++;

        await createPasteTree(
          node.children,
          category.id,
          token,
          known,
          counts,
        );

        continue;
      }

      const response = await fetch(
        `${API_URL}/api/categories`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: node.name,
            parentId,
            icon:
              parentId === null
                ? getCategoryIconForName(node.name)
                : null,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result?.data?.id) {
        throw new Error(
          result?.error ||
            `"${node.name}" create করা যায়নি।`,
        );
      }

      category = result.data as Category;

      known.push(category);

      counts.created++;

      await createPasteTree(
        node.children,
        category.id,
        token,
        known,
        counts,
      );
    }
  }

  // =====================================================
  // PASTE SUBMIT
  // =====================================================

  async function handlePasteSubmit(text = pasteText) {
    if (!text.trim()) {
      setError("Category list paste করুন।");
      return;
    }

    try {
      const tree = parseIndentedText(text);

      if (!tree.length) {
        setError("কোনো valid category পাওয়া যায়নি।");
        return;
      }

      setLoading(true);
      setError("");
      setSuccessMessage("");

      const token = await getToken();

      const known = await fetchCategories();

      const counts = {
        created: 0,
        reused: 0,
      };

      await createPasteTree(
        tree,
        null,
        token,
        known,
        counts,
      );

      setPasteText("");

      await fetchCategories();

      setSuccessMessage(
        `${counts.created}টি নতুন category তৈরি হয়েছে; ${counts.reused}টি আগে থেকেই ছিল।`,
      );

      setMode("manual");

      onCreated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Category list create করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // RENDER
  // =====================================================

  if (!open) return null;

  const displayedCategories = currentParent
    ? currentChildren
    : mainCategories;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#12233F]">
              Add & Arrange Categories
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Drag categories to change their display order
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={
              loading ||
              savingOrder ||
              savingCategoryName ||
              savingCategoryIcon ||
              savingCategoryImage
            }
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">

          {/* MODE */}

          <div className="mb-5 flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode(currentParent ? "subcategory" : "manual");
                setError("");
              }}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold ${
                mode !== "paste"
                  ? "bg-white text-[#12233F] shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Manual
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("paste");
                setError("");
              }}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold ${
                mode === "paste"
                  ? "bg-white text-[#12233F] shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Paste List
            </button>
          </div>

          {/* ERROR */}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs text-rose-600">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {successMessage && (
            <div className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
              {successMessage}
            </div>
          )}

          {fetchingCategories && categories.length === 0 && (
            <p className="mb-4 text-xs text-slate-500">
              Categories loading...
            </p>
          )}

          {/* ================================================= */}
          {/* MANUAL MODE */}
          {/* ================================================= */}

          {mode === "manual" && (
            <>
              {/* CREATE MAIN CATEGORY */}

              <div className="mb-6">
                <label className="mb-2 block text-xs font-bold text-slate-700">
                  Main Category
                </label>

                <input
                  value={mainCategoryName}
                  onChange={(event) => {
                    setMainCategoryName(event.target.value);
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      void handleCreateMainCategory();
                    }
                  }}
                  placeholder="Example: Grocery"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#12233F]"
                />

                <div className="mt-3 space-y-3">
                  <AdminCategoryIconPicker
                    value={mainCategoryIcon}
                    categoryName={mainCategoryName}
                    onChange={setMainCategoryIcon}
                    onUploadFile={uploadCategoryAsset}
                    disabled={loading}
                  />

                  <AdminCategoryImageUploader
                    value={mainCategoryImage}
                    categoryName={mainCategoryName}
                    onChange={setMainCategoryImage}
                    onUploadFile={uploadCategoryAsset}
                    disabled={loading}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void handleCreateMainCategory()}
                  disabled={loading || !mainCategoryName.trim()}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <Plus size={14} />
                  {loading ? "Saving..." : "Create Main Category"}
                </button>
              </div>

              {/* MAIN CATEGORY LIST */}

              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700">
                  Main Categories
                </p>

                <span className="text-right text-[10px] text-slate-400">
                  {mainCategories.length} categories · Scroll to view all
                </span>
              </div>

              {mainCategories.length === 0 ? (
                <p className="rounded-xl border border-dashed p-5 text-center text-xs text-slate-400">
                  এখনো কোনো main category নেই।
                </p>
              ) : (
                <div className="max-h-[35vh] space-y-2 overflow-y-auto overscroll-contain pr-1">
                  {mainCategories.map((category) => {
                    const count = categories.filter(
                      (item) => item.parentId === category.id,
                    ).length;

                    const previewIcon =
                      category.icon ||
                      getCategoryIconForName(category.name);

                    return (
                      <div
                        key={category.id}
                        draggable={!loading && !savingOrder}
                        onDragStart={() =>
                          setDraggingId(category.id)
                        }
                        onDragOver={(event) =>
                          event.preventDefault()
                        }
                        onDrop={() =>
                          draggingId &&
                          handleDrop(
                            draggingId,
                            category.id,
                            null,
                          )
                        }
                        onDragEnd={() => setDraggingId(null)}
                        className={`flex items-center gap-2 rounded-xl border p-2 ${
                          draggingId === category.id
                            ? "border-[#D6A419] bg-amber-50 opacity-60"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <span
                          title="Drag to reorder"
                          className="cursor-grab touch-none px-1 text-slate-400 active:cursor-grabbing"
                        >
                          <GripVertical size={20} />
                        </span>

                        {/* MAIN CATEGORY ICON */}

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#D6A419]">
                          <CategoryIcon
                            icon={previewIcon}
                            name={category.name}
                            size={22}
                          />
                        </div>

                        {/* ICON EDIT */}

                        {editingCategoryIconId === category.id ? (
                          <div className="min-w-0 flex-1 space-y-2">
                            <AdminCategoryIconPicker
                              value={categoryIconDraft}
                              categoryName={category.name}
                              onChange={setCategoryIconDraft}
                              onUploadFile={uploadCategoryAsset}
                              disabled={savingCategoryIcon}
                            />

                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleSaveCategoryIcon(category)
                                }
                                disabled={savingCategoryIcon}
                                className="rounded-lg bg-[#12233F] px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                              >
                                {savingCategoryIcon
                                  ? "Saving..."
                                  : "Save icon"}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryIconId(null);
                                  setCategoryIconDraft(null);
                                }}
                                disabled={savingCategoryIcon}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 disabled:opacity-40"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : editingCategoryImageId === category.id ? (
                          <div className="min-w-0 flex-1 space-y-2">
                            <AdminCategoryImageUploader
                              value={categoryImageDraft}
                              categoryName={category.name}
                              onChange={setCategoryImageDraft}
                              onUploadFile={uploadCategoryAsset}
                              disabled={savingCategoryImage}
                            />

                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleSaveCategoryImage(category)
                                }
                                disabled={savingCategoryImage}
                                className="rounded-lg bg-[#12233F] px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                              >
                                {savingCategoryImage
                                  ? "Saving..."
                                  : "Save image"}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryImageId(null);
                                  setCategoryImageDraft(null);
                                }}
                                disabled={savingCategoryImage}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 disabled:opacity-40"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : editingCategoryId === category.id ? (
                          /* NAME EDIT */

                          <form
                            onSubmit={(event) => {
                              event.preventDefault();
                              void handleSaveCategoryName(category);
                            }}
                            className="flex min-w-0 flex-1 items-center gap-1"
                          >
                            <input
                              autoFocus
                              value={categoryNameDraft}
                              onChange={(event) =>
                                setCategoryNameDraft(event.target.value)
                              }
                              disabled={savingCategoryName}
                              aria-label="Main category name"
                              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-2 text-xs outline-none focus:border-[#12233F]"
                            />

                            <button
                              type="submit"
                              disabled={
                                savingCategoryName ||
                                !categoryNameDraft.trim()
                              }
                              aria-label="Save category name"
                              className="rounded-lg bg-[#12233F] p-2 text-white disabled:opacity-40"
                            >
                              <Check size={14} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setEditingCategoryId(null)
                              }
                              disabled={savingCategoryName}
                              aria-label="Cancel category name edit"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-40"
                            >
                              <X size={14} />
                            </button>
                          </form>
                        ) : (
                          <>
                            {/* CATEGORY DETAILS */}

                            <button
                              type="button"
                              onClick={() =>
                                selectMainCategory(category)
                              }
                              disabled={
                                loading ||
                                savingOrder ||
                                savingCategoryName
                              }
                              className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1 text-left"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-semibold text-slate-800">
                                  {category.name}
                                </span>

                                <span className="mt-1 block text-[10px] text-slate-400">
                                  {count} subcategories
                                </span>
                              </span>

                              <ChevronRight
                                size={16}
                                className="text-slate-400"
                              />
                            </button>

                            {/* EDIT IMAGE (SLIDER) */}

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(null);
                                setEditingCategoryIconId(null);
                                setCategoryIconDraft(null);
                                setEditingCategoryImageId(category.id);
                                setCategoryImageDraft(category.image ?? null);
                                setError("");
                              }}
                              disabled={
                                loading ||
                                savingOrder ||
                                savingCategoryName ||
                                savingCategoryIcon ||
                                savingCategoryImage
                              }
                              aria-label={`Edit ${category.name} slider image`}
                              title="Edit category slider image"
                              className={`rounded-lg p-2 disabled:opacity-40 ${
                                category.image
                                  ? "text-emerald-600 hover:bg-emerald-50"
                                  : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                              }`}
                            >
                              <ImageIcon size={14} />
                            </button>

                            {/* EDIT ICON */}

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(null);
                                setEditingCategoryImageId(null);
                                setCategoryImageDraft(null);
                                setEditingCategoryIconId(category.id);
                                setCategoryIconDraft(
                                  category.icon ?? null,
                                );
                                setError("");
                              }}
                              disabled={
                                loading ||
                                savingOrder ||
                                savingCategoryName ||
                                savingCategoryIcon ||
                                savingCategoryImage
                              }
                              aria-label={`Edit ${category.name} icon`}
                              title="Edit category icon"
                              className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-40"
                            >
                              <Sparkles size={14} />
                            </button>

                            {/* EDIT NAME */}

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryIconId(null);
                                setCategoryIconDraft(null);
                                setEditingCategoryImageId(null);
                                setCategoryImageDraft(null);
                                setEditingCategoryId(category.id);
                                setCategoryNameDraft(category.name);
                                setError("");
                              }}
                              disabled={
                                loading ||
                                savingOrder ||
                                savingCategoryName
                              }
                              aria-label={`Edit ${category.name} name`}
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <Pencil size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SAVE MAIN ORDER */}

              {orderChanged && !currentParent && (
                <button
                  type="button"
                  onClick={() => void handleSaveOrder()}
                  disabled={savingOrder}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Save size={15} />
                  {savingOrder
                    ? "Saving order..."
                    : "Save Main Category Order"}
                </button>
              )}
            </>
          )}

          {/* ================================================= */}
          {/* SUBCATEGORY MODE */}
          {/* ================================================= */}

          {mode === "subcategory" && currentParent && (
            <>
              <button
                type="button"
                onClick={handleBack}
                disabled={loading || savingOrder}
                className="mb-4 flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#12233F]"
              >
                <ChevronLeft size={15} />
                Back
              </button>

              {/* BREADCRUMB */}

              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                Category Path
              </p>

              <div className="mb-5 flex flex-wrap items-center gap-1 rounded-xl border bg-slate-50 p-2">
                {categoryPath.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => handlePathClick(index)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        index === categoryPath.length - 1
                          ? "bg-[#12233F] text-white"
                          : "text-slate-500 hover:bg-white"
                      }`}
                    >
                      {item.name}
                    </button>

                    {index < categoryPath.length - 1 && (
                      <ChevronRight
                        size={12}
                        className="text-slate-300"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* CURRENT PARENT */}

              <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {currentParent.image ? (
                      <img
                        src={currentParent.image}
                        alt={currentParent.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={18} className="text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Current Parent
                    </p>

                    <p className="mt-0.5 truncate text-sm font-bold text-[#12233F]">
                      {currentParent.name}
                    </p>
                  </div>

                  {editingCategoryImageId !== currentParent.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(null);
                        setEditingCategoryIconId(null);
                        setCategoryIconDraft(null);
                        setEditingCategoryImageId(currentParent.id);
                        setCategoryImageDraft(currentParent.image ?? null);
                        setError("");
                      }}
                      disabled={
                        loading ||
                        savingOrder ||
                        savingCategoryName ||
                        savingCategoryIcon ||
                        savingCategoryImage
                      }
                      title="Edit image"
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold disabled:opacity-40 ${
                        currentParent.image
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50"
                      }`}
                    >
                      <ImageIcon size={12} />
                      {currentParent.image ? "Change Image" : "Add Image"}
                    </button>
                  )}
                </div>

                {editingCategoryImageId === currentParent.id && (
                  <div className="mt-3 space-y-2">
                    <AdminCategoryImageUploader
                      value={categoryImageDraft}
                      categoryName={currentParent.name}
                      onChange={setCategoryImageDraft}
                      onUploadFile={uploadCategoryAsset}
                      disabled={savingCategoryImage}
                      title={
                        currentParent.parentId === null
                          ? "Category Image (Slide Category)"
                          : "Subcategory Image"
                      }
                      description={
                        currentParent.parentId === null
                          ? "হোমপেজের Category Slider-এ গোল কার্ডে এই ছবিটি দেখাবে।"
                          : "এই subcategory-র জন্য ছবি আপলোড বা পরিবর্তন করুন।"
                      }
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveCategoryImage(currentParent)
                        }
                        disabled={savingCategoryImage}
                        className="rounded-lg bg-[#12233F] px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                      >
                        {savingCategoryImage ? "Saving..." : "Save image"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryImageId(null);
                          setCategoryImageDraft(null);
                        }}
                        disabled={savingCategoryImage}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-500 disabled:opacity-40"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <p className="mt-2 text-[10px] text-slate-500">
                  Subcategory ও Child Category-তে Icon নেই, তবে Image যোগ ও পরিবর্তন করা যাবে।
                </p>
              </div>

              {/* CHILDREN */}

              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-700">
                    Subcategories
                  </p>

                  <span className="text-right text-[10px] text-slate-400">
                    {currentChildren.length} categories · Scroll to view all
                  </span>
                </div>

                {currentChildren.length === 0 ? (
                  <p className="rounded-xl border border-dashed p-4 text-center text-xs text-slate-400">
                    কোনো subcategory নেই।
                  </p>
                ) : (
                  <div className="max-h-[35vh] space-y-2 overflow-y-auto overscroll-contain pr-1">
                    {currentChildren.map((child) => {
                      const childCount = categories.filter(
                        (item) => item.parentId === child.id,
                      ).length;

                      return (
                        <div
                          key={child.id}
                          draggable={!loading && !savingOrder}
                          onDragStart={() =>
                            setDraggingId(child.id)
                          }
                          onDragOver={(event) =>
                            event.preventDefault()
                          }
                          onDrop={() =>
                            draggingId &&
                            handleDrop(
                              draggingId,
                              child.id,
                              currentParent.id,
                            )
                          }
                          onDragEnd={() => setDraggingId(null)}
                          className={`flex items-center gap-2 rounded-xl border p-2 ${
                            draggingId === child.id
                              ? "border-[#D6A419] bg-amber-50 opacity-60"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <span
                            title="Drag to reorder"
                            className="cursor-grab touch-none px-1 text-slate-400 active:cursor-grabbing"
                          >
                            <GripVertical size={20} />
                          </span>

                          {/* CHILD CATEGORY THUMBNAIL */}

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                            {child.image ? (
                              <img
                                src={child.image}
                                alt={child.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon size={16} className="text-slate-400" />
                            )}
                          </div>

                          {/* CHILD CATEGORY IMAGE / NAME */}

                          {editingCategoryImageId === child.id ? (
                            <div className="min-w-0 flex-1 space-y-2">
                              <AdminCategoryImageUploader
                                value={categoryImageDraft}
                                categoryName={child.name}
                                onChange={setCategoryImageDraft}
                                onUploadFile={uploadCategoryAsset}
                                disabled={savingCategoryImage}
                                title="Subcategory Image"
                                description="এই subcategory-র জন্য ছবি আপলোড বা পরিবর্তন করুন।"
                              />

                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleSaveCategoryImage(child)
                                  }
                                  disabled={savingCategoryImage}
                                  className="rounded-lg bg-[#12233F] px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                                >
                                  {savingCategoryImage
                                    ? "Saving..."
                                    : "Save image"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCategoryImageId(null);
                                    setCategoryImageDraft(null);
                                  }}
                                  disabled={savingCategoryImage}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 disabled:opacity-40"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : editingCategoryId === child.id ? (
                            <form
                              onSubmit={(event) => {
                                event.preventDefault();
                                void handleSaveCategoryName(child);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-1"
                            >
                              <input
                                autoFocus
                                value={categoryNameDraft}
                                onChange={(event) =>
                                  setCategoryNameDraft(event.target.value)
                                }
                                disabled={savingCategoryName}
                                aria-label="Subcategory name"
                                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-2 text-xs outline-none focus:border-[#12233F]"
                              />

                              <button
                                type="submit"
                                disabled={
                                  savingCategoryName ||
                                  !categoryNameDraft.trim()
                                }
                                className="rounded-lg bg-[#12233F] p-2 text-white disabled:opacity-40"
                              >
                                <Check size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setEditingCategoryId(null)
                                }
                                disabled={savingCategoryName}
                                className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-40"
                              >
                                <X size={14} />
                              </button>
                            </form>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleChildClick(child)
                                }
                                disabled={
                                  loading ||
                                  savingOrder ||
                                  savingCategoryName
                                }
                                className="flex min-w-0 flex-1 items-center justify-between gap-2 py-2 text-left"
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-xs font-semibold text-slate-800">
                                    {child.name}
                                  </span>

                                  <span className="mt-1 block text-[10px] text-slate-400">
                                    {childCount
                                      ? `${childCount} child categories`
                                      : "Click to open"}
                                  </span>
                                </span>

                                <ChevronRight
                                  size={15}
                                  className="shrink-0 text-slate-400"
                                />
                              </button>

                              {/* EDIT SUBCATEGORY IMAGE */}

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryId(null);
                                  setEditingCategoryIconId(null);
                                  setCategoryIconDraft(null);
                                  setEditingCategoryImageId(child.id);
                                  setCategoryImageDraft(child.image ?? null);
                                  setError("");
                                }}
                                disabled={
                                  loading ||
                                  savingOrder ||
                                  savingCategoryName ||
                                  savingCategoryImage
                                }
                                aria-label={`Edit ${child.name} image`}
                                title="Edit subcategory image"
                                className={`rounded-lg p-2 disabled:opacity-40 ${
                                  child.image
                                    ? "text-emerald-600 hover:bg-emerald-50"
                                    : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                                }`}
                              >
                                <ImageIcon size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryImageId(null);
                                  setCategoryImageDraft(null);
                                  setEditingCategoryId(child.id);
                                  setCategoryNameDraft(child.name);
                                  setError("");
                                }}
                                disabled={
                                  loading ||
                                  savingOrder ||
                                  savingCategoryName
                                }
                                aria-label={`Edit ${child.name} name`}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                              >
                                <Pencil size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* SAVE CHILD ORDER */}

                {orderChanged && (
                  <button
                    type="button"
                    onClick={() => void handleSaveOrder()}
                    disabled={savingOrder}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save size={15} />
                    {savingOrder
                      ? "Saving order..."
                      : "Save Subcategory Order"}
                  </button>
                )}
              </div>

              {/* ADD SUBCATEGORY */}

              <label className="mb-2 block text-xs font-bold text-slate-700">
                New Subcategory
              </label>

              <div className="flex gap-2">
                <input
                  value={subcategoryName}
                  onChange={(event) => {
                    setSubcategoryName(event.target.value);
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      void handleAddSubcategory();
                    }
                  }}
                  placeholder={`Add under ${currentParent.name}`}
                  disabled={loading}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#12233F]"
                />

                <button
                  type="button"
                  onClick={() => void handleAddSubcategory()}
                  disabled={loading || !subcategoryName.trim()}
                  className="flex items-center gap-1 rounded-xl bg-[#12233F] px-4 py-3 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>

              <div className="mt-3">
                <AdminCategoryImageUploader
                  value={subcategoryImage}
                  categoryName={subcategoryName}
                  onChange={setSubcategoryImage}
                  onUploadFile={uploadCategoryAsset}
                  disabled={loading}
                  title="Subcategory Image (Optional)"
                  description="নতুন subcategory-র জন্য ছবি আপলোড করুন (পরেও পরিবর্তন করতে পারবেন)।"
                />
              </div>

              <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-[11px] leading-5 text-amber-700">
                নতুন category তৈরি হলে সেটি পরবর্তী parent হবে।
                Breadcrumb থেকে আগের level-এ ফিরতে পারবেন।
              </p>
            </>
          )}

          {/* ================================================= */}
          {/* PASTE MODE */}
          {/* ================================================= */}

          {mode === "paste" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  void handlePasteSubmit(
                    KIDS_FOOTWEAR_CATEGORY_TREE_TEXT,
                  );
                }}
                disabled={loading}
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500 px-4 py-3 text-xs font-semibold text-amber-800 disabled:opacity-40"
              >
                <Plus size={14} />
                {loading
                  ? "Creating..."
                  : "Create Kids Footwear Categories"}
              </button>

              <p className="mb-3 text-[11px] leading-5 text-slate-500">
                Fashion → Kid&apos;s Fashion → Footwear → Boys/Girls
                Footwear এবং তাদের product category তৈরি হবে।
                আগে থাকা category আবার তৈরি হবে না।
              </p>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  void handlePasteSubmit(FASHION_CATEGORY_TREE_TEXT);
                }}
                disabled={loading}
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#12233F] px-4 py-3 text-xs font-semibold text-[#12233F] disabled:opacity-40"
              >
                <Plus size={14} />
                {loading
                  ? "Creating..."
                  : "Create Fashion Categories"}
              </button>

              <p className="mb-4 text-[11px] leading-5 text-slate-500">
                Fashion-এর category tree তৈরি হবে। আগে থেকে থাকা
                একই parent-এর category পুনরায় তৈরি হবে না।
              </p>

              <div className="mb-2 flex items-center gap-2">
                <ClipboardList
                  size={15}
                  className="text-[#12233F]"
                />

                <p className="text-xs font-bold text-slate-700">
                  Paste Category Tree
                </p>
              </div>

              <p className="mb-2 text-[11px] text-slate-400">
                প্রতি level-এর জন্য 2 spaces ব্যবহার করুন।
              </p>

              <textarea
                value={pasteText}
                onChange={(event) => {
                  setPasteText(event.target.value);
                  setError("");
                }}
                disabled={loading}
                rows={12}
                placeholder={`Grocery
  Cooking Essentials
  Fruits & Vegetables
  Fish & Meat
  Dairy & Eggs`}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 font-mono text-xs leading-6 outline-none focus:border-[#12233F]"
              />

              <button
                type="button"
                onClick={() => void handlePasteSubmit()}
                disabled={loading || !pasteText.trim()}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#12233F] px-4 py-3 text-xs font-semibold text-white disabled:opacity-40"
              >
                <Plus size={14} />
                {loading ? "Creating..." : "Create Category Tree"}
              </button>
            </>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex shrink-0 justify-end border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={
              loading ||
              savingOrder ||
              savingCategoryName ||
              savingCategoryIcon ||
              savingCategoryImage
            }
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-40"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
