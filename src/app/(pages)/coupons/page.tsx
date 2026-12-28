
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  TicketPercent,
  Copy,
  Check,
  Search,
  Clock3,
  ShoppingBag,
  Tag,
  Sparkles,
  CalendarDays,
  ArrowRight,
  Gift,
  RefreshCw,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import * as appAuth from "@/lib/auth-session";

type Status = "AVAILABLE" | "USED" | "EXPIRED";
type Text = [bn: string, en: string];

type Coupon = {
  id: string;
  code: string;
  titleBn: string;
  titleEn: string;
  descriptionBn?: string | null;
  descriptionEn?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minimumOrder: number;
  maximumDiscount?: number | null;
  startDate: string;
  expiryDate: string;
  usageLimit?: number | null;
  perCustomerLimit: number;
  totalUsed: number;
  customerUsedCount: number;
  isActive: boolean;
  status?: Status;
};

type CouponResponse = {
  success?: boolean;
  message?: string;
  data?: Coupon[] | { coupons?: Coupon[] };
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001"
).replace(/\/+$/, "");

function useText() {
  const { language } = useLanguage();

  const tr = (bn: string, en: string) =>
    language === "bn" ? bn : en;

  return {
    tr,
    locale: language === "bn" ? "bn-BD" : "en-BD",
    isBangla: language === "bn",
  };
}

function formatMoney(value: number, locale: string) {
  return `৳${Number(value || 0).toLocaleString(locale)}`;
}

