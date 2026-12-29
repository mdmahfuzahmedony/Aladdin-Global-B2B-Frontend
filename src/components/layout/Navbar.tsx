
// "use client";

// import * as appAuth from "@/lib/auth-session";
// import { useCallback, useEffect, useRef, useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";

// import {
//   User,
//   ShoppingCart,
//   Home,
//   Package,
//   ChevronDown,
//   Tags,
//   X,
//   ArrowLeftRight,
//   Menu,
// } from "lucide-react";

// import CartSidebar from "../sidebar/CartSidebar";
// import { LanguageDropdown } from "../header/navbar/language-dropdown";
// import { AccountDropdown } from "./../header/navbar/account-dropdown";
// import { AllCategoriesMenu } from "../header/navbar/AllCategoriesMenu";
// import { NavbarSearch } from "../header/navbar/NavbarSearch";
// import { getCustomerUnreadCount } from "@/lib/chat-store";

// import { useCompare } from "../../context/CompareContext";
// import { useLanguage } from "../../context/LanguageContext";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// type CartItem = {
//   id: string;
//   productId?: string;
//   quantity: number;
//   [key: string]: any;
// };

// type TopBanner = {
//   id?: string;
//   imageUrl?: string;
//   image?: string;
//   mobileImage?: string | null;
//   title?: string;
//   name?: string;
//   link?: string;
//   [key: string]: any;
// };

// export default function MainNavbar() {
//   const pathname = usePathname();

//   const { compareCount } = useCompare();
//   const { t } = useLanguage();

//   const [isHydrated, setIsHydrated] = useState(false);

//   const [cartOpen, setCartOpen] = useState(false);
//   const [accountOpen, setAccountOpen] = useState(false);
//   const [categoryOpen, setCategoryOpen] = useState(false);
//   const [categoryMenuMounted, setCategoryMenuMounted] = useState(false);
//   const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);

//   const categoryCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

//   const [isSignedIn, setIsSignedIn] = useState(false);
//   const [authReady, setAuthReady] = useState(false);

//   const [cartItems, setCartItems] = useState<CartItem[]>([]);
//   const [topBanners, setTopBanners] = useState<TopBanner[]>([]);
//   const [currentTopBanner, setCurrentTopBanner] = useState(0);
//   const [unreadCustomerCount, setUnreadCustomerCount] = useState(0);

//   // =====================================================
//   // SCROLL TO TOP
//   // =====================================================

//   const scrollToTop = useCallback(() => {
//     window.scrollTo({
//       top: 0,
//       left: 0,
//       behavior: "instant",
//     });
//   }, []);

//   // Every route change starts at the top.
//   useEffect(() => {
//     scrollToTop();
//   }, [pathname, scrollToTop]);

//   // Handle clicking Home/Logo even when already on Home.
//   const handleHomeClick = () => {
//     if (pathname === "/") {
//       scrollToTop();
//     }
//   };

//   // Handle clicking Products even when already on Products.
//   const handleProductsClick = () => {
//     if (pathname === "/products") {
//       scrollToTop();
//     }
//   };

//   // =====================================================
//   // UNREAD CHAT
//   // =====================================================

//   useEffect(() => {
//     const updateUnread = () => {
//       setUnreadCustomerCount(getCustomerUnreadCount());
//     };

//     updateUnread();

//     window.addEventListener("aladdin_chat_update", updateUnread);
//     window.addEventListener("storage", updateUnread);

//     return () => {
//       window.removeEventListener("aladdin_chat_update", updateUnread);
//       window.removeEventListener("storage", updateUnread);
//     };
//   }, []);

//   // =====================================================
//   // HYDRATION
//   // =====================================================

//   useEffect(() => {
//     setIsHydrated(true);
//   }, []);

//   const visibleCompareCount = isHydrated ? compareCount : 0;

//   // =====================================================
//   // CATEGORY TIMER CLEANUP
//   // =====================================================

//   useEffect(() => {
//     return () => {
//       if (categoryCloseTimer.current) {
//         clearTimeout(categoryCloseTimer.current);
//       }
//     };
//   }, []);

//   // =====================================================
//   // AUTH TOKEN
//   // =====================================================

//   const getAccessToken = useCallback(async () => {
//     const {
//       data: { session },
//     } = await appAuth.getAuthSession();

//     return session?.access_token ?? null;
//   }, []);

//   // =====================================================
//   // LOAD CART
//   // =====================================================

//   const loadCart = useCallback(async () => {
//     try {
//       const token = await getAccessToken();

//       if (!token) {
//         setIsSignedIn(false);
//         setCartItems([]);
//         return;
//       }

//       setIsSignedIn(true);

//       const response = await fetch(`${API_BASE_URL}/api/cart`, {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//         cache: "no-store",
//       });

//       if (!response.ok) {
//         throw new Error("Cart load করতে সমস্যা হয়েছে");
//       }

//       const result = await response.json();

//       const items = Array.isArray(result)
//         ? result
//         : (result?.items ?? result?.data?.items ?? result?.data ?? []);

//       setCartItems(Array.isArray(items) ? items : []);
//     } catch (error) {
//       console.error("Load cart error:", error);
//     }
//   }, [getAccessToken]);

//   // =====================================================
//   // AUTH SESSION
//   // =====================================================

//   useEffect(() => {
//     let mounted = true;

//     const initializeAuth = async () => {
//       try {
//         const {
//           data: { session },
//         } = await appAuth.getAuthSession();

//         if (!mounted) return;

//         setIsSignedIn(Boolean(session?.access_token));
//         setAuthReady(true);

//         if (session?.access_token) {
//           await loadCart();
//         } else {
//           setCartItems([]);
//         }
//       } catch (error) {
//         console.error("Auth initialization error:", error);

//         if (mounted) {
//           setIsSignedIn(false);
//           setCartItems([]);
//           setAuthReady(true);
//         }
//       }
//     };

//     void initializeAuth();

//     const {
//       data: { subscription },
//     } = appAuth.onAuthStateChange((event, session) => {
//       if (!mounted) return;

//       if (event === "SIGNED_OUT") {
//         setIsSignedIn(false);
//         setCartItems([]);
//         setCartOpen(false);
//         setAccountOpen(false);
//         setAuthReady(true);
//         return;
//       }

