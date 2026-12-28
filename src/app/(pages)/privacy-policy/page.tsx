"use client";

import { useLanguage } from "@/context/LanguageContext";

import PrivacyEn from "./PrivacyEn";
import PrivacyBn from "./PrivacyBn";

export default function PrivacyPolicyPage() {
  const { language } = useLanguage();
  return language === "bn" ? <PrivacyBn /> : <PrivacyEn />;
}