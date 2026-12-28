"use client";

import React, { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { Mail, Send, Building2, CheckCircle2, Copy, Check, UploadCloud, MapPin, Clock, Phone, Briefcase } from "lucide-react";
import { toast } from "react-toastify";
import { useLanguage } from "@/context/LanguageContext";

const OFFICIAL_EMAIL = "support@aladdinglobalb2b.com";

const POSITIONS = [
  ["সেলস ও ভেন্ডর রিলেশনস এক্সিকিউটিভ", "Sales and Vendor Relations Executive"],
  ["কাস্টমার সাপোর্ট প্রতিনিধি", "Customer Support Representative"],
  ["লজিস্টিকস ও ডেলিভারি অফিসার", "Logistics and Delivery Officer"],
  ["ডিজিটাল মার্কেটিং ও সোশ্যাল মিডিয়া এক্সিকিউটিভ", "Digital Marketing and Social Media Executive"],
  ["সফটওয়্যার ডেভেলপার / আইটি বিশেষজ্ঞ", "Software Developer / IT Specialist"],
  ["গ্রাফিক্স ও কনটেন্ট ক্রিয়েটর", "Graphics and Content Creator"],
  ["অ্যাকাউন্টস ও ফাইন্যান্স অফিসার", "Accounts and Finance Officer"],
  ["ওয়্যারহাউস ও ইনভেন্টরি কো-অর্ডিনেটর", "Warehouse and Inventory Coordinator"],
  ["অন্যান্য / উন্মুক্ত পদ", "Other / Open Position"],
];

const EXPERIENCE_OPTIONS = [
  ["নতুন / অভিজ্ঞতাহীন", "Fresher / No experience"],
  ["১–২ বছর", "1–2 years"],
  ["৩–৫ বছর", "3–5 years"],
  ["৫ বছরের বেশি (সিনিয়র)", "More than 5 years (Senior)"],
];

const EMPTY_FORM = { fullName: "", email: "", phone: "", position: POSITIONS[0][1], experience: EXPERIENCE_OPTIONS[0][1], portfolioUrl: "", coverNote: "" };

const field = "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-800 outline-none transition focus:border-[#12233F] focus:bg-white sm:text-sm";
const label = "mb-1.5 block text-xs font-semibold text-slate-700";
const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const textLink = "font-bold text-[#12233F] hover:text-[#b48a08]";
const heroButton = "inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold shadow-sm transition sm:text-sm";

export default function CareersPage() {
  const { language } = useLanguage();
  const tr = (bn: string, en: string) => (language === "bn" ? bn : en);

  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [cvFile, setCvFile] = useState<File | null>(null);

  const update = (key: keyof typeof EMPTY_FORM, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));
  const star = <span className="text-rose-500">*</span>;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_EMAIL);
      setCopied(true);
      toast.success(tr("ইমেইল ঠিকানাটি কপি করা হয়েছে!", "Email address copied!"));
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error(tr("ইমেইল ঠিকানাটি কপি করা যায়নি।", "Could not copy the email address."));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(file.type)) {
      toast.error(tr("শুধুমাত্র PDF, DOC অথবা DOCX ফাইল আপলোড করুন।", "Please upload only a PDF, DOC or DOCX file."));
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(tr("ফাইলের আকার ১০ মেগাবাইটের বেশি হতে পারবে না।", "The file cannot be larger than 10 MB."));
      e.target.value = "";
      return;
    }
    setCvFile(file);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error(tr("অনুগ্রহ করে প্রয়োজনীয় সব তথ্য পূরণ করুন।", "Please fill in all required fields."));
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast.success(tr("আপনার আবেদন সফলভাবে জমা হয়েছে!", "Your application has been submitted!"));
      window.scrollTo({ top: document.getElementById("apply-form")?.offsetTop || 400, behavior: "smooth" });
    }, 1000);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setCvFile(null);
    setFormData(EMPTY_FORM);
  };

  const slogan = tr("আপনার ক্যারিয়ার গড়ুন, ভবিষ্যৎ গড়ুন।", "Build your career, build your future.");
  const company = tr("আলাদিন গ্লোবাল বিটুবি", "Aladdin Global B2B");

  return (
    <main className="min-h-screen bg-[#f5f6fa] text-[#12233F]">
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800">
            <Briefcase size={14} className="text-[#b48a08]" />
            {tr("আলাদিন গ্লোবাল বিটুবিতে ক্যারিয়ার", "Careers at Aladdin Global B2B")}
          </div>
          <h1 className="mt-4 font-[var(--font-poppins)] text-3xl font-extrabold text-[#12233F] sm:text-4xl lg:text-5xl">{tr("আমাদের টিমে যোগ দিন", "Join our team")}</h1>
          <p className="mt-2 text-lg font-bold text-[#b48a08] sm:text-xl">{slogan}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {tr("আলাদিন গ্লোবাল বিটুবি একটি আধুনিক মাল্টি-ভেন্ডর ই-কমার্স প্ল্যাটফর্ম। আমাদের প্রতিষ্ঠানে কাজ করার আগ্রহ থাকলে আপনার জীবনবৃত্তান্ত (CV) ইমেইলের মাধ্যমে অথবা নিচের অনলাইন আবেদন ফর্ম ব্যবহার করে জমা দিন।", "Aladdin Global B2B is a modern multi-vendor e-commerce platform. If you are interested in working with us, send your CV by email or use the online application form below.")}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a href="#apply-form" className={`${heroButton} bg-[#12233F] text-white hover:bg-[#1b345e]`}>
              <Send size={16} />{tr("অনলাইনে আবেদন করুন", "Apply online")}
            </a>
            <a href={`mailto:${OFFICIAL_EMAIL}?subject=Application%20for%20Career%20at%20Aladdin%20Global%20B2B`} className={`${heroButton} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}>
              <Mail size={16} />{tr("ইমেইলে CV পাঠান", "Email your CV")}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className={card}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600"><Mail size={22} /></div>
              <div>
                <h3 className="text-base font-bold text-[#12233F]">{tr("ইমেইলের মাধ্যমে CV জমা দিন", "Submit your CV by email")}</h3>
                <p className="text-xs text-slate-500">{tr("আপনার হালনাগাদ জীবনবৃত্তান্ত সরাসরি আমাদের অফিসিয়াল ইমেইলে পাঠান।", "Send your updated CV directly to our official email.")}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="truncate text-xs font-semibold text-slate-800 sm:text-sm">{OFFICIAL_EMAIL}</span>
              <button type="button" onClick={handleCopyEmail} className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100">
                {copied ? (
                  <><Check size={14} className="text-emerald-600" /><span className="text-emerald-600">{tr("কপি হয়েছে", "Copied")}</span></>
                ) : (
                  <><Copy size={14} /><span>{tr("ইমেইল কপি করুন", "Copy email")}</span></>
                )}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>{tr("বিষয়: আবেদনকৃত পদ – আপনার নাম", "Subject: Position applied for – Your name")}</span>
              <a href={`mailto:${OFFICIAL_EMAIL}?subject=Job%20Application%20-%20Aladdin%20Global%20B2B`} className={textLink}>{tr("ইমেইল খুলুন →", "Open email →")}</a>
            </div>
          </div>

          <div className={card}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600"><Building2 size={22} /></div>
              <div>
                <h3 className="text-base font-bold text-[#12233F]">{tr("কর্পোরেট অফিস", "Corporate office")}</h3>
                <p className="text-xs text-slate-500">{tr("সরাসরি অফিসে এসে আপনার জীবনবৃত্তান্ত জমা দিতে পারেন।", "You can also submit your CV in person at our office.")}</p>
              </div>
            </div>
            <div className="mt-5 space-y-2 text-xs text-slate-700">
              <div className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-slate-400" /><span>{tr("গোনাতা রোড, যশোর – ৭৪০০, বাংলাদেশ", "Gonata Road, Jashore – 7400, Bangladesh")}</span></div>
              <div className="flex items-center gap-2"><Clock size={15} className="shrink-0 text-slate-400" /><span>{tr("শনিবার – বৃহস্পতিবার: সকাল ১০টা – রাত ১০টা", "Saturday – Thursday: 10 AM – 10 PM")}</span></div>
              <div className="flex items-center gap-2"><Phone size={15} className="shrink-0 text-slate-400" /><span>01312-789354</span></div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
              <Link href="/contact" className={textLink}>{tr("যোগাযোগ ও অবস্থানের বিস্তারিত দেখুন →", "See contact and location details →")}</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="apply-form" className="scroll-mt-12 py-12 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-8 border-b border-slate-100 pb-5 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b48a08]">{tr("অনলাইন আবেদন", "Online application")}</span>
              <h2 className="mt-1 text-2xl font-bold text-[#12233F] sm:text-3xl">{tr("চাকরির আবেদন ফর্ম", "Job application form")}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">{tr("অনুগ্রহ করে আপনার প্রয়োজনীয় তথ্য পূরণ করুন এবং জীবনবৃত্তান্ত সংযুক্ত করুন। আমাদের নিয়োগ টিম আপনার আবেদন পর্যালোচনা করে প্রয়োজন অনুযায়ী আপনার সঙ্গে যোগাযোগ করবে।", "Please fill in your details and attach your CV. Our recruitment team will review your application and contact you if needed.")}</p>
            </div>

            {isSubmitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={36} /></div>
                <h3 className="mt-4 text-xl font-bold text-[#12233F]">{tr("আবেদন গ্রহণ করা হয়েছে!", "Application received!")}</h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {tr("ধন্যবাদ, ", "Thank you, ")}<strong>{formData.fullName}</strong>{tr("। আলাদিন গ্লোবাল বিটুবিতে কাজ করার আগ্রহ প্রকাশ করার জন্য আমরা কৃতজ্ঞ।", ". We appreciate your interest in working at Aladdin Global B2B.")}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={handleReset} className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50">{tr("নতুন আবেদন জমা দিন", "Submit another application")}</button>
                  <Link href="/" className="rounded-xl bg-[#12233F] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1a335d]">{tr("হোম পেজে ফিরে যান", "Back to home")}</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className={label}>{tr("পূর্ণ নাম", "Full name")} {star}</label>
                  <input type="text" required value={formData.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder={tr("আপনার পূর্ণ নাম লিখুন", "Enter your full name")} className={field} />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={label}>{tr("ইমেইল ঠিকানা", "Email address")} {star}</label>
                    <input type="email" required value={formData.email} onChange={(e) => update("email", e.target.value)} placeholder="name@example.com" className={field} />
                  </div>
                  <div>
                    <label className={label}>{tr("মোবাইল / হোয়াটসঅ্যাপ নম্বর", "Mobile / WhatsApp number")} {star}</label>
                    <input type="tel" required value={formData.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+880 1XXXXXXXXX" className={field} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={label}>{tr("পছন্দের পদ", "Preferred position")} {star}</label>
                    <select value={formData.position} onChange={(e) => update("position", e.target.value)} className={field}>
                      {POSITIONS.map(([bn, en]) => <option key={en} value={en}>{tr(bn, en)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label}>{tr("কাজের অভিজ্ঞতা", "Work experience")}</label>
                    <select value={formData.experience} onChange={(e) => update("experience", e.target.value)} className={field}>
                      {EXPERIENCE_OPTIONS.map(([bn, en]) => <option key={en} value={en}>{tr(bn, en)}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={label}>{tr("লিংকডইন / পোর্টফোলিও / অনলাইন CV লিংক (ঐচ্ছিক)", "LinkedIn / portfolio / online CV link (optional)")}</label>
                  <input type="url" value={formData.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} placeholder={tr("https://linkedin.com/in/... অথবা Google Drive লিংক", "https://linkedin.com/in/... or a Google Drive link")} className={field} />
                </div>

                <div>
                  <label className={label}>{tr("জীবনবৃত্তান্ত / CV আপলোড করুন (PDF, DOC, DOCX)", "Upload your CV (PDF, DOC, DOCX)")}</label>
                  <label htmlFor="cv-upload-file" className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${cvFile ? "border-emerald-400 bg-emerald-50/40" : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/50"}`}>
                    <input id="cv-upload-file" type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                    <UploadCloud size={30} className={`mb-2 ${cvFile ? "text-emerald-600" : "text-slate-400"}`} />
                    <span className={`text-xs font-bold sm:text-sm ${cvFile ? "text-emerald-700" : "text-slate-700"}`}>{cvFile ? cvFile.name : tr("CV ফাইল নির্বাচন করতে ক্লিক করুন", "Click to choose your CV file")}</span>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {cvFile
                        ? `${(cvFile.size / (1024 * 1024)).toFixed(2)} MB • ${tr("পরিবর্তন করতে এখানে ক্লিক করুন", "Click here to change")}`
                        : tr("সর্বোচ্চ ফাইলের আকার: ১০ মেগাবাইট", "Maximum file size: 10 MB")}
                    </p>
                  </label>
                </div>

                <div>
                  <label className={label}>{tr("নিজের সম্পর্কে সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)", "A short note about yourself (optional)")}</label>
                  <textarea rows={3} value={formData.coverNote} onChange={(e) => update("coverNote", e.target.value)} placeholder={tr("আপনার কাজের অভিজ্ঞতা, দক্ষতা অথবা আলাদিন গ্লোবাল বিটুবিতে কাজ করতে আগ্রহী হওয়ার কারণ সংক্ষেপে লিখুন...", "Briefly describe your experience, skills or why you want to work at Aladdin Global B2B...")} className={`${field} resize-none`} />
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-[#12233F] py-3.5 text-xs font-bold text-white shadow transition hover:bg-[#1b345e] disabled:opacity-50 sm:text-sm">
                  {isSubmitting ? tr("আবেদন জমা হচ্ছে...", "Submitting application...") : tr("আবেদন জমা দিন", "Submit application")}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="bg-[#12233F] py-12 text-center text-white">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-[var(--font-poppins)] text-xl font-bold text-[#D6A419] sm:text-2xl">{company}</h2>
          <p className="mt-1 text-sm font-medium text-slate-200 sm:text-base">{slogan}</p>
          <p className="mt-3 text-xs text-slate-400">
            {tr("নিয়োগ সংক্রান্ত প্রয়োজনে যোগাযোগ করুন:", "For recruitment enquiries, contact:")}{" "}
            <a href={`mailto:${OFFICIAL_EMAIL}`} className="text-white underline hover:text-[#D6A419]">{OFFICIAL_EMAIL}</a>
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs text-slate-400">
            <Link href="/" className="hover:text-white">{tr("হোম পেজ", "Home")}</Link>
            <span>·</span>
            <Link href="/about-us" className="hover:text-white">{tr("আমাদের সম্পর্কে", "About us")}</Link>
            <span>·</span>
            <Link href="/contact" className="hover:text-white">{tr("যোগাযোগ", "Contact")}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
