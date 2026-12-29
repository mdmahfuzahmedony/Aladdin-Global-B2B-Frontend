
// "use client";

// import { useEffect, useState } from "react";
// import { ChevronLeft, ChevronRight } from "lucide-react";
// import { useLanguage } from "@/context/LanguageContext";

// /*
//   HERO BANNER SIZES
//   -----------------------------------------------------------
//   Desktop / Laptop (1024px+)  : 1920 x 490 px
//   Mobile + Tablet (< 1024px)  : 1200 x 525 px

//   Mobile image না থাকলে desktop image fallback হিসেবে দেখাবে।
// */

// type HeroBanner = {
//   id: string;
//   name: string;
//   image: string;
//   mobileImage?: string | null;
//   link?: string | null;
//   sortOrder: number;
//   createdAt?: string;
// };

// type HeroBannerApi = {
//   id?: unknown;
//   name?: unknown;
//   image?: unknown;
//   mobileImage?: unknown;
//   link?: unknown;
//   sortOrder?: unknown;
//   createdAt?: unknown;
// };

// const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
//   /\/+$/,
//   "",
// );

// export default function HeroImageSlider() {
//   const { t } = useLanguage();

//   const [sliderImages, setSliderImages] = useState<HeroBanner[]>([]);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [loading, setLoading] = useState(true);

//   // ==========================================
//   // LOAD HERO BANNERS
//   // ==========================================

//   useEffect(() => {
//     const controller = new AbortController();

//     const loadHeroBanners = async () => {
//       try {
//         if (!API_BASE_URL) {
//           throw new Error("NEXT_PUBLIC_API_URL সেট করা নেই।");
//         }

//         const response = await fetch(
//           `${API_BASE_URL}/api/banners/public/homepage-hero`,
//           {
//             method: "GET",
//             cache: "no-store",
//             signal: controller.signal,
//           },
//         );

//         const data: { banners?: unknown; message?: string } =
//           await response.json();

//         if (!response.ok) {
//           throw new Error(
//             data?.message || "Hero banner load করতে সমস্যা হয়েছে",
//           );
//         }

//         const rawBanners: HeroBannerApi[] = Array.isArray(data?.banners)
//           ? (data.banners as HeroBannerApi[])
//           : [];

//         // Validate and normalize banners
//         const banners: HeroBanner[] = rawBanners
//           .filter(
//             (banner): banner is HeroBannerApi =>
//               typeof banner.id === "string" &&
//               typeof banner.image === "string" &&
//               banner.image.trim() !== "",
//           )
//           .map((banner): HeroBanner => ({
//             id: banner.id as string,
//             name: typeof banner.name === "string" ? banner.name : "",
//             image: banner.image as string,
//             mobileImage:
//               typeof banner.mobileImage === "string"
//                 ? banner.mobileImage
//                 : null,
//             link: typeof banner.link === "string" ? banner.link : null,
//             sortOrder:
//               typeof banner.sortOrder === "number" &&
//               Number.isFinite(banner.sortOrder)
//                 ? banner.sortOrder
//                 : Number(banner.sortOrder) || 0,
//             createdAt:
//               typeof banner.createdAt === "string"
//                 ? banner.createdAt
//                 : undefined,
//           }))
//           // Admin saved serial অনুযায়ী সাজানো
//           .sort((a: HeroBanner, b: HeroBanner) => {
//             if (a.sortOrder !== b.sortOrder) {
//               return a.sortOrder - b.sortOrder;
//             }

//             const dateA = a.createdAt
//               ? new Date(a.createdAt).getTime()
//               : 0;

//             const dateB = b.createdAt
//               ? new Date(b.createdAt).getTime()
//               : 0;

//             return dateB - dateA;
//           });

//         if (controller.signal.aborted) return;

//         setSliderImages(banners);
//         setCurrentIndex(0);

//         console.log(
//           "Homepage Banner Order:",
//           banners.map((banner) => ({
//             id: banner.id,
//             name: banner.name,
//             sortOrder: banner.sortOrder,
//           })),
//         );
//       } catch (error) {
//         if (error instanceof Error && error.name === "AbortError") {
//           return;
//         }

