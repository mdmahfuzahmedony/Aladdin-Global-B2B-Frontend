"use client";

import Link from "next/link";
import { useState } from "react";
import type { ComponentType, FormEvent, ReactNode } from "react";
import { ArrowRight, Building2, CheckCircle2, Clock3, Mail, MapPin, Package, Phone, Send, ShoppingBag, Store, Users, Handshake, LoaderCircle, FileText } from "lucide-react";
import FAQSection from "@/components/section/home/faq-section";
import { useLanguage } from "@/context/LanguageContext";

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#D6A419] focus:ring-2 focus:ring-[#D6A419]/20";
const eyebrow = "text-sm font-bold uppercase tracking-[0.2em] text-[#b48a08]";
const iconBox = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D6A419]/15 text-[#12233F]";
const goldButton = "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D6A419] px-6 py-4 font-semibold text-[#12233F] transition hover:bg-[#e7b92d]";

export default function ContactPage() {
  const { language } = useLanguage();
  const tr = (bn: string, en: string) => (language === "bn" ? bn : en);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);
    setSubmitted(false);
    setTimeout(() => {
      setSubmitted(true);
      setIsSubmitting(false);
      form.reset();
    }, 500);
  };

  const address = tr("গণতা রোড, যশোর - ৭৪০০", "Gonata Road, Jashore - 7400");

  return (
    <main className="min-h-screen bg-white text-[#12233F]">
      <section className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-10 max-w-2xl">
          <p className={eyebrow}>{tr("যোগাযোগ করুন", "Get in touch")}</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{tr("আপনার সঙ্গে কথা বলতে আমরা আগ্রহী", "We'd love to hear from you")}</h2>
          <p className="mt-4 leading-7 text-gray-600">{tr("আপনার যেকোনো প্রশ্ন, মতামত কিংবা সহযোগিতার প্রয়োজনে আমাদের সঙ্গে যোগাযোগ করুন। আপনার সুবিধামতো যোগাযোগের মাধ্যমটি বেছে নিন। আমাদের টিম আপনাকে প্রয়োজনীয় সহযোগিতা দিতে প্রস্তুত।", "Contact us with any question, feedback or request for help. Choose the method that suits you best. Our team is ready to assist you.")}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <ContactInfoCard icon={Phone} title={tr("ফোন করুন", "Call us")} description={tr("প্রতিদিন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত", "Every day from 10 AM to 10 PM")} value="01312-789354" href="tel:01312789354" />
          <ContactInfoCard icon={Mail} title={tr("ইমেইল করুন", "Email us")} description={tr("আপনার প্রশ্ন বা মতামত আমাদের ইমেইলে পাঠান।", "Send your questions or feedback by email.")} value="support@aladdinglobalb2b.com" href="mailto:support@aladdinglobalb2b.com" />
          <ContactInfoCard icon={MapPin} title={tr("অফিসের ঠিকানা", "Office address")} description={tr("গণতা রোড, যশোর, বাংলাদেশ", "Gonata Road, Jashore, Bangladesh")} value={tr("যশোর - ৭৪০০", "Jashore - 7400")} />
          <ContactInfoCard icon={FileText} title={tr("ট্রেড লাইসেন্স", "Trade licence")} description={tr("প্রাতিষ্ঠানিক ব্যবসায়িক নিবন্ধন", "Official business registration")} value={tr("যাচাইকৃত ও সুরক্ষিত", "Verified and secured")} />
        </div>
      </section>

      <section id="contact-form" className="scroll-mt-24 bg-gray-50 py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6A419]/15 text-[#12233F]"><Send size={22} /></span>
              <h2 className="mt-5 text-2xl font-bold sm:text-3xl">{tr("আমাদের বার্তা পাঠান", "Send us a message")}</h2>
              <p className="mt-3 leading-7 text-gray-600">{tr("নিচের ফর্মটি পূরণ করে আপনার প্রশ্ন, মতামত অথবা সহযোগিতার প্রয়োজন সম্পর্কে আমাদের জানান।", "Fill out the form below to tell us your question, feedback or the help you need.")}</p>
            </div>

            {submitted && (
              <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                <p>{tr("আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। আমাদের টিম শিগগিরই আপনার সঙ্গে যোগাযোগ করবে।", "Your message has been sent successfully. Our team will contact you soon.")}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label={tr("আপনার পূর্ণ নাম", "Full name")} htmlFor="fullName" required>
                  <input id="fullName" name="fullName" type="text" placeholder={tr("আপনার সম্পূর্ণ নাম লিখুন", "Enter your full name")} className={inputClass} required />
                </FormField>
                <FormField label={tr("ইমেইল ঠিকানা", "Email address")} htmlFor="email" required>
                  <input id="email" name="email" type="email" placeholder="you@example.com" className={inputClass} required />
                </FormField>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label={tr("মোবাইল নম্বর", "Mobile number")} htmlFor="phone">
                  <input id="phone" name="phone" type="tel" placeholder="01312-789354" className={inputClass} />
                </FormField>
                <FormField label={tr("আপনি কে?", "I am a...")} htmlFor="contactType" required>
                  <select id="contactType" name="contactType" className={inputClass} defaultValue="" required>
                    <option value="" disabled>{tr("একটি অপশন নির্বাচন করুন", "Select an option")}</option>
                    <option value="customer">{tr("গ্রাহক", "Customer")}</option>
                    <option value="vendor">{tr("বিক্রেতা", "Vendor / Seller")}</option>
                    <option value="business">{tr("ব্যবসায়িক পার্টনার", "Business partner")}</option>
                    <option value="other">{tr("অন্যান্য", "Other")}</option>
                  </select>
                </FormField>
              </div>

              <FormField label={tr("বিষয়", "Subject")} htmlFor="subject" required>
                <input id="subject" name="subject" type="text" placeholder={tr("আপনার বার্তার বিষয় লিখুন", "What is your message about?")} className={inputClass} required />
              </FormField>

              <FormField label={tr("আপনার বার্তা", "Your message")} htmlFor="message" required>
                <textarea id="message" name="message" rows={5} placeholder={tr("এখানে আপনার বার্তা লিখুন...", "Write your message here...")} className={`${inputClass} resize-y`} required />
              </FormField>

              <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#12233F] px-6 py-4 font-semibold text-white transition hover:bg-[#1c365c] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto">
                {isSubmitting ? (
                  <><LoaderCircle size={18} className="animate-spin" />{tr("পাঠানো হচ্ছে...", "Sending...")}</>
                ) : (
                  <>{tr("বার্তা পাঠান", "Send message")}<ArrowRight size={18} /></>
                )}
              </button>
            </form>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <p className={eyebrow}>{tr("কীভাবে সহযোগিতা করতে পারি?", "How can we help?")}</p>
              <h2 className="mt-3 text-3xl font-bold">{tr("আপনার প্রয়োজন অনুযায়ী সঠিক সহযোগিতা", "The right support for your needs")}</h2>
              <p className="mt-4 leading-7 text-gray-600">{tr("আপনি পণ্য কিনতে চান, নিজের অনলাইন স্টোর পরিচালনা করতে চান কিংবা ব্যবসায়িক অংশীদার হতে চান— প্রতিটি ক্ষেত্রেই আপনার অভিজ্ঞতাকে সহজ ও স্বাচ্ছন্দ্যময় করতে আমরা পাশে আছি।", "Whether you want to buy products, manage your online store or become a business partner, we are here to make your experience easy and comfortable.")}</p>
            </div>

            <SupportLink icon={ShoppingBag} title={tr("গ্রাহক সহায়তা", "Customer support")} description={tr("অর্ডার, পেমেন্ট, পণ্য ফেরত কিংবা ডেলিভারি সংক্রান্ত যেকোনো প্রশ্নের জন্য আমাদের সঙ্গে যোগাযোগ করুন।", "Contact us with any question about orders, payments, returns or delivery.")} href="/help" />
            <SupportLink icon={Store} title={tr("বিক্রেতা সহায়তা", "Vendor support")} description={tr("আপনার স্টোর, পণ্য অথবা বিক্রেতা অ্যাকাউন্ট পরিচালনায় সহযোগিতা প্রয়োজন?", "Need help managing your store, products or seller account?")} href="/vendor" />
            <SupportLink icon={Handshake} title={tr("ব্যবসায়িক অংশীদারিত্ব", "Business partnerships")} description={tr("আমাদের মার্কেটপ্লেসের সঙ্গে ব্যবসায়িকভাবে যুক্ত হতে বা একসঙ্গে কাজ করতে আগ্রহী?", "Interested in partnering or working with our marketplace?")} href="mailto:support@aladdinglobalb2b.com" />
            <SupportLink icon={Package} title={tr("অর্ডার ও ডেলিভারি", "Orders and delivery")} description={tr("পণ্য পাঠানো, অর্ডার ট্র্যাকিং এবং ডেলিভারির সর্বশেষ তথ্য জানতে সহযোগিতা নিন।", "Get help with shipping, order tracking and delivery updates.")} href="/orders" />

            <div className="rounded-2xl bg-[#12233F] p-6 text-white">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A419] text-[#12233F]"><Users size={22} /></div>
                <div>
                  <h3 className="font-bold">{tr("আমরা সবসময় আপনার পাশে আছি", "We are always by your side")}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">{tr("আমাদের লক্ষ্য হলো প্রতিটি গ্রাহক ও বিক্রেতাকে তাদের পুরো কেনাকাটা ও ব্যবসায়িক যাত্রায় প্রয়োজনীয় সহযোগিতা এবং সুন্দর অভিজ্ঞতা দেওয়া।", "Our goal is to give every customer and vendor the support they need and a good experience throughout their shopping and business journey.")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-8 rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex items-start gap-5">
            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D6A419]/15 text-[#12233F] sm:flex"><Building2 size={27} /></div>
            <div>
              <p className={eyebrow}>{tr("ব্যবসায়ীদের জন্য", "For businesses")}</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{tr("চলুন, একসঙ্গে এগিয়ে যাই", "Let's grow together")}</h2>
              <p className="mt-3 max-w-2xl leading-7 text-gray-600">{tr("আপনি কি আমাদের প্ল্যাটফর্মে পণ্য বিক্রি করতে চান, নতুন গ্রাহকের কাছে পৌঁছাতে চান অথবা ব্যবসায়িক অংশীদারিত্ব গড়ে তুলতে আগ্রহী? তাহলে আমাদের সঙ্গে যোগাযোগ করুন। একসঙ্গে কাজ করার সম্ভাবনাগুলো নিয়ে আলোচনা করি।", "Do you want to sell on our platform, reach new customers or build a business partnership? Get in touch and let's discuss how we can work together.")}</p>
            </div>
          </div>
          <Link href="/vendor" className={goldButton}>{tr("বিক্রেতা হিসেবে যুক্ত হোন", "Become a vendor")}<ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="bg-gray-50 py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1500px] gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={eyebrow}>{tr("আমাদের খুঁজে নিন", "Find us")}</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{tr("আমাদের অফিসের ঠিকানা", "Our office location")}</h2>
            <p className="mt-4 leading-7 text-gray-600">{tr("বাংলাদেশের বিভিন্ন প্রান্তের গ্রাহক ও বিক্রেতাদের সহযোগিতা করতে আমরা প্রতিশ্রুতিবদ্ধ। আমাদের অফিসে আসার আগে অফিসের উপস্থিতি ও সময়সূচি নিশ্চিত করতে অনুগ্রহ করে আমাদের টিমের সঙ্গে যোগাযোগ করুন।", "We are committed to supporting customers and vendors across Bangladesh. Before visiting, please contact our team to confirm availability and office hours.")}</p>
            <div className="mt-7 flex items-start gap-4">
              <span className={iconBox}><MapPin size={23} /></span>
              <div>
                <h3 className="font-bold">{address}</h3>
                <p className="mt-1 text-sm leading-6 text-gray-600">{tr("আলাদিন গ্লোবাল বিটুবি অফিসের ঠিকানা ও যাতায়াতের দিকনির্দেশনা।", "Aladdin Global B2B office address and directions.")}</p>
              </div>
            </div>
            <div className="mt-6 flex items-start gap-4">
              <span className={iconBox}><Clock3 size={23} /></span>
              <div>
                <h3 className="font-bold">{tr("অফিসের সময়সূচি", "Office hours")}</h3>
                <p className="mt-1 text-sm leading-6 text-gray-600">{tr("শনিবার থেকে বৃহস্পতিবার এবং শুক্রবার: সকাল ১০টা থেকে রাত ১০টা।", "Saturday to Thursday and Friday: 10 AM to 10 PM.")}</p>
              </div>
            </div>
          </div>

          <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-3xl border border-gray-200 bg-white p-8 sm:min-h-[360px]">
            <div className="max-w-sm text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#12233F] text-[#D6A419]"><MapPin size={30} /></span>
              <h3 className="mt-5 text-xl font-bold">{address}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">{tr("অফিসের অবস্থান ও যাতায়াতের বিস্তারিত তথ্যের জন্য আমাদের সঙ্গে যোগাযোগ করুন।", "Contact us for details about our location and directions.")}</p>
              <a href="https://www.google.com/maps/search/?api=1&query=Gonata+Road+Jashore" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold transition hover:border-[#D6A419] hover:bg-gray-50">
                {tr("গুগল ম্যাপে দেখুন", "View on Google Maps")}<ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div id="common-questions" className="scroll-mt-24"><FAQSection /></div>

      <section className="bg-[#12233F]">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-7 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between lg:py-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{tr("আপনার কি আরও কোনো প্রশ্ন আছে?", "Still have questions?")}</h2>
            <p className="mt-4 leading-7 text-white/70">{tr("আপনাকে সহযোগিতা করতে আমরা সবসময় প্রস্তুত। আমাদের একটি বার্তা পাঠান, আমাদের টিম আপনাকে প্রয়োজনীয় তথ্য ও সঠিক দিকনির্দেশনা দিয়ে সহায়তা করবে।", "We are always ready to help. Send us a message and our team will give you the information and guidance you need.")}</p>
          </div>
          <a href="#contact-form" className={goldButton}>{tr("যোগাযোগ করুন", "Contact us")}<ArrowRight size={18} /></a>
        </div>
      </section>
    </main>
  );
}

type IconType = ComponentType<{ size?: number; className?: string }>;

function ContactInfoCard({ icon: Icon, title, description, value, href }: { icon: IconType; title: string; description: string; value: string; href?: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D6A419]/15 text-[#12233F]"><Icon size={23} /></span>
      <h3 className="mt-5 font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
      {href ? (
        <a href={href} className="mt-4 inline-block break-words text-sm font-semibold text-[#12233F] transition hover:text-[#b48a08]">{value}</a>
      ) : (
        <p className="mt-4 break-words text-sm font-semibold text-[#12233F]">{value}</p>
      )}
    </div>
  );
}

function FormField({ label, htmlFor, required = false, children }: { label: string; htmlFor: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-gray-800">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function SupportLink({ icon: Icon, title, description, href }: { icon: IconType; title: string; description: string; href: string }) {
  return (
    <Link href={href} className="group flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-[#D6A419]/50 hover:shadow-md">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A419]/15 text-[#12233F] transition group-hover:bg-[#D6A419]"><Icon size={21} /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-3 font-bold text-[#12233F]">
          {title}
          <ArrowRight size={17} className="shrink-0 transition group-hover:translate-x-1" />
        </span>
        <span className="mt-2 block text-sm leading-6 text-gray-600">{description}</span>
      </span>
    </Link>
  );
}
