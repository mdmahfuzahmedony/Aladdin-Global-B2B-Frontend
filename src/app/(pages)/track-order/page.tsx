
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Search,
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  CalendarDays,
  ShoppingBag,
  AlertCircle,
  Loader2,
  XCircle,
  ArrowRight,
  Clock3,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

import {
  formatDeliveryDate,
  getDeliverySlotLabel,
} from "@/lib/delivery-schedule";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001"
).replace(/\/+$/, "");

type Language = "en" | "bn";

type OrderItem = {
  id?: string;
  name?: string;
  productTitle?: string;
  productName?: string;
  quantity: number;
  price?: number;
  totalPrice?: number;
  image?: string | null;
};

type Order = {
  id: string;
  orderNumber?: string;
  status: string;
  createdAt?: string;
  estimatedDelivery?: string;
  deliveryDate?: string;
  deliveryTimeSlot?: string;
  totalAmount?: number;
  items?: OrderItem[];
  shippingAddress?: string;
  trackingNumber?: string;
};

const translations = {
  en: {
    orderTracking: "Order Tracking",
    trackOrder: "Track Your Order",
    description:
      "Enter your Order ID or Order Number below to check your order status and follow your delivery progress.",

    enterOrderId: "Enter Your Order ID / Order Number",
    orderIdPlaceholder: "Enter your Order ID",
    track: "Track Order",
    tracking: "Tracking...",

    orderNumber: "Order Number",
    orderDate: "Order Date",
    estimatedDelivery: "Estimated Delivery",
    totalAmount: "Total Amount",

    trackingProgress: "Order Tracking Progress",

    orderPlaced: "Order Placed",
    orderReceived: "Your order has been received.",

    orderConfirmed: "Order Confirmed",
    orderConfirmedDescription:
      "Your order has been confirmed.",

    processing: "Processing",
    processingDescription:
      "Your order is being prepared.",

    shipped: "Shipped",
    shippedDescription:
      "Your order is on its way.",

    outForDelivery: "Out for Delivery",
    outForDeliveryDescription:
      "Your order is out for delivery.",

    delivered: "Delivered",
    deliveredDescription:
      "Your order has been delivered.",

    currentStatus: "CURRENT STATUS",

    cancelled: "Order Cancelled",
    cancelledDescription:
      "This order has been cancelled.",

    rejected: "Order Rejected",

    deliveryInformation: "Delivery Information",
    shippingAddress: "Shipping Address",
    trackingNumber: "Tracking Number",

    orderedProducts: "Ordered Products",
    quantity: "Quantity",
    product: "Product",

    notAvailable: "Not available",
    notAssigned: "Not assigned yet",
    noProducts: "Product details are not available.",

    needHelp: "Need Help With Your Order?",
    supportDescription:
      "Contact our support team for assistance.",
    contactSupport: "Contact Support",

    invalidOrderId:
      "Please enter your Order ID or Order Number.",

    invalidResponse:
      "Invalid response from server. Please try again.",

    invalidOrder:
      "Invalid order information received from server.",

    orderNotFound:
      "Order not found. Please check your Order ID and try again.",

    unableToFind:
      "Unable to find your order. Please try again.",

    serverError:
      "Something went wrong. Please try again.",
  },

  bn: {
    orderTracking: "অর্ডার ট্র্যাকিং",
    trackOrder: "আপনার অর্ডার ট্র্যাক করুন",
    description:
      "আপনার অর্ডারের বর্তমান অবস্থা এবং ডেলিভারির অগ্রগতি জানতে নিচে অর্ডার আইডি অথবা অর্ডার নম্বর লিখুন।",

    enterOrderId: "আপনার অর্ডার আইডি / অর্ডার নম্বর লিখুন",
    orderIdPlaceholder: "আপনার অর্ডার আইডি লিখুন",
    track: "অর্ডার ট্র্যাক করুন",
    tracking: "ট্র্যাক করা হচ্ছে...",

    orderNumber: "অর্ডার নম্বর",
    orderDate: "অর্ডারের তারিখ",
    estimatedDelivery: "সম্ভাব্য ডেলিভারির তারিখ",
    totalAmount: "মোট মূল্য",

    trackingProgress: "অর্ডার ডেলিভারির অগ্রগতি",

    orderPlaced: "অর্ডার গ্রহণ করা হয়েছে",
    orderReceived: "আপনার অর্ডারটি গ্রহণ করা হয়েছে।",

    orderConfirmed: "অর্ডার নিশ্চিত হয়েছে",
    orderConfirmedDescription:
      "আপনার অর্ডারটি নিশ্চিত করা হয়েছে।",

    processing: "প্রস্তুত করা হচ্ছে",
    processingDescription:
      "আপনার অর্ডারটি প্রস্তুত করা হচ্ছে।",

    shipped: "পাঠানো হয়েছে",
    shippedDescription:
      "আপনার অর্ডারটি গন্তব্যের উদ্দেশ্যে পাঠানো হয়েছে।",

    outForDelivery: "ডেলিভারির জন্য বের হয়েছে",
    outForDeliveryDescription:
      "আপনার অর্ডারটি ডেলিভারির জন্য বের হয়েছে।",

    delivered: "ডেলিভারি সম্পন্ন",
    deliveredDescription:
      "আপনার অর্ডারটি সফলভাবে ডেলিভারি করা হয়েছে।",

    currentStatus: "বর্তমান অবস্থা",

    cancelled: "অর্ডার বাতিল হয়েছে",
    cancelledDescription:
      "আপনার অর্ডারটি বাতিল করা হয়েছে।",

    rejected: "অর্ডার প্রত্যাখ্যান করা হয়েছে",

    deliveryInformation: "ডেলিভারি সংক্রান্ত তথ্য",
    shippingAddress: "ডেলিভারির ঠিকানা",
    trackingNumber: "ট্র্যাকিং নম্বর",

    orderedProducts: "অর্ডারকৃত পণ্যসমূহ",
    quantity: "পরিমাণ",
    product: "পণ্য",

    notAvailable: "তথ্য পাওয়া যায়নি",
    notAssigned: "এখনো নির্ধারণ করা হয়নি",
    noProducts: "পণ্যের বিস্তারিত তথ্য পাওয়া যায়নি।",

    needHelp: "আপনার অর্ডার নিয়ে সাহায্য প্রয়োজন?",
    supportDescription:
      "সাহায্যের জন্য আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।",
    contactSupport: "সাপোর্টে যোগাযোগ করুন",

    invalidOrderId:
      "অনুগ্রহ করে আপনার অর্ডার আইডি অথবা অর্ডার নম্বর লিখুন।",

    invalidResponse:
      "সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি। আবার চেষ্টা করুন।",

    invalidOrder:
      "সার্ভার থেকে সঠিক অর্ডার তথ্য পাওয়া যায়নি।",

    orderNotFound:
      "অর্ডার খুঁজে পাওয়া যায়নি। আপনার অর্ডার আইডি যাচাই করে আবার চেষ্টা করুন।",

    unableToFind:
      "আপনার অর্ডার খুঁজে পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।",

    serverError:
      "কিছু সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
  },
};

