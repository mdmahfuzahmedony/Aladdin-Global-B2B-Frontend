
"use client";

import { useLanguage } from "@/context/LanguageContext";

export function FooterLegal() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <div className="flex flex-col items-center justify-between gap-2.5 text-xs text-slate-500 sm:flex-row sm:text-sm">
      <p className="text-center sm:text-left">
        © {year}{" "}
        <a
          href="https://aladdinglobalb2b.com"
          className="font-bold text-[#12233F] transition hover:text-[#f59e0b] hover:underline"
        >
          aladdinglobalb2b.com
        </a>{" "}
        — {t("allRightsReserved")}
      </p>

      <p className="flex items-center gap-1 text-center sm:text-right">
        <span>{t("developedBy")}</span>

        <a
          href="https://mahfuzahmedony.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#12233F] transition hover:text-[#f59e0b] hover:underline"
        >
          Mahfuz Ahmed
        </a>
      </p>
    </div>
  );
}
