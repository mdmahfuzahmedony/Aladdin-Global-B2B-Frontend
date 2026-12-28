"use client";

import Link from "next/link";
import { ShieldCheck, Award, BadgeCheck, Star, CheckCircle2, ArrowRight, Globe, Lock, Landmark, FileCheck2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/* আসল সার্টিফিকেটের ছবি /public/certificates/ ফোল্ডারে রাখবে। */

const COLOR_MAP = {
  blue: { bg: "bg-blue-50 border-blue-100", icon: "text-blue-600", badge: "bg-blue-100 text-blue-700" },
  emerald: { bg: "bg-emerald-50 border-emerald-100", icon: "text-emerald-600", badge: "bg-emerald-100 text-emerald-700" },
  amber: { bg: "bg-amber-50 border-amber-100", icon: "text-amber-600", badge: "bg-amber-100 text-amber-700" },
  purple: { bg: "bg-purple-50 border-purple-100", icon: "text-purple-600", badge: "bg-purple-100 text-purple-700" },
  rose: { bg: "bg-rose-50 border-rose-100", icon: "text-rose-600", badge: "bg-rose-100 text-rose-700" },
  slate: { bg: "bg-slate-50 border-slate-200", icon: "text-slate-600", badge: "bg-slate-100 text-slate-700" },
};

const eyebrow = "text-xs font-bold uppercase tracking-wider text-[#b48a08]";

export default function CertifiedPage() {
  const { language } = useLanguage();
  const tr = (bn: string, en: string) => (language === "bn" ? bn : en);

  const headline = tr("Aladdin Global B2B — স্বীকৃত ও বিশ্বস্ত প্রতিষ্ঠান", "Aladdin Global B2B: a recognised and trusted business");
  const slogan = tr("যাচাইকৃত। নিয়মনীতি অনুসরণকারী। বিশ্বাসের প্রতীক।", "Verified. Compliant. A symbol of trust.");
  const bsti = tr("বাংলাদেশ স্ট্যান্ডার্ডস অ্যান্ড টেস্টিং ইনস্টিটিউশন", "Bangladesh Standards and Testing Institution");

  // যে সনদ আপনার কাছে নেই, সেই ব্লকটা পুরো মুছে দিন
  const certificates = [
    { id: "trade-license", Icon: Landmark, color: COLOR_MAP.blue,
      name: tr("ট্রেড লাইসেন্স", "Trade Licence"),
      issuedBy: tr("বাংলাদেশ সরকার", "Government of Bangladesh"),
      description: tr("বাংলাদেশে বৈধভাবে ব্যবসায়িক কার্যক্রম পরিচালনার জন্য নিবন্ধিত ও লাইসেন্সপ্রাপ্ত প্রতিষ্ঠান।", "A registered and licensed business operating lawfully in Bangladesh.") },
    { id: "halal", Icon: ShieldCheck, color: COLOR_MAP.emerald,
      name: tr("হালাল সনদপ্রাপ্ত", "Halal Certified"),
      issuedBy: bsti,
      description: tr("আমাদের প্ল্যাটফর্মে তালিকাভুক্ত খাদ্য ও ভোগ্যপণ্যের ক্ষেত্রে হালাল মানদণ্ড অনুসরণের প্রতিশ্রুতি।", "Our commitment to halal standards for food and consumer products listed on our platform.") },
    { id: "bsti", Icon: BadgeCheck, color: COLOR_MAP.amber,
      name: tr("বিএসটিআই অনুমোদিত", "BSTI Approved"),
      issuedBy: `${bsti} (BSTI)`,
      description: tr("আমাদের পণ্যের গুণগত মান ও নিরাপত্তা নিশ্চিত করতে বিএসটিআইয়ের প্রযোজ্য মানদণ্ড অনুসরণ করা হয়।", "Applicable BSTI standards are followed to ensure product quality and safety.") },
    { id: "vat", Icon: FileCheck2, color: COLOR_MAP.purple,
      name: tr("ভ্যাট নিবন্ধিত", "VAT Registered"),
      issuedBy: tr("জাতীয় রাজস্ব বোর্ড (NBR), বাংলাদেশ", "National Board of Revenue (NBR), Bangladesh"),
      description: tr("প্রযোজ্য কর ও ভ্যাট সংক্রান্ত নিয়মনীতি মেনে ব্যবসায়িক কার্যক্রম পরিচালনার প্রতিশ্রুতি।", "Our commitment to doing business in line with applicable tax and VAT rules.") },
    { id: "iso", Icon: Award, color: COLOR_MAP.rose,
      name: "ISO 9001:2015",
      issuedBy: tr("আন্তর্জাতিক মান সংস্থা", "International Organization for Standardization"),
      description: tr("আমাদের প্ল্যাটফর্ম, পরিচালনা ব্যবস্থা এবং বিক্রেতা নেটওয়ার্কে গুণগত মান বজায় রাখার প্রতিশ্রুতি।", "Our commitment to quality across our platform, management system and seller network.") },
    { id: "ssl", Icon: Lock, color: COLOR_MAP.slate,
      name: tr("SSL / TLS নিরাপত্তা", "SSL / TLS Security"),
      issuedBy: "DigiCert / Let's Encrypt",
      description: tr("আমাদের প্ল্যাটফর্মে আদান-প্রদান করা তথ্য SSL/TLS এনক্রিপশন প্রযুক্তির মাধ্যমে সুরক্ষিত থাকে।", "Data exchanged on our platform is protected with SSL/TLS encryption.") },
  ];

  // আসল সংখ্যা দিন
  const stats = [
    { label: tr("নিবন্ধিত বিক্রেতা", "Registered sellers"), value: "500+", Icon: Globe },
    { label: tr("পণ্যের ক্যাটাগরি", "Product categories"), value: "50+", Icon: Star },
    { label: tr("ব্যবসায়িক অভিজ্ঞতা", "Years in business"), value: "3+", Icon: Award },
    { label: tr("মান যাচাই সম্পন্ন", "Quality checks done"), value: "10K+", Icon: CheckCircle2 },
  ];

  const reasons = [
    { Icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50",
      title: tr("বিক্রেতা যাচাইকরণ", "Seller verification"),
      body: tr("Aladdin Global B2B প্ল্যাটফর্মে পণ্য তালিকাভুক্ত করার আগে প্রতিটি বিক্রেতার তথ্য ও প্রয়োজনীয় কাগজপত্র যাচাই করার প্রক্রিয়া অনুসরণ করা হয়।", "Before products are listed, we follow a process to check each seller's information and required documents.") },
    { Icon: BadgeCheck, color: "text-amber-600 bg-amber-50",
      title: tr("পণ্যের গুণগত মান নিয়ন্ত্রণ", "Product quality control"),
      body: tr("পণ্যের ক্ষেত্রে প্রযোজ্য মান ও নিরাপত্তা সংক্রান্ত বিষয়গুলো যাচাই করার ওপর গুরুত্ব দেওয়া হয়। নিয়মনীতি না মানা পণ্যের তালিকা পর্যালোচনা করা হয়।", "We give importance to checking applicable quality and safety matters. Listings that break the rules are reviewed.") },
    { Icon: Lock, color: "text-blue-600 bg-blue-50",
      title: tr("নিরাপদ লেনদেন", "Secure transactions"),
      body: tr("আমাদের প্ল্যাটফর্মে তথ্য আদান-প্রদানের নিরাপত্তায় SSL/TLS এনক্রিপশন প্রযুক্তি ব্যবহার করা হয়।", "SSL/TLS encryption is used to secure data exchange on our platform.") },
    { Icon: FileCheck2, color: "text-purple-600 bg-purple-50",
      title: tr("আইন ও নীতিমালা অনুসরণ", "Legal compliance"),
      body: tr("বাংলাদেশের প্রযোজ্য আইন, ব্যবসায়িক নিয়মনীতি এবং প্রয়োজনীয় নিবন্ধন সংক্রান্ত বিধান মেনে কার্যক্রম পরিচালনার ওপর আমরা গুরুত্ব দিই।", "We give importance to following the applicable laws, business rules and registration requirements of Bangladesh.") },
    { Icon: Globe, color: "text-rose-600 bg-rose-50",
      title: tr("স্বচ্ছ ব্যবসায়িক কার্যক্রম", "Transparent business"),
      body: tr("ব্যবসায়িক নিবন্ধন, ভ্যাট সংক্রান্ত কাগজপত্র এবং প্রয়োজনীয় নথিপত্র সম্পর্কে আনুষ্ঠানিক অনুরোধের মাধ্যমে তথ্য জানতে পারবেন।", "You can request information about business registration, VAT papers and other documents through a formal request.") },
    { Icon: Star, color: "text-slate-600 bg-slate-100",
      title: tr("ক্রেতার সুরক্ষা", "Buyer protection"),
      body: tr("অর্ডার সংক্রান্ত সমস্যা, প্রতারণা বা পণ্য সরবরাহে জটিলতা দেখা দিলে ক্রেতাদের সহায়তা ও অভিযোগ নিষ্পত্তির ব্যবস্থা রাখার ওপর আমরা গুরুত্ব দিই।", "If there are order problems, fraud or delivery issues, we give importance to helping buyers and resolving complaints.") },
  ];

  return (
    <main className="min-h-screen bg-[#f5f6fa] text-[#12233F]">
      <section className="px-4 py-12 text-center sm:py-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800">
          <ShieldCheck size={14} className="text-[#b48a08]" />{tr("বিশ্বাস ও নীতিমালা", "Trust and policy")}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl lg:text-5xl">{headline}</h1>
        <p className="mt-2 text-lg font-bold text-[#b48a08] sm:text-xl">{slogan}</p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {tr("Aladdin Global B2B একটি মাল্টি-ভেন্ডর ই-কমার্স প্ল্যাটফর্ম। এখানে আমাদের প্রাতিষ্ঠানিক সনদ, নিবন্ধন এবং নীতিমালা সম্পর্কিত তথ্য তুলে ধরা হয়েছে। আমরা বাংলাদেশে প্রচলিত প্রযোজ্য আইন, ব্যবসায়িক নিয়মনীতি এবং আন্তর্জাতিক মান অনুসরণের মাধ্যমে একটি নির্ভরযোগ্য ব্যবসায়িক পরিবেশ গড়ে তুলতে প্রতিশ্রুতিবদ্ধ।", "Aladdin Global B2B is a multi-vendor e-commerce platform. Here you will find information about our certificates, registrations and policies. We are committed to building a reliable business environment by following applicable laws, business rules and international standards.")}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-xl bg-[#12233F] px-6 py-3 text-xs font-bold text-white sm:text-sm"><ArrowRight size={16} />{tr("যোগাযোগ করুন", "Contact us")}</Link>
          <Link href="/products" className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-700 sm:text-sm">{tr("পণ্য দেখুন", "View products")}</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] grid-cols-2 gap-4 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#b48a08]"><Icon size={20} /></div>
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 text-center">
          <span className={eyebrow}>{tr("আমাদের সনদপত্র", "Our certificates")}</span>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{tr("প্রাতিষ্ঠানিক সনদ ও নিবন্ধন", "Certificates and registrations")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-500">{tr("আমাদের প্রতিটি সনদ ও নিবন্ধন গুণগত মান, নিরাপত্তা, আইন মেনে ব্যবসা পরিচালনা এবং নৈতিক ব্যবসায়িক কার্যক্রমের প্রতি আমাদের অঙ্গীকার তুলে ধরে।", "Our certificates and registrations reflect our commitment to quality, safety, lawful and ethical business.")}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map(({ id, Icon, color, name, issuedBy, description }) => (
            <div key={id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
              <div className={`flex h-48 flex-col items-center justify-center gap-3 border-b ${color.bg}`}>
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm ${color.icon}`}><Icon size={28} /></div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${color.badge}`}>{tr("সনদপত্রের ছবির স্থান", "Certificate image")}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold">{name}</h3>
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                </div>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{issuedBy}</p>
                <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-600">{description}</p>
                <div className="mt-4 flex items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 size={12} className="shrink-0" />{tr("যাচাইকৃত ও কার্যকর", "Verified and active")}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          {tr("প্রকৃত সনদপত্রের ছবি আপলোড করার পর এখানে প্রদর্শিত হবে। কোনো মূল সনদের কপি বা বিস্তারিত তথ্য জানতে ", "Certificate images will appear here after upload. For copies or details, ")}
          <Link href="/contact" className="font-bold text-[#12233F]">{tr("আমাদের সঙ্গে যোগাযোগ করুন", "contact us")}</Link>{tr("।", ".")}
        </p>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <div className="mb-8 text-center">
            <span className={eyebrow}>{tr("কেন আমাদের বেছে নেবেন", "Why choose us")}</span>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{tr("গুণগত মান ও নিরাপত্তার প্রতি আমাদের অঙ্গীকার", "Our commitment to quality and safety")}</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ Icon, color, title, body }) => (
              <div key={title} className="flex gap-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon size={22} /></div>
                <div>
                  <h4 className="text-sm font-bold">{title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#12233F] px-4 py-12 text-center text-white">
        <h2 className="text-xl font-bold text-[#D6A419] sm:text-2xl">{headline}</h2>
        <p className="mt-1 text-sm font-medium text-slate-200 sm:text-base">{slogan}</p>
        <p className="mt-3 text-xs text-slate-400">
          {tr("সনদপত্র সংক্রান্ত তথ্য বা নথির কপি পেতে যোগাযোগ করুন:", "For certificate information or document copies, contact:")}{" "}
          <a href="mailto:support@aladdinglobalb2b.com" className="text-white underline">support@aladdinglobalb2b.com</a>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-xs font-bold sm:text-sm">{tr("যোগাযোগ করুন", "Contact us")}</Link>
          <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-[#D6A419] px-6 py-2.5 text-xs font-bold text-[#12233F] sm:text-sm">{tr("পণ্য কিনুন", "Shop products")} <ArrowRight size={14} /></Link>
        </div>
      </section>
    </main>
  );
}