//       if (
//         event === "SIGNED_IN" ||
//         event === "TOKEN_REFRESHED" ||
//         event === "USER_UPDATED"
//       ) {
//         setIsSignedIn(Boolean(session?.access_token));
//         setAuthReady(true);

//         if (session?.access_token) {
//           window.setTimeout(() => {
//             if (mounted) void loadCart();
//           }, 0);
//         }
//       }
//     });

//     return () => {
//       mounted = false;
//       subscription.unsubscribe();
//     };
//   }, [loadCart]);

//   // =====================================================
//   // TOP BANNERS
//   // =====================================================

//   useEffect(() => {
//     let mounted = true;

//     const fetchBanners = async () => {
//       try {
//         const response = await fetch(
//           `${API_BASE_URL}/api/banners/public/top`,
//           {
//             cache: "no-store",
//           },
//         );

//         if (!response.ok) return;

//         const result = await response.json();

//         const banners = Array.isArray(result)
//           ? result
//           : (result?.banners ?? result?.data?.banners ?? result?.data ?? []);

//         if (mounted && Array.isArray(banners)) {
//           setTopBanners(banners);
//           setCurrentTopBanner(0);
//         }
//       } catch (error) {
//         console.error("Fetch top banners error:", error);
//       }
//     };

//     void fetchBanners();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   // =====================================================
//   // BANNER SLIDESHOW
//   // =====================================================

//   useEffect(() => {
//     if (topBanners.length <= 1) return;

//     const interval = window.setInterval(() => {
//       setCurrentTopBanner((previous) => (previous + 1) % topBanners.length);
//     }, 5000);

//     return () => window.clearInterval(interval);
//   }, [topBanners.length]);

//   // =====================================================
//   // OUTSIDE CLICK
//   // =====================================================

//   useEffect(() => {
//     const handleOutsideClick = (event: globalThis.MouseEvent) => {
//       const target = event.target as HTMLElement;

//       if (
//         !target.closest("[data-account-area]") &&
//         !target.closest("[data-account-dropdown]")
//       ) {
//         setAccountOpen(false);
//       }

//       if (!target.closest("[data-category-area]")) {
//         setCategoryOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleOutsideClick);

//     return () => {
//       document.removeEventListener("mousedown", handleOutsideClick);
//     };
//   }, []);

//   // =====================================================
//   // CART HANDLERS
//   // =====================================================

//   const handleOpenCart = async () => {
//     const token = await getAccessToken();

//     setAccountOpen(false);
//     setCategoryOpen(false);
//     setMobileCategoriesOpen(false);
//     setCartOpen(true);

//     if (!token) {
//       setIsSignedIn(false);
//       setCartItems([]);
//       return;
//     }

//     setIsSignedIn(true);

//     await loadCart();
//   };

//   const handleCartChanged = async () => {
//     await loadCart();
//   };

//   // =====================================================
//   // ACCOUNT HANDLERS
//   // =====================================================

//   const handleAccountToggle = () => {
//     setAccountOpen((previous) => !previous);
//     setCategoryOpen(false);
//     setMobileCategoriesOpen(false);
//     setCartOpen(false);
//   };

//   // =====================================================
//   // CATEGORY HANDLERS
//   // =====================================================

//   const lastCategoryInteraction = useRef<number>(0);

//   const handleCategoryMouseEnter = () => {
//     if (categoryCloseTimer.current) {
//       clearTimeout(categoryCloseTimer.current);
//       categoryCloseTimer.current = null;
//     }

//     setCategoryMenuMounted(true);
//     setCategoryOpen(true);
//   };

//   const handleCategoryMouseLeave = () => {
//     if (categoryCloseTimer.current) {
//       clearTimeout(categoryCloseTimer.current);
//     }

//     categoryCloseTimer.current = setTimeout(() => {
//       if (Date.now() - lastCategoryInteraction.current < 1200) {
//         return;
//       }

//       setCategoryOpen(false);
//       categoryCloseTimer.current = null;
//     }, 280);
//   };

//   const handleToggleCategories = () => {
//     setCategoryMenuMounted(true);
//     setCategoryOpen((previous) => !previous);
//     setAccountOpen(false);
//     setCartOpen(false);
//   };

//   const handleOpenMobileCategories = () => {
//     setMobileCategoriesOpen(true);
//     setAccountOpen(false);
//     setCartOpen(false);
//     setCategoryOpen(false);
//   };

//   // =====================================================
//   // CART COUNT
//   // =====================================================

//   const cartCount = cartItems.reduce(
//     (total, item) => total + (Number(item.quantity) || 0),
//     0,
//   );

//   // =====================================================
//   // ACTIVE BANNER
//   // =====================================================

//   const activeBanner = topBanners[currentTopBanner];

//   const bannerImage = activeBanner?.imageUrl || activeBanner?.image || "";

//   const mobileBannerImage = activeBanner?.mobileImage || bannerImage;

//   const bannerTitle =
//     activeBanner?.title || activeBanner?.name || "Promotional banner";

//   // =====================================================
//   // PROMO BANNER
//   // =====================================================

//   const bannerContent = (
//     <div className="relative w-full overflow-hidden rounded-none bg-slate-100 aspect-[5/1] md:aspect-auto md:h-[60px]">
//       {bannerImage ? (
//         <Link
//           href={activeBanner?.link || "/"}
//           scroll={true}
//           onClick={() => {
//             if (!activeBanner?.link || activeBanner.link === "/") {
//               handleHomeClick();
//             }
//           }}
//           className="block h-full w-full"
//           aria-label={bannerTitle}
//         >
//           <picture className="block h-full w-full">
//             <source media="(min-width: 768px)" srcSet={bannerImage} />
//             <img
//               src={mobileBannerImage}
//               alt={bannerTitle}
//               className="h-full w-full object-cover"
//             />
//           </picture>
//         </Link>
//       ) : (
//         <div className="flex h-full items-center justify-center bg-gradient-to-r from-[#12233F] to-[#243e65] px-3 text-center text-white">
//           <div>
//             <p className="text-xs font-bold sm:text-sm">
//               Discover Great Products
//             </p>
//             <p className="mt-1 text-[10px] text-white/80 sm:text-xs">
//               Shop your favorites at Aladin Global
//             </p>
//           </div>
//         </div>
//       )}

