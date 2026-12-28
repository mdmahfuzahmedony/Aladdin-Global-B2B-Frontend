"use client";

import { useState } from "react";
import { TicketPercent, Copy, Check, Search, Clock3, ShoppingBag, Tag, Sparkles, CalendarDays, ArrowRight, Gift } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type Status = "AVAILABLE" | "USED" | "EXPIRED";
type Text = [bn: string, en: string];
type Coupon = {
  id: number; code: string; title: Text; description: Text; discount: Text;
  minimumOrder: number; maximumDiscount?: number; expiryDate: string; status: Status; color: string;
};

const coupons: Coupon[] = [
  { id: 1, code: "WELCOME20", title: ["স্বাগতম অফার", "Welcome Offer"], description: ["আপনার প্রথম অর্ডারে ২০% ছাড় পান।", "Get 20% discount on your first order."], discount: ["২০% ছাড়", "20% OFF"], minimumOrder: 1000, maximumDiscount: 500, expiryDate: "2026-12-30", status: "AVAILABLE", color: "bg-amber-100 text-amber-800" },
  { id: 2, code: "ALADDIN150", title: ["বিশেষ কেনাকাটার অফার", "Special Shopping Offer"], description: ["আপনার কেনাকাটায় বিশেষ ছাড় উপভোগ করুন।", "Enjoy a special discount on your purchase."], discount: ["৳১৫০ ছাড়", "৳150 OFF"], minimumOrder: 1500, expiryDate: "2026-12-20", status: "AVAILABLE", color: "bg-blue-100 text-blue-800" },
  { id: 3, code: "SAVE10", title: ["বাড়তি সাশ্রয়", "Extra Savings"], description: ["নির্দিষ্ট পণ্যে ১০% সাশ্রয় করুন।", "Save 10% on eligible products."], discount: ["১০% ছাড়", "10% OFF"], minimumOrder: 2000, maximumDiscount: 300, expiryDate: "2026-12-15", status: "AVAILABLE", color: "bg-green-100 text-green-800" },
  { id: 4, code: "SHOP500", title: ["কেনাকাটায় ছাড়", "Shopping Discount"], description: ["আগের একটি অর্ডারে ছাড় দেওয়া হয়েছে।", "Discount applied to a previous order."], discount: ["৳৫০০ ছাড়", "৳500 OFF"], minimumOrder: 3000, expiryDate: "2026-10-20", status: "USED", color: "bg-purple-100 text-purple-800" },
  { id: 5, code: "FLASH25", title: ["ফ্ল্যাশ সেল কুপন", "Flash Sale Coupon"], description: ["সীমিত সময়ের কেনাকাটার ছাড়।", "Limited-time shopping discount."], discount: ["২৫% ছাড়", "25% OFF"], minimumOrder: 2500, maximumDiscount: 600, expiryDate: "2026-10-10", status: "EXPIRED", color: "bg-rose-100 text-rose-800" },
];

function useText() {
  const { language } = useLanguage();
  const tr = (bn: string, en: string) => (language === "bn" ? bn : en);
  return { tr, locale: language === "bn" ? "bn-BD" : "en-BD" };
}

