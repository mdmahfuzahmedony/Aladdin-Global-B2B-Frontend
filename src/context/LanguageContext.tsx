"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "bn" | "en";

type LanguageValue = { language: Language; toggleLanguage: () => void };

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("bn");

  useEffect(() => {
    if (localStorage.getItem("language") === "en") setLanguage("en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    const next: Language = language === "bn" ? "en" : "bn";
    localStorage.setItem("language", next);
    setLanguage(next);
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}