//       {topBanners.length > 1 && (
//         <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-1.5">
//           {topBanners.map((banner, index) => (
//             <button
//               key={banner.id || index}
//               type="button"
//               aria-label={`Show banner ${index + 1}`}
//               onClick={() => setCurrentTopBanner(index)}
//               className={`h-1.5 rounded-full transition-all ${
//                 currentTopBanner === index
//                   ? "w-5 bg-[#D6A419]"
//                   : "w-1.5 bg-white/80"
//               }`}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );

//   // =====================================================
//   // RENDER
//   // =====================================================

//   return (
//     <>
//       <div id="main-site-navbar" className="sticky top-0 z-50 w-full shadow-xs">

//         {/* TOP PROMO BANNER */}
//         <div className="w-full max-w-none px-0 py-0">
//           {bannerContent}
//         </div>

//         {/* =================================================
//             DESKTOP HEADER
//         ================================================= */}

//         <header className="hidden border-b border-white/10 bg-[#24476B] xl:block">

//           {/* SECTION 1 */}
//           <div className="mx-auto flex min-h-[100px] max-w-[1500px] items-center gap-4 px-2 py-3 sm:px-3">

//             {/* LOGO */}
//             <Link
//               href="/"
//               scroll={true}
//               onClick={handleHomeClick}
//               className="flex shrink-0 items-center gap-2"
//             >
//               <span className="flex h-18 w-18 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
//                 <img
//                   src="/logo3.svg"
//                   alt=""
//                   className="h-full w-full object-contain"
//                 />
//               </span>

//               <span className="flex h-14 w-[210px] shrink-0 items-center justify-center overflow-hidden">
//                 <img
//                   src="/logoName.png"
//                   alt="Aladdin Global B2B"
//                   className="h-[84px] w-[210px] max-w-none object-contain"
//                 />
//               </span>
//             </Link>

//             {/* DESKTOP SEARCH */}
//             <NavbarSearch variant="desktop" className="ml-[50px]" />

//             <div className="flex shrink-0 flex-row-reverse items-center gap-2">

//               {/* CART */}
//               <button
//                 type="button"
//                 onClick={handleOpenCart}
//                 className="flex shrink-0 flex-col items-center text-white transition hover:text-[#D6A419]"
//               >
//                 <div className="relative">
//                   <ShoppingCart size={22} />

//                   {cartCount > 0 && (
//                     <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D6A419] px-1 text-[10px] font-bold text-[#12233F]">
//                       {cartCount}
//                     </span>
//                   )}
//                 </div>

//                 <span className="mt-1 text-[11px] font-semibold">
//                   {t("cart")}
//                 </span>
//               </button>

//               {/* ACCOUNT */}
//               <div
//                 data-account-area
//                 className="relative shrink-0"
//                 onMouseEnter={() => setAccountOpen(true)}
//                 onMouseLeave={() => setAccountOpen(false)}
//               >
//                 <button
//                   type="button"
//                   onClick={handleAccountToggle}
//                   aria-expanded={accountOpen}
//                   className="flex flex-col items-center text-white transition hover:text-[#D6A419]"
//                 >
//                   <div className="relative">
//                     <User size={22} />

//                     {unreadCustomerCount > 0 && (
//                       <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-xs animate-pulse">
//                         {unreadCustomerCount > 9 ? "9+" : unreadCustomerCount}
//                       </span>
//                     )}
//                   </div>

//                   <span className="mt-1 text-[11px] font-semibold">
//                     {t("account")}
//                   </span>
//                 </button>

//                 {accountOpen && (
//                   <div
//                     data-account-dropdown
//                     className="absolute right-0 top-full z-[100] w-[300px] pt-3"
//                   >
//                     <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-white shadow-xl">
//                       <AccountDropdown onClose={() => setAccountOpen(false)} />
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* COMPARE */}
//               <Link
//                 href="/compare"
//                 scroll={true}
//                 className="flex shrink-0 flex-col items-center text-white transition hover:text-[#D6A419]"
//               >
//                 <div className="relative">
//                   <ArrowLeftRight size={22} />

//                   {visibleCompareCount > 0 && (
//                     <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D6A419] px-1 text-[10px] font-bold text-[#12233F]">
//                       {visibleCompareCount}
//                     </span>
//                   )}
//                 </div>

//                 <span className="mt-1 text-[11px] font-semibold">
//                   {t("compare")}
//                 </span>
//               </Link>

//               {/* LANGUAGE */}
//               <div className="text-white">
//                 <LanguageDropdown />
//               </div>
//             </div>
//           </div>

//           {/* SECTION 2 */}
//           <div className="border-t border-white/10">
//             <nav className="mx-auto flex h-[46px] items-center gap-5 px-2 text-xs font-semibold text-white sm:h-[50px] sm:px-3 sm:text-sm lg:gap-8">

//               {/* ALL CATEGORIES */}
//               <div
//                 className="relative flex h-full shrink-0 items-center"
//                 data-category-area
//                 onMouseLeave={handleCategoryMouseLeave}
//               >
//                 <button
//                   type="button"
//                   onClick={handleToggleCategories}
//                   onMouseEnter={handleCategoryMouseEnter}
//                   aria-expanded={categoryOpen}
//                   className="flex h-full items-center gap-1.5 bg-[#D6A419] px-4 text-xs font-bold text-[#12233F] transition hover:bg-[#e2b62f] sm:text-sm"
//                 >
//                   <Tags size={15} />
//                   {t("allCategories")}

//                   <ChevronDown
//                     size={14}
//                     className={`transition-transform duration-200 ${
//                       categoryOpen ? "rotate-180" : ""
//                     }`}
//                   />
//                 </button>

