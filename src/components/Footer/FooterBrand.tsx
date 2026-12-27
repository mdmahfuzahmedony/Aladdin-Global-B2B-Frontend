
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { FooterSocial } from "./FooterSocial";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useLanguage } from "@/context/LanguageContext";

export function FooterBrand() {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const siteName = mounted
    ? settings.siteName || "Aladdin Global B2B"
    : "Aladdin Global B2B";

  const logoUrl = mounted
    ? settings.logoUrl || "/logo3.svg"
    : "/logo3.svg";

  const contactNumber = mounted
    ? settings.contactNumber || "01322-130929"
    : "01322-130929";

  const supportEmail = mounted
    ? settings.supportEmail || "support@aladdinglobalb2b.com"
    : "support@aladdinglobalb2b.com";

  const address = mounted
    ? settings.address ||
      "Holding No: Gohata, Road Jashore, Jashore,7400, Bangladesh "
    : "Holding No: Gohata, Road Jashore, Jashore,7400, Bangladesh ";

  const handleLogoClick = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  };

  return (
    <div className="max-w-md">

      {/* BRAND LOGO & NAME */}
      <div className="mb-3 flex items-center gap-2.5">

        <Link
          href="/"
          scroll={true}
          onClick={handleLogoClick}
          aria-label="Go to Aladdin Global B2B homepage"
          className="flex shrink-0 items-center transition-opacity hover:opacity-80"
        >
          <img
            src={logoUrl}
            alt={siteName || "Logo"}
            onError={(e) => {
              if (e.currentTarget.src.endsWith("/logo3.svg")) return;
              e.currentTarget.src = "/logo3.svg";
            }}
            className="h-10 w-auto max-w-[160px] rounded-lg object-contain"
          />
        </Link>

        <h2 className="text-lg font-bold text-[#12233F]">
          {siteName}
        </h2>
      </div>

      {/* BRAND TAGLINE */}
      <p className="mb-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
        {siteName} {t("brandTagline")}
      </p>

      {/* CONTACT INFORMATION */}
      <div className="space-y-2 text-xs text-slate-600 sm:text-sm">

        <p>
          📞{" "}
          <strong className="text-[#12233F]">
            {t("callUsHours")}
          </strong>{" "}
          <a
            href={`tel:${contactNumber}`}
            className="transition hover:text-amber-600"
          >
            {contactNumber}
          </a>
        </p>

        <p>
          ✉️{" "}
          <strong className="text-[#12233F]">
            {t("email")}
          </strong>{" "}
          <a
            href={`mailto:${supportEmail}`}
            className="transition hover:text-amber-600"
          >
            {supportEmail}
          </a>
        </p>

        <p>
          📍{" "}
          <strong className="text-[#12233F]">
            {t("address")}
          </strong>{" "}
          <span>{address}</span>
        </p>
      </div>

      {/* SOCIAL LINKS */}
      <div className="mt-4">
        <FooterSocial />
      </div>

    </div>
  );
}