function CouponCard({ coupon, onCopy, copied }: { coupon: Coupon; onCopy: (code: string) => void; copied: boolean }) {
  const { tr, locale } = useText();
  const available = coupon.status === "AVAILABLE";
  const statusLabel = { AVAILABLE: tr("ব্যবহারযোগ্য", "AVAILABLE"), USED: tr("ব্যবহৃত", "USED"), EXPIRED: tr("মেয়াদ শেষ", "EXPIRED") }[coupon.status];
  const badge = { AVAILABLE: "bg-green-50 text-green-700", USED: "bg-blue-50 text-blue-700", EXPIRED: "bg-rose-50 text-rose-700" }[coupon.status];
  const row = "flex items-center gap-2 text-xs text-slate-600";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex min-h-[175px]">
        <div className={`relative flex w-[115px] shrink-0 flex-col items-center justify-center overflow-hidden border-r-2 border-dashed border-white/70 px-2 text-center sm:w-[145px] ${coupon.color}`}>
          <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50" />
          <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50" />
          <TicketPercent size={27} className="mb-3" />
          <p className="text-xl font-extrabold sm:text-2xl">{tr(...coupon.discount)}</p>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-wider">{tr("কুপন", "Coupon")}</p>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#12233F] sm:text-lg">{tr(...coupon.title)}</h3>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${badge}`}>{statusLabel}</span>
            </div>
            <p className="text-xs leading-5 text-slate-500 sm:text-sm">{tr(...coupon.description)}</p>
            <div className="mt-3 space-y-1.5">
              <p className={row}><ShoppingBag size={14} className="text-[#D6A419]" />{tr("সর্বনিম্ন অর্ডার", "Min. Order")}: ৳{coupon.minimumOrder.toLocaleString(locale)}</p>
              {coupon.maximumDiscount && (
                <p className={row}><Tag size={14} className="text-[#D6A419]" />{tr("সর্বোচ্চ ছাড়", "Maximum Discount")}: ৳{coupon.maximumDiscount.toLocaleString(locale)}</p>
              )}
              <p className={row}><CalendarDays size={14} className="text-[#D6A419]" />{tr("মেয়াদ", "Expires")}: {new Date(coupon.expiryDate).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-3">
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold tracking-wider text-[#12233F]">{coupon.code}</span>
            {available ? (
              <button type="button" onClick={() => onCopy(coupon.code)} className="inline-flex items-center gap-2 rounded-lg bg-[#12233F] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1d3a60]">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? tr("কপি হয়েছে", "Copied") : tr("কোড কপি করুন", "Copy Code")}
              </button>
            ) : (
              <span className="text-xs font-semibold text-slate-400">{coupon.status === "USED" ? tr("ব্যবহার করা হয়েছে", "Already Used") : tr("মেয়াদ শেষ", "Expired")}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyCouponsPage() {
  const { tr, locale } = useText();
  const [activeTab, setActiveTab] = useState<"ALL" | Status>("ALL");
  const [search, setSearch] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  const count = (status: Status) => coupons.filter((c) => c.status === status).length;
  const num = (n: number) => n.toLocaleString(locale);

  const tabs = [
    { value: "ALL" as const, label: tr("সব কুপন", "All Coupons"), title: tr("মোট কুপন", "Total Coupons"), count: coupons.length, Icon: TicketPercent, color: "bg-amber-50 text-amber-600" },
    { value: "AVAILABLE" as const, label: tr("ব্যবহারযোগ্য", "Available"), title: tr("ব্যবহারযোগ্য", "Available"), count: count("AVAILABLE"), Icon: Gift, color: "bg-green-50 text-green-600" },
    { value: "USED" as const, label: tr("ব্যবহৃত", "Used"), title: tr("ব্যবহৃত", "Used"), count: count("USED"), Icon: Check, color: "bg-blue-50 text-blue-600" },
    { value: "EXPIRED" as const, label: tr("মেয়াদ শেষ", "Expired"), title: tr("মেয়াদ শেষ", "Expired"), count: count("EXPIRED"), Icon: Clock3, color: "bg-rose-50 text-rose-600" },
  ];

  const query = search.toLowerCase();
  const filtered = coupons.filter(
    (c) =>
      (activeTab === "ALL" || c.status === activeTab) &&
      [c.code, ...c.title].some((value) => value.toLowerCase().includes(query)),
  );

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 2000);
    } catch {
      setCopiedCode("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-6 sm:px-6 sm:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#D6A419]"><Gift size={17} />{tr("কাস্টমার রিওয়ার্ড", "Customer Rewards")}</div>
            <h1 className="text-2xl font-extrabold text-[#12233F] sm:text-3xl">{tr("আমার কুপন", "My Coupons")}</h1>
            <p className="mt-2 text-sm text-slate-500">{tr("আপনার কুপনগুলো দেখুন এবং বিশেষ ছাড় উপভোগ করুন।", "Manage your coupons and enjoy exclusive shopping discounts.")}</p>
          </div>
          <div className="flex w-fit items-center gap-3 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6A419] text-[#12233F]"><TicketPercent size={21} /></div>
            <div>
              <p className="text-xs text-slate-500">{tr("ব্যবহারযোগ্য কুপন", "Available Coupons")}</p>
              <p className="text-xl font-extrabold text-[#12233F]">{num(count("AVAILABLE"))}</p>
            </div>
          </div>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tabs.map(({ value, title, count, Icon, color }) => (
            <div key={value} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon size={20} /></div>
              <p className="text-xs text-slate-500 sm:text-sm">{title}</p>
              <p className="mt-1 text-2xl font-extrabold text-[#12233F]">{num(count)}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#12233F]">{tr("আপনার কুপনসমূহ", "Your Coupons")}</h2>
              <p className="mt-1 text-xs text-slate-500">{tr("আপনার সব ডিসকাউন্ট কুপন এখানে দেখুন।", "View and manage all your discount coupons.")}</p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tr("কুপন কোড খুঁজুন...", "Search coupon code...")} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-[#D6A419] focus:bg-white" />
            </div>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-100 pb-3">
            {tabs.map((tab) => (
              <button key={tab.value} type="button" onClick={() => setActiveTab(tab.value)} className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:text-sm ${activeTab === tab.value ? "bg-[#12233F] text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
                {tab.label}
                <span className={`rounded-full px-2 py-0.5 text-[10px] ${activeTab === tab.value ? "bg-white/15 text-white" : "bg-white text-slate-500"}`}>{num(tab.count)}</span>
              </button>
            ))}
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filtered.map((coupon) => (
                <CouponCard key={coupon.id} coupon={coupon} onCopy={handleCopy} copied={copiedCode === coupon.code} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-[#D6A419]"><TicketPercent size={30} /></div>
              <h3 className="text-lg font-bold text-[#12233F]">{tr("কোনো কুপন পাওয়া যায়নি", "No Coupons Found")}</h3>
              <p className="mt-2 max-w-sm text-sm text-slate-500">{tr("অন্য কোড লিখে বা অন্য বিভাগ বেছে আবার চেষ্টা করুন।", "No coupons match your search. Try another coupon code or select a different category.")}</p>
              <button type="button" onClick={() => { setSearch(""); setActiveTab("ALL"); }} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#D6A419] hover:underline">
                {tr("সব কুপন দেখুন", "View All Coupons")}<ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
          <Sparkles size={20} className="mt-0.5 shrink-0 text-[#D6A419]" />
          <div>
            <h3 className="text-sm font-bold text-[#12233F]">{tr("আরও সাশ্রয় করুন!", "Enjoy More Savings!")}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-600">{tr("অর্ডার করার আগে আপনার কুপনগুলো দেখে নিন এবং বিশেষ ছাড় উপভোগ করুন।", "Check your available coupons before placing an order to enjoy exclusive discounts.")}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