//                 {categoryMenuMounted && (
//                   <div
//                     className={`absolute left-0 top-full z-[90] w-fit max-w-[90vw] transition-[opacity,transform] duration-150 ease-out ${
//                       categoryOpen
//                         ? "pointer-events-auto visible translate-y-0 opacity-100"
//                         : "pointer-events-none invisible -translate-y-1 opacity-0"
//                     }`}
//                     onMouseEnter={() => {
//                       if (categoryOpen) {
//                         handleCategoryMouseEnter();
//                       }
//                     }}
//                     onMouseLeave={handleCategoryMouseLeave}
//                     onClick={() => {
//                       lastCategoryInteraction.current = Date.now();
//                     }}
//                     aria-hidden={!categoryOpen}
//                   >
//                     <div className="overflow-hidden rounded-b-lg border border-slate-200 bg-white text-slate-800 shadow-xl">
//                       <AllCategoriesMenu
//                         onClose={() => setCategoryOpen(false)}
//                         onInteract={() => {
//                           lastCategoryInteraction.current = Date.now();
//                         }}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* HOME */}
//               <Link
//                 href="/"
//                 scroll={true}
//                 onClick={handleHomeClick}
//                 className="transition hover:text-[#D6A419]"
//               >
//                 {t("home")}
//               </Link>

//               {/* PRODUCTS */}
//               <Link
//                 href="/products"
//                 scroll={true}
//                 onClick={handleProductsClick}
//                 className="transition hover:text-[#D6A419]"
//               >
//                 {t("products")}
//               </Link>
//             </nav>
//           </div>
//         </header>

//         {/* =================================================
//             MOBILE HEADER
//         ================================================= */}

//         <header className="border-b border-white/10 bg-[#24476B] py-3.5 text-white xl:hidden">
//           <div className="mx-auto max-w-[1500px] px-2 sm:px-3">

//             {/* MOBILE TOP ROW */}
//             <div className="flex items-center justify-between gap-0">

//               {/* CATEGORY BUTTON */}
//               <button
//                 type="button"
//                 onClick={handleOpenMobileCategories}
//                 aria-label={t("openCategories")}
//                 aria-expanded={mobileCategoriesOpen}
//                 className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-8 min-[360px]:w-8 min-[400px]:h-9 min-[400px]:w-9"
//               >
//                 <Menu size={23} />
//               </button>

//               {/* LOGO */}
//               <Link
//                 href="/"
//                 scroll={true}
//                 onClick={handleHomeClick}
//                 className="flex min-w-0 flex-1 items-center gap-1.5"
//               >
//                 <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white min-[360px]:h-9 min-[360px]:w-9 min-[400px]:h-10 min-[400px]:w-10 min-[430px]:h-11 min-[430px]:w-11">
//                   <img
//                     src="/logo3.svg"
//                     alt=""
//                     className="h-full w-full object-contain"
//                   />
//                 </span>

//                 <span className="flex h-12 w-[100px] shrink-0 items-center justify-center overflow-hidden min-[360px]:w-[115px] min-[400px]:w-[135px] min-[430px]:w-[160px] min-[470px]:w-[200px]">
//                   <img
//                     src="/logoName.png"
//                     alt="Aladdin Global B2B"
//                     className="h-auto w-full max-w-none object-contain"
//                   />
//                 </span>
//               </Link>

//               <div className="flex shrink-0 flex-row-reverse items-center gap-0">

//                 {/* CART */}
//                 <button
//                   type="button"
//                   onClick={handleOpenCart}
//                   aria-label={t("openCart")}
//                   className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
//                 >
//                   <ShoppingCart size={21} />

//                   {cartCount > 0 && (
//                     <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A419] px-1 text-[9px] font-bold text-[#12233F]">
//                       {cartCount}
//                     </span>
//                   )}
//                 </button>

//                 {/* ACCOUNT */}
//                 <button
//                   type="button"
//                   data-account-area
//                   onClick={handleAccountToggle}
//                   aria-label={t("openAccount")}
//                   aria-expanded={accountOpen}
//                   className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
//                 >
//                   <User size={21} />

//                   {unreadCustomerCount > 0 && (
//                     <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#0B1527] animate-pulse" />
//                   )}
//                 </button>

//                 {/* COMPARE */}
//                 <Link
//                   href="/compare"
//                   scroll={true}
//                   aria-label={t("compare")}
//                   className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
//                 >
//                   <ArrowLeftRight size={20} />

//                   {visibleCompareCount > 0 && (
//                     <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A419] px-1 text-[9px] font-bold text-[#12233F]">
//                       {visibleCompareCount}
//                     </span>
//                   )}
//                 </Link>

//                 {/* LANGUAGE */}
//                 <div className="flex shrink-0 items-center text-white">
//                   <LanguageDropdown />
//                 </div>
//               </div>
//             </div>

//             {/* MOBILE SEARCH */}
//             <NavbarSearch variant="mobile" className="mt-4" />

//             {/* MOBILE NAVIGATION */}
//             <nav className="mt-4 flex items-center justify-start gap-5 border-t border-white/10 px-2 pb-2 pt-4 text-xs font-semibold text-white sm:text-sm">

//               {/* HOME */}
//               <Link
//                 href="/"
//                 scroll={true}
//                 onClick={handleHomeClick}
//                 className="flex shrink-0 items-center gap-1.5 transition hover:text-[#D6A419]"
//               >
//                 <Home size={15} />
//                 {t("home")}
//               </Link>

//               {/* PRODUCTS */}
//               <Link
//                 href="/products"
//                 scroll={true}
//                 onClick={handleProductsClick}
//                 className="flex shrink-0 items-center gap-1.5 transition hover:text-[#D6A419]"
//               >
//                 <Package size={15} />
//                 {t("products")}
//               </Link>
//             </nav>
//           </div>
//         </header>
//       </div>

//       {/* =================================================
//           MOBILE CATEGORY DRAWER
//       ================================================= */}

//       {mobileCategoriesOpen && (
//         <div className="fixed inset-0 z-[100] xl:hidden">

//           <button
//             type="button"
//             aria-label={t("closeCategories")}
//             onClick={() => setMobileCategoriesOpen(false)}
//             className="absolute inset-0 h-full w-full bg-slate-950/50"
//           />

//           <aside
//             className="absolute left-0 top-0 flex h-full w-screen max-w-sm flex-col bg-white text-slate-800 shadow-2xl"
//             role="dialog"
//             aria-modal="true"
//             aria-label={t("allCategories")}
//           >
//             <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/10 bg-[#193653] px-4">