function formatDate(value: string, locale: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCouponStatus(coupon: Coupon): Status {
  if (coupon.status) return coupon.status;

  const now = new Date();
  const startDate = new Date(coupon.startDate);
  const expiryDate = new Date(coupon.expiryDate);

  if (
    !coupon.isActive ||
    Number.isNaN(expiryDate.getTime()) ||
    expiryDate.getTime() < now.getTime()
  ) {
    return "EXPIRED";
  }

  if (
    Number.isNaN(startDate.getTime()) ||
    startDate.getTime() > now.getTime()
  ) {
    return "EXPIRED";
  }

  if (
    coupon.usageLimit !== null &&
    coupon.usageLimit !== undefined &&
    coupon.totalUsed >= coupon.usageLimit
  ) {
    return "EXPIRED";
  }

  if (coupon.customerUsedCount >= coupon.perCustomerLimit) {
    return "USED";
  }

  return "AVAILABLE";
}

function getDiscountLabel(coupon: Coupon, locale: string) {
  if (coupon.discountType === "PERCENTAGE") {
    const value = Number(coupon.discountValue);

    return locale === "bn-BD"
      ? `${value.toLocaleString(locale)}% ছাড়`
      : `${value.toLocaleString(locale)}% OFF`;
  }

  return locale === "bn-BD"
    ? `${formatMoney(coupon.discountValue, locale)} ছাড়`
    : `${formatMoney(coupon.discountValue, locale)} OFF`;
}

function CouponCard({
  coupon,
  onCopy,
  copied,
}: {
  coupon: Coupon;
  onCopy: (code: string) => void;
  copied: boolean;
}) {
  const { tr, locale } = useText();

  const status = getCouponStatus(coupon);
  const available = status === "AVAILABLE";

  const statusLabel: Record<Status, string> = {
    AVAILABLE: tr("ব্যবহারযোগ্য", "AVAILABLE"),
    USED: tr("ব্যবহৃত", "USED"),
    EXPIRED: tr("মেয়াদ শেষ", "EXPIRED"),
  };

  const badge: Record<Status, string> = {
    AVAILABLE: "bg-green-50 text-green-700",
    USED: "bg-blue-50 text-blue-700",
    EXPIRED: "bg-rose-50 text-rose-700",
  };

  const colors: Record<Status, string> = {
    AVAILABLE: "bg-amber-100 text-amber-800",
    USED: "bg-blue-100 text-blue-800",
    EXPIRED: "bg-rose-100 text-rose-800",
  };

  const title = tr(coupon.titleBn, coupon.titleEn);
  const description = tr(
    coupon.descriptionBn || "বিশেষ ছাড় উপভোগ করুন।",
    coupon.descriptionEn || "Enjoy this special discount.",
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex min-h-[175px]">
        <div
          className={`relative flex w-[115px] shrink-0 flex-col items-center justify-center overflow-hidden border-r-2 border-dashed border-white/70 px-2 text-center sm:w-[145px] ${colors[status]}`}
        >
          <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50" />
          <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50" />

          <TicketPercent size={27} className="mb-3" />

          <p className="text-xl font-extrabold sm:text-2xl">
            {getDiscountLabel(coupon, locale)}
          </p>

          <p className="mt-2 text-[10px] font-bold uppercase tracking-wider">
            {tr("কুপন", "Coupon")}
          </p>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#12233F] sm:text-lg">
                {title}
              </h3>

              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${badge[status]}`}
              >
                {statusLabel[status]}
              </span>
            </div>

            <p className="text-xs leading-5 text-slate-500 sm:text-sm">
              {description}
            </p>

            <div className="mt-3 space-y-1.5">
              <p className="flex items-center gap-2 text-xs text-slate-600">
                <ShoppingBag size={14} className="shrink-0 text-[#D6A419]" />
                {tr("সর্বনিম্ন অর্ডার", "Min. Order")}:{" "}
                {formatMoney(coupon.minimumOrder, locale)}
              </p>

              {coupon.maximumDiscount !== null &&
                coupon.maximumDiscount !== undefined &&
                coupon.discountType === "PERCENTAGE" && (
                  <p className="flex items-center gap-2 text-xs text-slate-600">
                    <Tag size={14} className="shrink-0 text-[#D6A419]" />
                    {tr("সর্বোচ্চ ছাড়", "Maximum Discount")}:{" "}
                    {formatMoney(coupon.maximumDiscount, locale)}
                  </p>
                )}

              <p className="flex items-center gap-2 text-xs text-slate-600">
                <CalendarDays size={14} className="shrink-0 text-[#D6A419]" />
                {tr("মেয়াদ", "Expires")}:{" "}
                {formatDate(coupon.expiryDate, locale)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-3">
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold tracking-wider text-[#12233F]">
              {coupon.code}
            </span>

            {available ? (
              <button
                type="button"
                onClick={() => onCopy(coupon.code)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#12233F] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1d3a60]"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied
                  ? tr("কপি হয়েছে", "Copied")
                  : tr("কোড কপি করুন", "Copy Code")}
              </button>
            ) : (
              <span className="text-xs font-semibold text-slate-400">
                {status === "USED"
                  ? tr("ব্যবহার করা হয়েছে", "Already Used")
                  : tr("মেয়াদ শেষ", "Expired")}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyCouponsPage() {
  const { tr, locale } = useText();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | Status>("ALL");
  const [search, setSearch] = useState("");
  const [copiedCode, setCopiedCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const auth = await appAuth.getAuthSession();
      const token = auth?.data?.session?.access_token;

      if (!token) {
        throw new Error(
          tr("লগইন করুন, তারপর কুপন দেখুন।", "Please log in to view your coupons."),
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/api/customer/coupons/my`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        },
      );

      const result: CouponResponse = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message ||
            tr("কুপন লোড করা যায়নি।", "Failed to load coupons."),
        );
      }

      const rawCoupons = Array.isArray(result.data)
        ? result.data
        : result.data?.coupons || [];

      setCoupons(rawCoupons);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tr("কিছু একটা সমস্যা হয়েছে।", "Something went wrong."),
      );
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }, [tr]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const count = (status: Status) =>
    coupons.filter((coupon) => getCouponStatus(coupon) === status).length;

  const num = (value: number) => value.toLocaleString(locale);

  const tabs = [
    {
      value: "ALL" as const,
      label: tr("সব কুপন", "All Coupons"),
      title: tr("মোট কুপন", "Total Coupons"),
      count: coupons.length,
      Icon: TicketPercent,
      color: "bg-amber-50 text-amber-600",
    },
    {
      value: "AVAILABLE" as const,
      label: tr("ব্যবহারযোগ্য", "Available"),
      title: tr("ব্যবহারযোগ্য", "Available"),
      count: count("AVAILABLE"),
      Icon: Gift,
      color: "bg-green-50 text-green-600",
    },
    {
      value: "USED" as const,
      label: tr("ব্যবহৃত", "Used"),
      title: tr("ব্যবহৃত", "Used"),
      count: count("USED"),
      Icon: Check,
      color: "bg-blue-50 text-blue-600",
    },
    {
      value: "EXPIRED" as const,
      label: tr("মেয়াদ শেষ", "Expired"),
      title: tr("মেয়াদ শেষ", "Expired"),
      count: count("EXPIRED"),
      Icon: Clock3,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return coupons.filter((coupon) => {
      const status = getCouponStatus(coupon);

      const matchesTab =
        activeTab === "ALL" || status === activeTab;

      const matchesSearch =
        !query ||
        coupon.code.toLowerCase().includes(query) ||
        coupon.titleBn.toLowerCase().includes(query) ||
        coupon.titleEn.toLowerCase().includes(query);

      return matchesTab && matchesSearch;
    });
  }, [coupons, activeTab, search]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 2000);
    } catch {
      setError(
        tr("কোড কপি করা যায়নি।", "Could not copy coupon code."),
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-6 sm:px-6 sm:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#D6A419]">
              <Gift size={17} />
              {tr("কাস্টমার রিওয়ার্ড", "Customer Rewards")}
            </div>

            <h1 className="text-2xl font-extrabold text-[#12233F] sm:text-3xl">
              {tr("আমার কুপন", "My Coupons")}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {tr(
                "আপনার কুপনগুলো দেখুন এবং বিশেষ ছাড় উপভোগ করুন।",
                "Manage your coupons and enjoy exclusive shopping discounts.",
              )}
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6A419] text-[#12233F]">
              <TicketPercent size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                {tr("ব্যবহারযোগ্য কুপন", "Available Coupons")}
              </p>
              <p className="text-xl font-extrabold text-[#12233F]">
                {num(count("AVAILABLE"))}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tabs.map(({ value, title, count: total, Icon, color }) => (
            <div
              key={value}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
              >
                <Icon size={20} />
              </div>

              <p className="text-xs text-slate-500 sm:text-sm">{title}</p>

              <p className="mt-1 text-2xl font-extrabold text-[#12233F]">
                {num(total)}
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#12233F]">
                {tr("আপনার কুপনসমূহ", "Your Coupons")}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {tr(
                  "আপনার সব ডিসকাউন্ট কুপন এখানে দেখুন।",
                  "View and manage all your discount coupons.",
                )}
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={tr(
                  "কুপন কোড খুঁজুন...",
                  "Search coupon code...",
                )}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-[#D6A419] focus:bg-white"
              />
            </div>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-100 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === tab.value
                    ? "bg-[#12233F] text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === tab.value
                      ? "bg-white/15 text-white"
                      : "bg-white text-slate-500"
                  }`}
                >
                  {num(tab.count)}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <RefreshCw className="mb-3 animate-spin text-[#D6A419]" size={30} />
              <p className="text-sm text-slate-500">
                {tr("কুপন লোড হচ্ছে...", "Loading coupons...")}
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-rose-600">{error}</p>

              <button
                type="button"
                onClick={fetchCoupons}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#12233F] px-4 py-2.5 text-sm font-bold text-white"
              >
                <RefreshCw size={15} />
                {tr("আবার চেষ্টা করুন", "Try Again")}
              </button>
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filtered.map((coupon) => (
                <CouponCard
                  key={coupon.id}
                  coupon={coupon}
                  onCopy={handleCopy}
                  copied={copiedCode === coupon.code}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-[#D6A419]">
                <TicketPercent size={30} />
              </div>

              <h3 className="text-lg font-bold text-[#12233F]">
                {tr("কোনো কুপন পাওয়া যায়নি", "No Coupons Found")}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {tr(
                  "অন্য কোড লিখে বা অন্য বিভাগ বেছে আবার চেষ্টা করুন।",
                  "No coupons match your search. Try another coupon code or select a different category.",
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveTab("ALL");
                }}
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#D6A419] hover:underline"
              >
                {tr("সব কুপন দেখুন", "View All Coupons")}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
          <Sparkles size={20} className="mt-0.5 shrink-0 text-[#D6A419]" />

          <div>
            <h3 className="text-sm font-bold text-[#12233F]">
              {tr("আরও সাশ্রয় করুন!", "Enjoy More Savings!")}
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              {tr(
                "অর্ডার করার আগে আপনার কুপনগুলো দেখে নিন এবং বিশেষ ছাড় উপভোগ করুন।",
                "Check your available coupons before placing an order to enjoy exclusive discounts.",
              )}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