//         console.error("Homepage Hero Banner Load Error:", error);

//         setSliderImages([]);
//         setCurrentIndex(0);
//       } finally {
//         if (!controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     };

//     loadHeroBanners();

//     return () => {
//       controller.abort();
//     };
//   }, []);

//   // ==========================================
//   // AUTO SLIDER
//   // ==========================================

//   useEffect(() => {
//     if (sliderImages.length <= 1) {
//       return;
//     }

//     const timer = setInterval(() => {
//       setCurrentIndex(
//         (previousIndex) => (previousIndex + 1) % sliderImages.length,
//       );
//     }, 10000);

//     return () => clearInterval(timer);
//   }, [sliderImages.length]);

//   // ==========================================
//   // SLIDER CONTROLS
//   // ==========================================

//   const prevSlide = () => {
//     setCurrentIndex((previousIndex) =>
//       previousIndex === 0
//         ? sliderImages.length - 1
//         : previousIndex - 1,
//     );
//   };

//   const nextSlide = () => {
//     setCurrentIndex(
//       (previousIndex) => (previousIndex + 1) % sliderImages.length,
//     );
//   };

//   // ==========================================
//   // LOADING / EMPTY STATE
//   // ==========================================

//   if (loading || sliderImages.length === 0) {
//     return null;
//   }

//   // ==========================================
//   // RENDER
//   // ==========================================

//   return (
//     <div className="group relative aspect-[16/7] w-full min-w-0 overflow-hidden bg-[#082553] lg:aspect-[1920/490] lg:max-h-[490px]">
//       {/* Images container */}
//       <div
//         className="flex h-full w-full min-w-0 transition-transform duration-700 ease-in-out"
//         style={{
//           transform: `translateX(-${currentIndex * 100}%)`,
//         }}
//       >
//         {sliderImages.map((slide, index) => {
//           const slideContent = (
//             <picture className="block h-full w-full">
//               {/* Desktop image */}
//               <source
//                 media="(min-width: 1024px)"
//                 srcSet={slide.image}
//               />

//               {/* Mobile / Tablet image */}
//               <img
//                 src={slide.mobileImage || slide.image}
//                 alt={slide.name || t("homepageBanner")}
//                 className="block h-full w-full object-cover object-center"
//                 loading={index === 0 ? "eager" : "lazy"}
//                 draggable={false}
//                 onError={() => {
//                   console.error(
//                     "Hero banner image failed to load:",
//                     slide.mobileImage || slide.image,
//                   );
//                 }}
//               />
//             </picture>
//           );

//           return (
//             <div
//               key={slide.id}
//               className="relative h-full w-full min-w-0 shrink-0 basis-full"
//             >
//               {slide.link ? (
//                 <a
//                   href={slide.link}
//                   className="block h-full w-full"
//                   aria-label={slide.name || t("homepageBanner")}
//                   tabIndex={currentIndex === index ? 0 : -1}
//                 >
//                   {slideContent}
//                 </a>
//               ) : (
//                 slideContent
//               )}
//             </div>
//           );
//         })}
//       </div>

//       {/* Previous button */}
//       {sliderImages.length > 1 && (
//         <button
//           type="button"
//           onClick={prevSlide}
//           aria-label={t("previousSlide")}
//           className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#12233F] opacity-100 shadow-md transition hover:bg-white sm:left-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
//         >
//           <ChevronLeft size={20} />
//         </button>
//       )}

//       {/* Next button */}
//       {sliderImages.length > 1 && (
//         <button
//           type="button"
//           onClick={nextSlide}
//           aria-label={t("nextSlide")}
//           className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#12233F] opacity-100 shadow-md transition hover:bg-white sm:right-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
//         >
//           <ChevronRight size={20} />
//         </button>
//       )}

//       {/* Dots indicator */}
//       {sliderImages.length > 1 && (
//         <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-4">
//           {sliderImages.map((slide, index) => (
//             <button
//               key={slide.id}
//               type="button"
//               onClick={() => setCurrentIndex(index)}
//               aria-label={`${t("goToSlide")} ${index + 1}`}
//               aria-current={currentIndex === index ? "true" : undefined}
//               className={`h-2.5 rounded-full transition-all ${
//                 currentIndex === index
//                   ? "w-5 bg-[#d6a419]"
//                   : "w-2.5 bg-white/50"
//               }`}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/*
  Desktop (1024px+)          : 1920 x 490 px
  Mobile + Tablet (< 1024px) : 1200 x 525 px
  WebP ফরম্যাটে, mobile ছবি ~100 KB-এর মধ্যে রাখুন।
