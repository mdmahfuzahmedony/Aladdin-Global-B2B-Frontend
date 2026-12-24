
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

type BannerPlacement =
  | "FLASH_SALE"
  | "NEW_ARRIVALS"
  | "BEST_SELLERS"
  | "FEATURED_PRODUCTS"
  | "TOP_RATED_PRODUCTS";

type SectionBannerItem = {
  id: string;
  name: string;
  image: string;
  mobileImage?: string | null;
  link: string | null;
  placementKey?: string;
  status?: "ACTIVE" | "INACTIVE";
  sortOrder: number;
  createdAt?: string;
};

type BannerApiItem = {
  id?: unknown;
  name?: unknown;
  image?: unknown;
  mobileImage?: unknown;
  link?: unknown;
  placementKey?: unknown;
  status?: unknown;
  sortOrder?: unknown;
  createdAt?: unknown;
};

interface SectionBannerProps {
  placement: BannerPlacement;
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
  /\/+$/,
  "",
);

export default function SectionBanner({
  placement,
}: SectionBannerProps) {
  const { t } = useLanguage();

  const [banners, setBanners] = useState<SectionBannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failedImageIds, setFailedImageIds] = useState<string[]>([]);

  // ==========================================
  // LOAD BANNERS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadBanners() {
      setLoading(true);

      try {
        if (!API_URL) {
          throw new Error("NEXT_PUBLIC_API_URL সেট করা নেই।");
        }

        const url = `${API_URL}/api/banners/public/${placement}`;

        const response = await fetch(url, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const data: {
          success?: boolean;
          message?: string;
          banners?: unknown;
        } = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(
            data?.message || `HTTP error: ${response.status}`,
          );
        }

        const rawBanners: BannerApiItem[] = Array.isArray(data?.banners)
          ? (data.banners as BannerApiItem[])
          : [];

        const bannerList: SectionBannerItem[] = rawBanners
          .filter(
            (banner) =>
              typeof banner.id === "string" &&
              typeof banner.image === "string" &&
              banner.image.trim().length > 0,
          )
          .map((banner): SectionBannerItem => ({
            id: banner.id as string,
            name: typeof banner.name === "string" ? banner.name : "",
            image: banner.image as string,
            mobileImage:
              typeof banner.mobileImage === "string"
                ? banner.mobileImage
                : null,
            link: typeof banner.link === "string" ? banner.link : null,
            placementKey:
              typeof banner.placementKey === "string"
                ? banner.placementKey
                : placement,
            status:
              banner.status === "ACTIVE" || banner.status === "INACTIVE"
                ? banner.status
                : undefined,
            sortOrder:
              typeof banner.sortOrder === "number" &&
              Number.isFinite(banner.sortOrder)
                ? banner.sortOrder
                : Number(banner.sortOrder) || 0,
            createdAt:
              typeof banner.createdAt === "string"
                ? banner.createdAt
                : undefined,
          }))
          // Admin saved serial অনুযায়ী সাজানো
          .sort(
            (a: SectionBannerItem, b: SectionBannerItem) => {
              if (a.sortOrder !== b.sortOrder) {
                return a.sortOrder - b.sortOrder;
              }

              const dateA = a.createdAt
                ? new Date(a.createdAt).getTime()
                : 0;

              const dateB = b.createdAt
                ? new Date(b.createdAt).getTime()
                : 0;

              return dateB - dateA;
            },
          );

        if (controller.signal.aborted) return;

        setBanners(bannerList);
        setCurrentIndex(0);
        setFailedImageIds([]);

        console.log(
          `${placement} Banner Order:`,
          bannerList.map((banner) => ({
            name: banner.name,
            sortOrder: banner.sortOrder,
          })),
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error(`Failed to load ${placement} banners:`, error);

        setBanners([]);
        setCurrentIndex(0);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBanners();

    return () => controller.abort();
  }, [placement]);

  // ==========================================
  // AUTO SLIDER
  // ==========================================

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentIndex(
        (previousIndex) => (previousIndex + 1) % banners.length,
      );
    }, 5000);

    return () => window.clearInterval(interval);
  }, [banners.length]);

  // ==========================================
  // LOADING / EMPTY STATE
  // ==========================================

  if (loading || banners.length === 0) {
    return null;
  }

  const banner = banners[currentIndex];

  if (!banner) return null;

  const imageFailed = failedImageIds.includes(banner.id);

  const mobileSrc = banner.mobileImage?.trim() || "";
  const hasMobileImage = mobileSrc.length > 0;

  // ==========================================
  // IMAGE RATIO
  // ==========================================

  const ratioClass = hasMobileImage
    ? "aspect-[800/250] md:aspect-[1500/150]"
    : "aspect-[1500/150]";

  // ==========================================
  // BANNER IMAGE
  // ==========================================

  const imageElement = (
    <picture className="block h-full w-full">
      {hasMobileImage && (
        <source
          media="(max-width: 767px)"
          srcSet={mobileSrc}
        />
      )}

      <img
        src={banner.image}
        alt={banner.name || t("promotionalBanner")}
        loading="eager"
        draggable={false}
        onError={() => {
          console.error(
            `Banner image failed: ${banner.name}`,
            banner.image,
          );

          setFailedImageIds((previous) =>
            previous.includes(banner.id)
              ? previous
              : [...previous, banner.id],
          );
        }}
        className="block h-full w-full object-cover"
      />
    </picture>
  );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section className="w-full py-2 sm:py-3">
      <div className="mx-auto w-full max-w-[1500px] px-2 sm:px-3">

        {/* Banner */}
        <div
          className={`relative w-full overflow-hidden rounded-lg bg-slate-100 shadow-sm sm:rounded-xl ${ratioClass}`}
        >
          {imageFailed ? (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 px-4 text-center text-xs text-gray-500 sm:text-sm">
              {t("bannerImageLoadError")}
            </div>
          ) : banner.link ? (
            <Link
              href={banner.link}
              aria-label={banner.name}
              className="block h-full w-full"
            >
              {imageElement}
            </Link>
          ) : (
            <div className="h-full w-full">
              {imageElement}
            </div>
          )}
        </div>

        {/* Slide indicators */}
        {banners.length > 1 && (
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {banners.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`${t("goToSlide")} ${index + 1}`}
                aria-current={
                  currentIndex === index ? "true" : undefined
                }
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentIndex === index
                    ? "w-5 bg-[#D6A419]"
                    : "w-1.5 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
