// "use client";

// import { useEffect, useState } from "react";
// import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
// import { useLanguage } from "@/context/LanguageContext";

// type HeroBanner = {
//   id: string;
//   name: string;
//   image: string;
//   mobileImage?: string | null;
//   link?: string | null;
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

//   useEffect(() => {
//     const controller = new AbortController();

//     const loadHeroBanners = async () => {
//       try {
//         const response = await fetch(
//           `${API_BASE_URL}/api/banners/public/homepage-hero`,
//           {
//             method: "GET",
//             cache: "no-store",
//             signal: controller.signal,
//           },
//         );

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(
//             data?.message || "Hero banner load করতে সমস্যা হয়েছে",
//           );
//         }

//         const banners: HeroBanner[] = Array.isArray(data?.banners)
//           ? data.banners.filter(
//               (banner: HeroBanner) =>
//                 banner &&
//                 typeof banner.id === "string" &&
//                 typeof banner.image === "string" &&
//                 banner.image.trim() !== "",
//             )
//           : [];

//         setSliderImages(banners);
//         setCurrentIndex(0);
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

//   const prevSlide = () => {
//     setCurrentIndex((previousIndex) =>
//       previousIndex === 0 ? sliderImages.length - 1 : previousIndex - 1,
//     );
//   };

//   const nextSlide = () => {
//     setCurrentIndex(
//       (previousIndex) => (previousIndex + 1) % sliderImages.length,
//     );
//   };

//   if (loading || sliderImages.length === 0) {
//     return null;
//   }

//   const currentSlide = sliderImages[currentIndex];

//   if (!currentSlide) {
//     return null;
//   }

//   return (
//     <div className="group relative aspect-[16/7] w-full min-w-0 overflow-hidden bg-[#082553] lg:aspect-[1920/490] lg:max-h-[490px]">
//       {/* Images container */}
//       <div
//         className="flex h-full w-full min-w-0 transition-transform duration-700 ease-in-out"
//         style={{
//           transform: `translateX(-${currentIndex * 100}%)`,
//         }}
//       >
//         {sliderImages.map((slide) => (
//           <div key={slide.id} className="relative h-full w-full min-w-0 shrink-0 basis-full">
//             <picture className="block h-full w-full">
//               <source
//                 media="(min-width: 768px)"
//                 srcSet={slide.image}
//               />
//               <img
//                 src={slide.mobileImage || slide.image}
//                 alt={slide.name || t("homepageBanner")}
//                 className="block h-full w-full object-contain object-center lg:object-cover"
//                 loading="eager"
//                 onError={() => {
//                   console.error("Hero banner image failed to load:", slide.image);
//                 }}
//               />
//             </picture>

//             {/* Banner content */}
//             {/* <div className="absolute inset-0 z-10 flex items-end">
//               <div className="mx-auto w-full max-w-[1500px] px-3 pb-2 sm:px-14 sm:pb-8 lg:px-20">
//                 <span className="hidden rounded-full bg-[#d6a419] px-3 py-1 text-xs font-extrabold text-[#12233F] sm:inline-block">
//                   {t("featuredOffer")}
//                 </span>

//                 <h2 className="line-clamp-1 text-xs font-extrabold text-white sm:mt-2 sm:text-2xl md:text-3xl">
//                   {slide.name}
//                 </h2>

//                 <p className="mt-1 hidden max-w-lg text-xs text-slate-200 md:block md:text-sm">
//                   {t("discoverDeals")}
//                 </p>

//                 {slide.link && (
//                   <a
//                     href={slide.link}
//                     className="mt-3 hidden items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#12233F] transition hover:bg-[#d6a419] md:inline-flex md:mt-4 md:px-5 md:py-2.5"
//                   >
//                     {t("shopNow")}
//                     <ArrowRight size={14} />
//                   </a>
//                 )}
//               </div>
//             </div> */}
//           </div>
//         ))}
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
//         <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-5">
//           {sliderImages.map((slide, index) => (
//             <button
//               key={slide.id}
//               type="button"
//               onClick={() => setCurrentIndex(index)}
//               aria-label={`${t("goToSlide")} ${index + 1}`}
//               aria-current={currentIndex === index ? "true" : undefined}
//               className={`h-2.5 rounded-full transition-all ${
//                 currentIndex === index
//                   ? "w-3 bg-[#d6a419]"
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
  HERO BANNER SIZES
  -----------------------------------------------------------
  Desktop / Laptop (1024px+)  : 1920 x 490 px  (ratio 1920:490)
  Mobile + Tablet (< 1024px)  : 1200 x 525 px  (ratio 16:7)

  Mobile image না থাকলে desktop image fallback হিসেবে দেখাবে।
*/

type HeroBanner = {
  id: string;
  name: string;
  image: string; // Desktop / Laptop image
  mobileImage?: string | null; // Mobile image (optional)
  link?: string | null;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
  /\/+$/,
  "",
);

export default function HeroImageSlider() {
  const { t } = useLanguage();
  const [sliderImages, setSliderImages] = useState<HeroBanner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadHeroBanners = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/banners/public/homepage-hero`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Hero banner load করতে সমস্যা হয়েছে",
          );
        }

        const banners: HeroBanner[] = Array.isArray(data?.banners)
          ? data.banners.filter(
              (banner: HeroBanner) =>
                banner &&
                typeof banner.id === "string" &&
                typeof banner.image === "string" &&
                banner.image.trim() !== "",
            )
          : [];

        setSliderImages(banners);
        setCurrentIndex(0);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Homepage Hero Banner Load Error:", error);
        setSliderImages([]);
        setCurrentIndex(0);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadHeroBanners();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (sliderImages.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentIndex(
        (previousIndex) => (previousIndex + 1) % sliderImages.length,
      );
    }, 10000);

    return () => clearInterval(timer);
  }, [sliderImages.length]);

  const prevSlide = () => {
    setCurrentIndex((previousIndex) =>
      previousIndex === 0 ? sliderImages.length - 1 : previousIndex - 1,
    );
  };

  const nextSlide = () => {
    setCurrentIndex(
      (previousIndex) => (previousIndex + 1) % sliderImages.length,
    );
  };

  if (loading || sliderImages.length === 0) {
    return null;
  }

  const currentSlide = sliderImages[currentIndex];

  if (!currentSlide) {
    return null;
  }

  return (
    // Mobile + Tablet: ratio 16:7 (1200 x 525)
    // Desktop (1024px+): ratio 1920:490, max height 490px
    <div className="group relative aspect-[16/7] w-full min-w-0 overflow-hidden bg-[#082553] lg:aspect-[1920/490] lg:max-h-[490px]">
      {/* Images container */}
      <div
        className="flex h-full w-full min-w-0 transition-transform duration-700 ease-in-out"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {sliderImages.map((slide, index) => {
          const slideContent = (
            <picture className="block h-full w-full">
              {/* 1024px এর উপরে desktop image, নিচে mobile image */}
              <source media="(min-width: 1024px)" srcSet={slide.image} />
              <img
                src={slide.mobileImage || slide.image}
                alt={slide.name || t("homepageBanner")}
                className="block h-full w-full object-cover object-center"
                loading={index === 0 ? "eager" : "lazy"}
                draggable={false}
                onError={() => {
                  console.error(
                    "Hero banner image failed to load:",
                    slide.image,
                  );
                }}
              />
            </picture>
          );

          return (
            <div
              key={slide.id}
              className="relative h-full w-full min-w-0 shrink-0 basis-full"
            >
              {slide.link ? (
                <a
                  href={slide.link}
                  className="block h-full w-full"
                  aria-label={slide.name || t("homepageBanner")}
                  tabIndex={currentIndex === index ? 0 : -1}
                >
                  {slideContent}
                </a>
              ) : (
                slideContent
              )}
            </div>
          );
        })}
      </div>

      {/* Previous button */}
      {sliderImages.length > 1 && (
        <button
          type="button"
          onClick={prevSlide}
          aria-label={t("previousSlide")}
          className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#12233F] opacity-100 shadow-md transition hover:bg-white sm:left-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronLeft size={20} />
        </button>
      )}

      {/* Next button */}
      {sliderImages.length > 1 && (
        <button
          type="button"
          onClick={nextSlide}
          aria-label={t("nextSlide")}
          className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#12233F] opacity-100 shadow-md transition hover:bg-white sm:right-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronRight size={20} />
        </button>
      )}

      {/* Dots indicator */}
      {sliderImages.length > 1 && (
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-4">
          {sliderImages.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`${t("goToSlide")} ${index + 1}`}
              aria-current={currentIndex === index ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                currentIndex === index
                  ? "w-5 bg-[#d6a419]"
                  : "w-2.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}