*/

type HeroBanner = {
  id: string;
  name: string;
  image: string;
  mobileImage: string | null;
  link: string | null;
  sortOrder: number;
  createdAt?: string;
};

type HeroBannerApi = { [K in keyof HeroBanner]?: unknown };

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

// Loading আর slider দুটোর একই মাপ, তাই পেজ লাফাবে না (CLS)
const frameClass =
  "relative aspect-[16/7] w-full min-w-0 overflow-hidden bg-[#082553] lg:aspect-[1920/490] lg:max-h-[490px]";

const arrowClass =
  "absolute top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#12233F] shadow-md transition hover:bg-white sm:h-10 sm:w-10 sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100";

const text = (value: unknown) => (typeof value === "string" ? value : "");
const time = (value?: string) => (value ? new Date(value).getTime() : 0);

export default function HeroImageSlider() {
  const { t } = useLanguage();
  const [slides, setSlides] = useState<HeroBanner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        if (!API_BASE_URL) throw new Error("NEXT_PUBLIC_API_URL সেট করা নেই।");

        const response = await fetch(`${API_BASE_URL}/api/banners/public/homepage-hero`, {
          signal: controller.signal,
        });
        const data: { banners?: unknown; message?: string } = await response.json();
        if (!response.ok) throw new Error(data?.message || "Hero banner load করতে সমস্যা হয়েছে");

        const raw = Array.isArray(data?.banners) ? (data.banners as HeroBannerApi[]) : [];

        const banners = raw
          .filter((b) => text(b.id) && text(b.image).trim())
          .map((b): HeroBanner => ({
            id: text(b.id),
            name: text(b.name),
            image: text(b.image),
            mobileImage: text(b.mobileImage) || null,
            link: text(b.link) || null,
            sortOrder: Number(b.sortOrder) || 0,
            createdAt: text(b.createdAt) || undefined,
          }))
          .sort((a, b) => a.sortOrder - b.sortOrder || time(b.createdAt) - time(a.createdAt));

        setSlides(banners);
        setCurrentIndex(0);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Homepage Hero Banner Load Error:", error);
        setSlides([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setCurrentIndex((i) => (i + 1) % slides.length), 10000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const move = (step: number) => setCurrentIndex((i) => (i + step + slides.length) % slides.length);

  if (loading) return <div className={`${frameClass} animate-pulse`} aria-hidden="true" />;
  if (slides.length === 0) return null;

  return (
    <div className={`group ${frameClass}`}>
      <div
        className="flex h-full w-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((slide, index) => {
          const content = (
            <picture className="block h-full w-full">
              <source media="(min-width: 1024px)" srcSet={slide.image} />
              <img
                src={slide.mobileImage || slide.image}
                alt={slide.name || t("homepageBanner")}
                className="block h-full w-full object-cover object-center"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                decoding="async"
                draggable={false}
              />
            </picture>
          );

          return (
            <div key={slide.id} className="h-full w-full shrink-0 basis-full" inert={index !== currentIndex}>
              {slide.link ? (
                <a href={slide.link} className="block h-full w-full" aria-label={slide.name || t("homepageBanner")}>
                  {content}
                </a>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button type="button" onClick={() => move(-1)} aria-label={t("previousSlide")} className={`${arrowClass} left-2 sm:left-4`}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={t("nextSlide")} className={`${arrowClass} right-2 sm:right-4`}>
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2 sm:bottom-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`${t("goToSlide")} ${index + 1}`}
                aria-current={currentIndex === index ? "true" : undefined}
                className="flex h-6 min-w-6 items-center justify-center px-1"
              >
                <span className={`block h-2.5 rounded-full transition-all ${currentIndex === index ? "w-5 bg-[#d6a419]" : "w-2.5 bg-white/50"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}