//               <div className="flex items-center gap-2">
//                 <Tags size={20} className="text-[#D6A419]" />

//                 <h2 className="text-base font-bold text-white">
//                   {t("allCategories")}
//                 </h2>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setMobileCategoriesOpen(false)}
//                 aria-label={t("closeCategoriesSidebar")}
//                 className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10"
//               >
//                 <X size={21} />
//               </button>
//             </div>

//             <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
//               <AllCategoriesMenu
//                 mode="mobile"
//                 onClose={() => setMobileCategoriesOpen(false)}
//               />
//             </div>
//           </aside>
//         </div>
//       )}

//       {/* =================================================
//           MOBILE ACCOUNT DRAWER
//       ================================================= */}

//       {accountOpen && (
//         <div className="fixed inset-0 z-[90] xl:hidden">

//           <button
//             type="button"
//             aria-label="Close account"
//             onClick={() => setAccountOpen(false)}
//             className="absolute inset-0 h-full w-full bg-slate-950/50"
//           />

//           <aside
//             data-account-dropdown
//             className="absolute right-0 top-0 flex h-full w-screen max-w-sm flex-col bg-white text-slate-800 shadow-2xl"
//           >
//             <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/10 bg-[#193653] px-4">

//               <div className="flex items-center gap-2">
//                 <User size={20} className="text-[#D6A419]" />

//                 <h2 className="text-base font-bold text-white">
//                   {t("myAccount")}
//                 </h2>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setAccountOpen(false)}
//                 aria-label="Close account sidebar"
//                 className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10"
//               >
//                 <X size={21} />
//               </button>
//             </div>

//             <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
//               <AccountDropdown onClose={() => setAccountOpen(false)} />
//             </div>
//           </aside>
//         </div>
//       )}

//       {/* =================================================
//           CART SIDEBAR
//       ================================================= */}

//       {cartOpen && (
//         <CartSidebar
//           isOpen={cartOpen}
//           onClose={() => setCartOpen(false)}
//           onCartChanged={handleCartChanged}
//         />
//       )}
//     </>
//   );
// }



"use client";

import * as appAuth from "@/lib/auth-session";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  User,
  ShoppingCart,
  Home,
  Package,
  ChevronDown,
  Tags,
  X,
  ArrowLeftRight,
  Menu,
} from "lucide-react";

import CartSidebar from "../sidebar/CartSidebar";
import { LanguageDropdown } from "../header/navbar/language-dropdown";
import { AccountDropdown } from "./../header/navbar/account-dropdown";
import { AllCategoriesMenu } from "../header/navbar/AllCategoriesMenu";
import { NavbarSearch } from "../header/navbar/NavbarSearch";
import { getCustomerUnreadCount } from "@/lib/chat-store";

import { useCompare } from "../../context/CompareContext";
import { useLanguage } from "../../context/LanguageContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type CartItem = {
  id: string;
  productId?: string;
  quantity: number;
  [key: string]: any;
};

type TopBanner = {
  id?: string;
  imageUrl?: string;
  image?: string;
  mobileImage?: string | null;
  title?: string;
  name?: string;
  link?: string;
  [key: string]: any;
};