function normalizeStatus(status?: string) {
  return (status || "PENDING")
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");
}

function getStatusLabel(
  status: string,
  t: (typeof translations)["en"]
) {
  const normalized = normalizeStatus(status);

  const labels: Record<string, keyof typeof translations.en> = {
    PENDING: "orderPlaced",
    CONFIRMED: "orderConfirmed",
    PROCESSING: "processing",
    SHIPPED: "shipped",
    OUT_FOR_DELIVERY: "outForDelivery",
    DELIVERED: "delivered",
    CANCELLED: "cancelled",
    REJECTED: "rejected",
  };

  const key = labels[normalized];

  return key ? t[key] : normalized.replaceAll("_", " ");
}

function formatDate(
  date: string | undefined,
  language: Language
) {
  if (!date) {
    return translations[language].notAvailable;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return translations[language].notAvailable;
  }

  return parsedDate.toLocaleDateString(
    language === "bn" ? "bn-BD" : "en-BD",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function formatPrice(
  amount: number | undefined,
  language: Language
) {
  if (amount === undefined || amount === null) {
    return "—";
  }

  return `৳${Number(amount).toLocaleString(
    language === "bn" ? "bn-BD" : "en-BD"
  )}`;
}

function getErrorMessage(
  data: any,
  language: Language
) {
  const t = translations[language];

  return data?.message || data?.error || t.orderNotFound;
}

export default function TrackOrderPage() {
  const { language } = useLanguage();

  const currentLanguage: Language =
    language === "bn" ? "bn" : "en";

  const t = translations[currentLanguage];

  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ORDER_STEPS = [
    {
      status: "PENDING",
      title: t.orderPlaced,
      description: t.orderReceived,
      icon: ShoppingBag,
    },
    {
      status: "CONFIRMED",
      title: t.orderConfirmed,
      description: t.orderConfirmedDescription,
      icon: CheckCircle2,
    },
    {
      status: "PROCESSING",
      title: t.processing,
      description: t.processingDescription,
      icon: Package,
    },
    {
      status: "SHIPPED",
      title: t.shipped,
      description: t.shippedDescription,
      icon: Truck,
    },
    {
      status: "OUT_FOR_DELIVERY",
      title: t.outForDelivery,
      description: t.outForDeliveryDescription,
      icon: MapPin,
    },
    {
      status: "DELIVERED",
      title: t.delivered,
      description: t.deliveredDescription,
      icon: CheckCircle2,
    },
  ];

  const handleTrackOrder = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const trackingCode = orderId
      .trim()
      .replace(/^#+/, "")
      .trim();

    if (!trackingCode) {
      setError(t.invalidOrderId);
      setOrder(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);

      const response = await fetch(
        `${API_BASE_URL}/api/customer/orders/track/${encodeURIComponent(
          trackingCode
        )}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      let data: any;

      try {
        data = await response.json();
      } catch {
        throw new Error(t.invalidResponse);
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, currentLanguage)
        );
      }

      const orderData = data?.order ?? data?.data ?? data;

      if (
        !orderData ||
        (!orderData.id && !orderData.orderNumber)
      ) {
        throw new Error(t.invalidOrder);
      }

      const normalizedOrder: Order = {
        ...orderData,
        id: orderData.id || orderData.orderNumber,
        status: normalizeStatus(orderData.status),

        estimatedDelivery:
          orderData.estimatedDelivery ||
          orderData.deliveryDate ||
          undefined,

        totalAmount: Number(orderData.totalAmount || 0),

        items: Array.isArray(orderData.items)
          ? orderData.items.map((item: any) => ({
              id: item.id,

              name:
                item.name ||
                item.productTitle ||
                item.productName ||
                "Product",

              quantity: Number(item.quantity || 0),

              price: Number(
                item.price ?? item.totalPrice ?? 0
              ),

              image:
                item.image ||
                item.product?.images?.[0] ||
                null,
            }))
          : [],
      };

      setOrder(normalizedOrder);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.unableToFind
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStatus = order
    ? normalizeStatus(order.status)
    : "";

  const isCancelled =
    currentStatus === "CANCELLED" ||
    currentStatus === "REJECTED";

  const currentStepIndex = ORDER_STEPS.findIndex(
    (step) => step.status === currentStatus
  );

  const getStepCompleted = (index: number) => {
    if (currentStatus === "DELIVERED") return true;

    if (currentStepIndex === -1) return false;

    return index <= currentStepIndex;
  };

  return (
    <main
      className={`min-h-screen bg-slate-50 ${
        currentLanguage === "bn" ? "font-bangla" : ""
      }`}
    >
      {/* Hero Section */}

      <section className="bg-[#12233F] px-4 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-4xl text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Truck size={32} className="text-[#D6A419]" />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#D6A419]">
            {t.orderTracking}
          </p>

          <h1 className="text-3xl font-bold sm:text-5xl">
            {t.trackOrder}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            {t.description}
          </p>

        </div>
      </section>

      {/* Search Section */}

      <section className="relative z-10 mx-auto -mt-8 max-w-3xl px-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xl sm:p-8">

          <form onSubmit={handleTrackOrder}>

            <label
              htmlFor="orderId"
              className="mb-3 block text-sm font-bold text-[#12233F]"
            >
              {t.enterOrderId}
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">

                <Package
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="orderId"
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder={t.orderIdPlaceholder}
                  autoComplete="off"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-[#12233F] outline-none transition focus:border-[#D6A419] focus:bg-white focus:ring-2 focus:ring-[#D6A419]/20"
                />

              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D6A419] px-7 text-sm font-bold text-[#12233F] transition hover:bg-[#c49712] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    {t.tracking}
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    {t.track}
                  </>
                )}

              </button>

            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">

                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                <span>{error}</span>

              </div>
            )}

          </form>

        </div>
      </section>

      {/* Order Details */}

      {order && (
        <section className="mx-auto max-w-5xl px-4 py-10">

          {/* Order Header */}

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>

              <p className="text-sm text-slate-500">
                {t.orderNumber}
              </p>

              <h2 className="mt-1 break-all text-xl font-bold text-[#12233F]">
                {order.orderNumber || order.id}
              </h2>

            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${
                isCancelled
                  ? "bg-red-100 text-red-700"
                  : currentStatus === "DELIVERED"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-800"
              }`}
            >
              {getStatusLabel(currentStatus, t)}
            </span>

          </div>

          {/* Summary Cards */}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <CalendarDays
                className="mb-3 text-[#D6A419]"
                size={23}
              />

              <p className="text-xs text-slate-500">
                {t.orderDate}
              </p>

              <p className="mt-1 font-bold text-[#12233F]">
                {formatDate(order.createdAt, currentLanguage)}
              </p>

            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <Truck
                className="mb-3 text-[#D6A419]"
                size={23}
              />

              <p className="text-xs text-slate-500">
                {t.estimatedDelivery}
              </p>

              <p className="mt-1 font-bold text-[#12233F]">

                {order.deliveryDate
                  ? formatDeliveryDate(order.deliveryDate)
                  : formatDate(
                      order.estimatedDelivery,
                      currentLanguage
                    )}

              </p>

              {order.deliveryTimeSlot && (
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">

                  <Clock3 size={13} />

                  {getDeliverySlotLabel(
                    order.deliveryTimeSlot
                  )}

                </p>
              )}

            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <ShoppingBag
                className="mb-3 text-[#D6A419]"
                size={23}
              />

              <p className="text-xs text-slate-500">
                {t.totalAmount}
              </p>

              <p className="mt-1 font-bold text-[#12233F]">
                {formatPrice(
                  order.totalAmount,
                  currentLanguage
                )}
              </p>

            </div>

          </div>

          {/* Tracking Timeline */}

          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">

            <h3 className="mb-7 text-lg font-bold text-[#12233F]">
              {t.trackingProgress}
            </h3>

            {isCancelled ? (

              <div className="flex items-center gap-4 rounded-xl bg-red-50 p-5 text-red-700">

                <XCircle size={30} />

                <div>

                  <p className="font-bold">
                    {t.cancelled}
                  </p>

                  <p className="mt-1 text-sm">
                    {t.cancelledDescription}
                  </p>

                </div>

              </div>

            ) : (

              <div className="space-y-0">

                {ORDER_STEPS.map((step, index) => {

                  const completed =
                    getStepCompleted(index);

                  const active =
                    index === currentStepIndex;

                  const Icon = step.icon;

                  return (
                    <div
                      key={step.status}
                      className="relative flex gap-4 pb-8 last:pb-0"
                    >

                      {index !== ORDER_STEPS.length - 1 && (
                        <div
                          className={`absolute left-[17px] top-9 h-full w-0.5 ${
                            completed
                              ? "bg-[#D6A419]"
                              : "bg-slate-200"
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? "bg-[#D6A419] text-[#12233F]"
                            : "border-2 border-slate-200 bg-white text-slate-400"
                        }`}
                      >

                        {completed ? (
                          <CheckCircle2 size={19} />
                        ) : (
                          <Icon size={18} />
                        )}

                      </div>

                      <div className="min-w-0 pt-1">

                        <div className="flex flex-wrap items-center gap-2">

                          <h4
                            className={`text-sm font-bold ${
                              completed
                                ? "text-[#12233F]"
                                : "text-slate-400"
                            }`}
                          >
                            {step.title}
                          </h4>

                          {active && (
                            <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">
                              {t.currentStatus}
                            </span>
                          )}

                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          {step.description}
                        </p>

                      </div>

                    </div>
                  );

                })}

              </div>

            )}

          </div>

          {/* Delivery Information */}

          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

            <h3 className="mb-4 text-lg font-bold text-[#12233F]">
              {t.deliveryInformation}
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <div>

                <p className="text-xs text-slate-500">
                  {t.shippingAddress}
                </p>

                <p className="mt-1 text-sm font-medium text-[#12233F]">
                  {order.shippingAddress || t.notAvailable}
                </p>

              </div>

              <div>

                <p className="text-xs text-slate-500">
                  {t.trackingNumber}
                </p>

                <p className="mt-1 break-all text-sm font-medium text-[#12233F]">
                  {order.trackingNumber || t.notAssigned}
                </p>

              </div>

            </div>

          </div>

          {/* Ordered Products */}

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

            <h3 className="mb-5 text-lg font-bold text-[#12233F]">
              {t.orderedProducts}
            </h3>

            <div className="space-y-4">

              {order.items?.length ? (

                order.items.map((item, index) => (

                  <div
                    key={item.id || index}
                    className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      {item.image ? (

                        <img
                          src={item.image}
                          alt={item.name || t.product}
                          className="h-14 w-14 rounded-xl border border-slate-100 object-cover"
                        />

                      ) : (

                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                          <Package size={23} />
                        </div>

                      )}

                      <div className="min-w-0">

                        <p className="truncate text-sm font-bold text-[#12233F]">
                          {item.name || t.product}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {t.quantity}: {Number(item.quantity).toLocaleString(
                            currentLanguage === "bn"
                              ? "bn-BD"
                              : "en-BD"
                          )}
                        </p>

                      </div>

                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#12233F]">
                      {formatPrice(
                        item.price,
                        currentLanguage
                      )}
                    </p>

                  </div>

                ))

              ) : (

                <p className="text-sm text-slate-500">
                  {t.noProducts}
                </p>

              )}

            </div>

          </div>

        </section>
      )}

      {/* Help Section */}

      <section className="px-4 pb-16 pt-8">

        <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 rounded-2xl bg-[#12233F] p-6 text-center text-white sm:flex-row sm:text-left">

          <div>

            <h3 className="text-lg font-bold">
              {t.needHelp}
            </h3>

            <p className="mt-1 text-sm text-slate-300">
              {t.supportDescription}
            </p>

          </div>

          <a
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#D6A419] px-5 py-3 text-sm font-bold text-[#12233F] transition hover:bg-[#c49712]"
          >
            {t.contactSupport}
            <ArrowRight size={17} />
          </a>

        </div>

      </section>

    </main>
  );
}