export default function MainNavbar() {
  const pathname = usePathname();

  const { compareCount } = useCompare();
  const { t } = useLanguage();

  const [isHydrated, setIsHydrated] = useState(false);
  const [isNavbarCompact, setIsNavbarCompact] = useState(false);

  // Smoothly compact both navbar rows after the page starts scrolling.
  useEffect(() => {
    const handleScroll = () => setIsNavbarCompact(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryMenuMounted, setCategoryMenuMounted] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);

  const categoryCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [topBanners, setTopBanners] = useState<TopBanner[]>([]);
  const [currentTopBanner, setCurrentTopBanner] = useState(0);
  const [unreadCustomerCount, setUnreadCustomerCount] = useState(0);

  // =====================================================
  // SCROLL TO TOP
  // =====================================================

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // Every route change starts at the top.
  useEffect(() => {
    scrollToTop();
  }, [pathname, scrollToTop]);

  // Handle clicking Home/Logo even when already on Home.
  const handleHomeClick = () => {
    if (pathname === "/") {
      scrollToTop();
    }
  };

  // Handle clicking Products even when already on Products.
  const handleProductsClick = () => {
    if (pathname === "/products") {
      scrollToTop();
    }
  };

  // =====================================================
  // UNREAD CHAT
  // =====================================================

  useEffect(() => {
    const updateUnread = () => {
      setUnreadCustomerCount(getCustomerUnreadCount());
    };

    updateUnread();

    window.addEventListener("aladdin_chat_update", updateUnread);
    window.addEventListener("storage", updateUnread);

    return () => {
      window.removeEventListener("aladdin_chat_update", updateUnread);
      window.removeEventListener("storage", updateUnread);
    };
  }, []);

  // =====================================================
  // HYDRATION
  // =====================================================

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const visibleCompareCount = isHydrated ? compareCount : 0;

  // =====================================================
  // CATEGORY TIMER CLEANUP
  // =====================================================

  useEffect(() => {
    return () => {
      if (categoryCloseTimer.current) {
        clearTimeout(categoryCloseTimer.current);
      }
    };
  }, []);

  // =====================================================
  // AUTH TOKEN
  // =====================================================

  const getAccessToken = useCallback(async () => {
    const {
      data: { session },
    } = await appAuth.getAuthSession();

    return session?.access_token ?? null;
  }, []);

  // =====================================================
  // LOAD CART
  // =====================================================

  const loadCart = useCallback(async () => {
    try {
      const token = await getAccessToken();

      if (!token) {
        setIsSignedIn(false);
        setCartItems([]);
        return;
      }

      setIsSignedIn(true);

      const response = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Cart load করতে সমস্যা হয়েছে");
      }

      const result = await response.json();

      const items = Array.isArray(result)
        ? result
        : (result?.items ?? result?.data?.items ?? result?.data ?? []);

      setCartItems(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Load cart error:", error);
    }
  }, [getAccessToken]);

  // =====================================================
  // AUTH SESSION
  // =====================================================

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const {
          data: { session },
        } = await appAuth.getAuthSession();

        if (!mounted) return;

        setIsSignedIn(Boolean(session?.access_token));
        setAuthReady(true);

        if (session?.access_token) {
          await loadCart();
        } else {
          setCartItems([]);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);

        if (mounted) {
          setIsSignedIn(false);
          setCartItems([]);
          setAuthReady(true);
        }
      }
    };

    void initializeAuth();

    const {
      data: { subscription },
    } = appAuth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_OUT") {
        setIsSignedIn(false);
        setCartItems([]);
        setCartOpen(false);
        setAccountOpen(false);
        setAuthReady(true);
        return;
      }

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setIsSignedIn(Boolean(session?.access_token));
        setAuthReady(true);

        if (session?.access_token) {
          window.setTimeout(() => {
            if (mounted) void loadCart();
          }, 0);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadCart]);

  // =====================================================
  // TOP BANNERS
  // =====================================================

  useEffect(() => {
    let mounted = true;

    const fetchBanners = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/banners/public/top`,
          {
            cache: "no-store",
          },
        );

        if (!response.ok) return;

        const result = await response.json();

        const banners = Array.isArray(result)
          ? result
          : (result?.banners ?? result?.data?.banners ?? result?.data ?? []);

        if (mounted && Array.isArray(banners)) {
          setTopBanners(banners);
          setCurrentTopBanner(0);
        }
      } catch (error) {
        console.error("Fetch top banners error:", error);
      }
    };

    void fetchBanners();

    return () => {
      mounted = false;
    };
  }, []);

  // =====================================================
  // BANNER SLIDESHOW
  // =====================================================

  useEffect(() => {
    if (topBanners.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentTopBanner((previous) => (previous + 1) % topBanners.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [topBanners.length]);

  // =====================================================
  // OUTSIDE CLICK
  // =====================================================

  useEffect(() => {
    const handleOutsideClick = (event: globalThis.MouseEvent) => {
      const target = event.target as HTMLElement;

      if (
        !target.closest("[data-account-area]") &&
        !target.closest("[data-account-dropdown]")
      ) {
        setAccountOpen(false);
      }

      if (!target.closest("[data-category-area]")) {
        setCategoryOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // =====================================================
  // CART HANDLERS
  // =====================================================

  const handleOpenCart = async () => {
    const token = await getAccessToken();

    setAccountOpen(false);
    setCategoryOpen(false);
    setMobileCategoriesOpen(false);
    setCartOpen(true);

    if (!token) {
      setIsSignedIn(false);
      setCartItems([]);
      return;
    }

    setIsSignedIn(true);

    await loadCart();
  };

  const handleCartChanged = async () => {
    await loadCart();
  };

  // =====================================================
  // ACCOUNT HANDLERS
  // =====================================================

  const handleAccountToggle = () => {
    setAccountOpen((previous) => !previous);
    setCategoryOpen(false);
    setMobileCategoriesOpen(false);
    setCartOpen(false);
  };

  // =====================================================
  // CATEGORY HANDLERS
  // =====================================================

  const lastCategoryInteraction = useRef<number>(0);

  const handleCategoryMouseEnter = () => {
    if (categoryCloseTimer.current) {
      clearTimeout(categoryCloseTimer.current);
      categoryCloseTimer.current = null;
    }

    setCategoryMenuMounted(true);
    setCategoryOpen(true);
  };

  const handleCategoryMouseLeave = () => {
    if (categoryCloseTimer.current) {
      clearTimeout(categoryCloseTimer.current);
    }

    categoryCloseTimer.current = setTimeout(() => {
      if (Date.now() - lastCategoryInteraction.current < 1200) {
        return;
      }

      setCategoryOpen(false);
      categoryCloseTimer.current = null;
    }, 280);
  };

  const handleToggleCategories = () => {
    setCategoryMenuMounted(true);
    setCategoryOpen((previous) => !previous);
    setAccountOpen(false);
    setCartOpen(false);
  };

  const handleOpenMobileCategories = () => {
    setMobileCategoriesOpen(true);
    setAccountOpen(false);
    setCartOpen(false);
    setCategoryOpen(false);
  };

  // =====================================================
  // CART COUNT
  // =====================================================

  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );

  // =====================================================
  // ACTIVE BANNER
  // =====================================================

  const activeBanner = topBanners[currentTopBanner];

  const bannerImage = activeBanner?.imageUrl || activeBanner?.image || "";

  const mobileBannerImage = activeBanner?.mobileImage || bannerImage;

  const bannerTitle =
    activeBanner?.title || activeBanner?.name || "Promotional banner";

  // =====================================================
  // PROMO BANNER
  // =====================================================

  const bannerContent = (
    <div className="relative w-full overflow-hidden rounded-none bg-slate-100 aspect-[5/1] md:aspect-auto md:h-[60px]">
      {bannerImage ? (
        <Link
          href={activeBanner?.link || "/"}
          scroll={true}
          onClick={() => {
            if (!activeBanner?.link || activeBanner.link === "/") {
              handleHomeClick();
            }
          }}
          className="block h-full w-full"
          aria-label={bannerTitle}
        >
          <picture className="block h-full w-full">
            <source media="(min-width: 768px)" srcSet={bannerImage} />
            <img
              src={mobileBannerImage}
              alt={bannerTitle}
              className="h-full w-full object-cover"
            />
          </picture>
        </Link>
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-r from-[#12233F] to-[#243e65] px-3 text-center text-white">
          <div>
            <p className="text-xs font-bold sm:text-sm">
              Discover Great Products
            </p>
            <p className="mt-1 text-[10px] text-white/80 sm:text-xs">
              Shop your favorites at Aladin Global
            </p>
          </div>
        </div>
      )}

      {topBanners.length > 1 && (
        <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-1.5">
          {topBanners.map((banner, index) => (
            <button
              key={banner.id || index}
              type="button"
              aria-label={`Show banner ${index + 1}`}
              onClick={() => setCurrentTopBanner(index)}
              className={`h-1.5 rounded-full transition-all ${
                currentTopBanner === index
                  ? "w-5 bg-[#D6A419]"
                  : "w-1.5 bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      {/* TOP PROMO BANNER: scrolls away; it is intentionally outside the sticky navbar. */}
      <div className="w-full max-w-none px-0 py-0">
        {bannerContent}
      </div>

      <div id="main-site-navbar" className="sticky top-0 z-50 w-full shadow-xs">

        {/* =================================================
            DESKTOP HEADER
        ================================================= */}

        <header className="hidden xl:block">

          {/* SECTION 1: keep the original navy-blue main navbar. */}
          <div className="border-b border-white/10 bg-[#24476B]">
          <div
            className={`mx-auto flex max-w-[1500px] items-center gap-4 px-2 sm:px-3 transition-[min-height,padding] duration-300 ease-in-out ${
              isNavbarCompact ? "min-h-[62px] py-0.5" : "min-h-[84px] py-1.5"
            }`}
          >

            {/* LOGO */}
            <Link
              href="/"
              scroll={true}
              onClick={handleHomeClick}
              className="flex shrink-0 items-center gap-2"
            >
              <span
                className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white transition-[width,height,border-radius] duration-300 ease-in-out ${
                  isNavbarCompact ? "h-14 w-14 rounded-lg" : "h-18 w-18"
                }`}
              >
                <img
                  src="/logo3.svg"
                  alt=""
                  className="h-full w-full object-contain"
                />
              </span>

              <span
                className={`flex shrink-0 items-center justify-center overflow-hidden transition-[width,height] duration-300 ease-in-out ${
                  isNavbarCompact ? "h-11 w-[170px]" : "h-14 w-[210px]"
                }`}
              >
                <img
                  src="/logoName.png"
                  alt="Aladdin Global B2B"
                  className={`max-w-none object-contain transition-[width,height] duration-300 ease-in-out ${
                    isNavbarCompact ? "h-[66px] w-[170px]" : "h-[84px] w-[210px]"
                  }`}
                />
              </span>
            </Link>

            {/* DESKTOP SEARCH */}
            <NavbarSearch variant="desktop" className="ml-[50px]" />

            <div className="flex shrink-0 flex-row-reverse items-center gap-2">

              {/* CART */}
              <button
                type="button"
                onClick={handleOpenCart}
                className="flex shrink-0 flex-col items-center text-white transition hover:text-[#D6A419]"
              >
                <div className="relative">
                  <ShoppingCart size={22} />

                  {cartCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D6A419] px-1 text-[10px] font-bold text-[#12233F]">
                      {cartCount}
                    </span>
                  )}
                </div>

                <span className="mt-1 text-[11px] font-semibold">
                  {t("cart")}
                </span>
              </button>

              {/* ACCOUNT */}
              <div
                data-account-area
                className="relative shrink-0"
                onMouseEnter={() => setAccountOpen(true)}
                onMouseLeave={() => setAccountOpen(false)}
              >
                <button
                  type="button"
                  onClick={handleAccountToggle}
                  aria-expanded={accountOpen}
                  className="flex flex-col items-center text-white transition hover:text-[#D6A419]"
                >
                  <div className="relative">
                    <User size={22} />

                    {unreadCustomerCount > 0 && (
                      <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-xs animate-pulse">
                        {unreadCustomerCount > 9 ? "9+" : unreadCustomerCount}
                      </span>
                    )}
                  </div>

                  <span className="mt-1 text-[11px] font-semibold">
                    {t("account")}
                  </span>
                </button>

                {accountOpen && (
                  <div
                    data-account-dropdown
                    className="absolute right-0 top-full z-[100] w-[300px] pt-3"
                  >
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-white shadow-xl">
                      <AccountDropdown onClose={() => setAccountOpen(false)} />
                    </div>
                  </div>
                )}
              </div>

              {/* COMPARE */}
              <Link
                href="/compare"
                scroll={true}
                className="flex shrink-0 flex-col items-center text-white transition hover:text-[#D6A419]"
              >
                <div className="relative">
                  <ArrowLeftRight size={22} />

                  {visibleCompareCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D6A419] px-1 text-[10px] font-bold text-[#12233F]">
                      {visibleCompareCount}
                    </span>
                  )}
                </div>

                <span className="mt-1 text-[11px] font-semibold">
                  {t("compare")}
                </span>
              </Link>

              {/* LANGUAGE */}
              <div className="text-white">
                <LanguageDropdown />
              </div>
            </div>
          </div>
          </div>

          {/* SECTION 2: white All Categories/navigation strip. */}
          <div className="border-b border-white/10 bg-[#24476B] transition-colors duration-300">
            <nav
              className={`mx-auto flex items-center gap-5 px-2 text-xs font-semibold text-white sm:px-3 sm:text-sm lg:gap-8 transition-[height] duration-300 ease-in-out ${
                isNavbarCompact ? "h-[34px] sm:h-[36px]" : "h-[42px] sm:h-[46px]"
              }`}
            >

              {/* ALL CATEGORIES */}
              <div
                className="relative flex h-full shrink-0 items-center"
                data-category-area
                onMouseLeave={handleCategoryMouseLeave}
              >
                <button
                  type="button"
                  onClick={handleToggleCategories}
                  onMouseEnter={handleCategoryMouseEnter}
                  aria-expanded={categoryOpen}
                  className="flex h-full items-center gap-1.5 bg-transparent px-4 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm"
                >
                  <Tags size={15} />
                  {t("allCategories")}

                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${
                      categoryOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {categoryMenuMounted && (
                  <div
                    className={`absolute left-0 top-full z-[90] w-fit max-w-[90vw] transition-[opacity,transform] duration-150 ease-out ${
                      categoryOpen
                        ? "pointer-events-auto visible translate-y-0 opacity-100"
                        : "pointer-events-none invisible -translate-y-1 opacity-0"
                    }`}
                    onMouseEnter={() => {
                      if (categoryOpen) {
                        handleCategoryMouseEnter();
                      }
                    }}
                    onMouseLeave={handleCategoryMouseLeave}
                    onClick={() => {
                      lastCategoryInteraction.current = Date.now();
                    }}
                    aria-hidden={!categoryOpen}
                  >
                    <div className="overflow-hidden rounded-b-lg border border-slate-200 bg-white text-slate-800 shadow-xl">
                      <AllCategoriesMenu
                        onClose={() => setCategoryOpen(false)}
                        onInteract={() => {
                          lastCategoryInteraction.current = Date.now();
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* HOME */}
              <Link
                href="/"
                scroll={true}
                onClick={handleHomeClick}
                className="transition hover:text-[#D6A419]"
              >
                {t("home")}
              </Link>

              {/* PRODUCTS */}
              <Link
                href="/products"
                scroll={true}
                onClick={handleProductsClick}
                className="transition hover:text-[#D6A419]"
              >
                {t("products")}
              </Link>
            </nav>
          </div>
        </header>

        {/* =================================================
            MOBILE HEADER
        ================================================= */}

        <header className="border-b border-white/10 bg-[#24476B] py-3.5 text-white xl:hidden">
          <div className="mx-auto max-w-[1500px] px-2 sm:px-3">

            {/* MOBILE TOP ROW */}
            <div className="flex items-center justify-between gap-0">

              {/* CATEGORY BUTTON */}
              <button
                type="button"
                onClick={handleOpenMobileCategories}
                aria-label={t("openCategories")}
                aria-expanded={mobileCategoriesOpen}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-8 min-[360px]:w-8 min-[400px]:h-9 min-[400px]:w-9"
              >
                <Menu size={23} />
              </button>

              {/* LOGO */}
              <Link
                href="/"
                scroll={true}
                onClick={handleHomeClick}
                className="flex min-w-0 flex-1 items-center gap-1.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white min-[360px]:h-9 min-[360px]:w-9 min-[400px]:h-10 min-[400px]:w-10 min-[430px]:h-11 min-[430px]:w-11">
                  <img
                    src="/logo3.svg"
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </span>

                <span className="flex h-12 w-[100px] shrink-0 items-center justify-center overflow-hidden min-[360px]:w-[115px] min-[400px]:w-[135px] min-[430px]:w-[160px] min-[470px]:w-[200px]">
                  <img
                    src="/logoName.png"
                    alt="Aladdin Global B2B"
                    className="h-auto w-full max-w-none object-contain"
                  />
                </span>
              </Link>

              <div className="flex shrink-0 flex-row-reverse items-center gap-0">

                {/* CART */}
                <button
                  type="button"
                  onClick={handleOpenCart}
                  aria-label={t("openCart")}
                  className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
                >
                  <ShoppingCart size={21} />

                  {cartCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A419] px-1 text-[9px] font-bold text-[#12233F]">
                      {cartCount}
                    </span>
                  )}
                </button>

                {/* ACCOUNT */}
                <button
                  type="button"
                  data-account-area
                  onClick={handleAccountToggle}
                  aria-label={t("openAccount")}
                  aria-expanded={accountOpen}
                  className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
                >
                  <User size={21} />

                  {unreadCustomerCount > 0 && (
                    <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#0B1527] animate-pulse" />
                  )}
                </button>

                {/* COMPARE */}
                <Link
                  href="/compare"
                  scroll={true}
                  aria-label={t("compare")}
                  className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 min-[360px]:h-[34px] min-[360px]:w-[34px] min-[400px]:h-9 min-[400px]:w-9"
                >
                  <ArrowLeftRight size={20} />

                  {visibleCompareCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A419] px-1 text-[9px] font-bold text-[#12233F]">
                      {visibleCompareCount}
                    </span>
                  )}
                </Link>

                {/* LANGUAGE */}
                <div className="flex shrink-0 items-center text-white">
                  <LanguageDropdown />
                </div>
              </div>
            </div>

            {/* MOBILE SEARCH */}
            <NavbarSearch variant="mobile" className="mt-4" />

            {/* MOBILE NAVIGATION */}
            <nav className="mt-4 flex items-center justify-start gap-5 border-t border-white/10 px-2 pb-2 pt-4 text-xs font-semibold text-white sm:text-sm">

              {/* HOME */}
              <Link
                href="/"
                scroll={true}
                onClick={handleHomeClick}
                className="flex shrink-0 items-center gap-1.5 transition hover:text-[#D6A419]"
              >
                <Home size={15} />
                {t("home")}
              </Link>

              {/* PRODUCTS */}
              <Link
                href="/products"
                scroll={true}
                onClick={handleProductsClick}
                className="flex shrink-0 items-center gap-1.5 transition hover:text-[#D6A419]"
              >
                <Package size={15} />
                {t("products")}
              </Link>
            </nav>
          </div>
        </header>
      </div>

      {/* =================================================
          MOBILE CATEGORY DRAWER
      ================================================= */}

      {mobileCategoriesOpen && (
        <div className="fixed inset-0 z-[100] xl:hidden">

          <button
            type="button"
            aria-label={t("closeCategories")}
            onClick={() => setMobileCategoriesOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/50"
          />

          <aside
            className="absolute left-0 top-0 flex h-full w-screen max-w-sm flex-col bg-white text-slate-800 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={t("allCategories")}
          >
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/10 bg-[#193653] px-4">

              <div className="flex items-center gap-2">
                <Tags size={20} className="text-[#D6A419]" />

                <h2 className="text-base font-bold text-white">
                  {t("allCategories")}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setMobileCategoriesOpen(false)}
                aria-label={t("closeCategoriesSidebar")}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <AllCategoriesMenu
                mode="mobile"
                onClose={() => setMobileCategoriesOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}

      {/* =================================================
          MOBILE ACCOUNT DRAWER
      ================================================= */}

      {accountOpen && (
        <div className="fixed inset-0 z-[90] xl:hidden">

          <button
            type="button"
            aria-label="Close account"
            onClick={() => setAccountOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/50"
          />

          <aside
            data-account-dropdown
            className="absolute right-0 top-0 flex h-full w-screen max-w-sm flex-col bg-white text-slate-800 shadow-2xl"
          >
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/10 bg-[#193653] px-4">

              <div className="flex items-center gap-2">
                <User size={20} className="text-[#D6A419]" />

                <h2 className="text-base font-bold text-white">
                  {t("myAccount")}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                aria-label="Close account sidebar"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <AccountDropdown onClose={() => setAccountOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      {/* =================================================
          CART SIDEBAR
      ================================================= */}

      {cartOpen && (
        <CartSidebar
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          onCartChanged={handleCartChanged}
        />
      )}
    </>
  );
}
