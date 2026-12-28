
"use client";

import * as appAuth from "@/lib/auth-session";
import React, { useCallback, useEffect, useState } from "react";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  ChevronRight,
  X,
  RefreshCw,
} from "lucide-react";

import { getValidImageUrl } from "../../../../lib/image-util";
import { useLanguage } from "@/context/LanguageContext";

import {
  formatDeliveryDate,
  getDeliverySlotLabel,
} from "@/lib/delivery-schedule";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001"
).replace(/\/+$/, "");

type Language = "en" | "bn";

type OrderStatus = "Pending" | "Processing" | "Delivered" | "Cancelled";

interface OrderItem {
  id: string;
  productId?: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: OrderStatus;
  totalAmount: number;
  subtotal?: number;
  deliveryCharge?: number;
  paymentStatus?: string;
  deliveryPaymentStatus?: string;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  deliveryDate?: string;
  deliveryTimeSlot?: string;
  itemsCount: number;
  items: OrderItem[];
}

const translations = {
  en: {
    myOrders: "My Orders",
    subtitle:
      "Track and manage your B2B wholesale orders seamlessly.",
    refresh: "Refresh",
    searchPlaceholder: "Search by Order ID or product...",

    all: "All",
    pending: "Pending",
    processing: "Processing",
    delivered: "Delivered",
    cancelled: "Cancelled",

    orderId: "Order ID",
    placedOn: "Placed on:",
    items: "Items",
    noItemDetails: "No item details",
    totalQuantity: "Total quantity",
    total: "Total:",
    viewDetails: "View Details",

    loading: "Loading orders...",
    noOrders: "No orders found yet.",
    noMatchingOrders: "No orders match your search.",

    tryAgain: "Try again",
    sessionError: "Unable to verify login session.",
    loginRequired: "Please log in to view your orders.",
    loadError: "Unable to load orders. Please try again.",
    generalError: "Something went wrong while loading orders.",

    orderDetails: "Order Details",
    closeDetails: "Close order details",

    shippingAddress: "Shipping Address",
    delivery: "Delivery",
    quantity: "Quantity",

    subtotal: "Subtotal",
    deliveryCharge: "Delivery Charge",
    orderTotal: "Order Total",

    product: "Product",
  },

  bn: {
    myOrders: "আমার অর্ডারসমূহ",
    subtitle:
      "আপনার B2B পাইকারি অর্ডারগুলো সহজেই ট্র্যাক ও পরিচালনা করুন।",
    refresh: "রিফ্রেশ",
    searchPlaceholder: "অর্ডার আইডি অথবা পণ্যের নাম দিয়ে খুঁজুন...",

    all: "সকল",
    pending: "অপেক্ষমাণ",
    processing: "প্রক্রিয়াধীন",
    delivered: "ডেলিভারি সম্পন্ন",
    cancelled: "বাতিল",

    orderId: "অর্ডার আইডি",
    placedOn: "অর্ডারের তারিখ:",
    items: "পণ্যসমূহ",
    noItemDetails: "পণ্যের তথ্য পাওয়া যায়নি",
    totalQuantity: "মোট পণ্যের পরিমাণ",
    total: "সর্বমোট:",
    viewDetails: "বিস্তারিত দেখুন",

    loading: "অর্ডার লোড হচ্ছে...",
    noOrders: "এখনো কোনো অর্ডার পাওয়া যায়নি।",
    noMatchingOrders: "আপনার অনুসন্ধানের সঙ্গে কোনো অর্ডার মেলেনি।",

    tryAgain: "আবার চেষ্টা করুন",
    sessionError: "লগইন সেশন যাচাই করা যায়নি।",
    loginRequired: "অর্ডার দেখতে প্রথমে লগইন করুন।",
    loadError: "অর্ডার লোড করা যায়নি। আবার চেষ্টা করুন।",
    generalError: "অর্ডার লোড করতে সমস্যা হয়েছে।",

    orderDetails: "অর্ডারের বিস্তারিত",
    closeDetails: "অর্ডারের বিস্তারিত বন্ধ করুন",

    shippingAddress: "ডেলিভারির ঠিকানা",
    delivery: "ডেলিভারি",
    quantity: "পরিমাণ",

    subtotal: "পণ্যের মোট মূল্য",
    deliveryCharge: "ডেলিভারি চার্জ",
    orderTotal: "সর্বমোট অর্ডার মূল্য",

    product: "পণ্য",
  },
};

const formatDate = (
  date: unknown,
  language: Language
) => {
  if (!date) return "—";

  const parsedDate = new Date(String(date));

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString(
    language === "bn" ? "bn-BD" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const formatNumber = (
  value: number,
  language: Language,
  decimals = 0
) => {
  return Number(value || 0).toLocaleString(
    language === "bn" ? "bn-BD" : "en-BD",
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }
  );
};

const formatPrice = (
  value: number,
  language: Language
) => {
  return `৳${formatNumber(value, language, 2)}`;
};

const normalizeStatus = (
  status: unknown
): OrderStatus => {
  const value = String(status ?? "").toUpperCase();

  if (value === "DELIVERED") return "Delivered";

  if (value === "CANCELLED" || value === "CANCELED") {
    return "Cancelled";
  }

  if (
    value === "PROCESSING" ||
    value === "CONFIRMED" ||
    value === "PACKED" ||
    value === "SHIPPED" ||
    value === "OUT_FOR_DELIVERY"
  ) {
    return "Processing";
  }

  return "Pending";
};

const normalizeOrder = (
  raw: any,
  language: Language
): Order => {
  const rawItems = Array.isArray(raw?.items)
    ? raw.items
    : [];

  const items: OrderItem[] = rawItems.map((item: any) => {
    const rawImage =
      item.productImage ||
      item.image ||
      item.product?.images?.[0] ||
      item.product?.image ||
      "";

    const image = getValidImageUrl(rawImage);

    return {
      id: String(item.id ?? ""),
      productId: item.productId,

      name: String(
        item.productTitle ??
          item.productName ??
          item.product?.name ??
          item.product?.title ??
          "Product"
      ),

      quantity: Number(item.quantity ?? 0),

      price: Number(
        item.unitPrice ?? item.price ?? 0
      ),

      image,
    };
  });

  return {
    id: String(raw.id),

    orderNumber: String(
      raw.orderNumber ?? raw.id
    ),

    date: formatDate(raw.createdAt, language),

    status: normalizeStatus(raw.status),

    totalAmount: Number(raw.totalAmount ?? 0),

    subtotal: Number(raw.subtotal ?? 0),

    deliveryCharge: Number(
      raw.deliveryCharge ?? 0
    ),

    paymentStatus: String(
      raw.paymentStatus ?? "PENDING"
    ),

    deliveryPaymentStatus: String(
      raw.deliveryPaymentStatus ?? "PENDING"
    ),

    shippingName: raw.shippingName
      ? String(raw.shippingName)
      : undefined,

    shippingPhone: raw.shippingPhone
      ? String(raw.shippingPhone)
      : undefined,

    shippingAddress: [
      raw.shippingAddress,
      raw.shippingUpazila,
      raw.shippingDistrict,
      raw.shippingDivision,
    ]
      .filter(Boolean)
      .join(", "),

    deliveryDate: raw.deliveryDate
      ? String(raw.deliveryDate)
      : undefined,

    deliveryTimeSlot: raw.deliveryTimeSlot
      ? String(raw.deliveryTimeSlot)
      : undefined,

    itemsCount: items.reduce(
      (total, item) => total + item.quantity,
      0
    ),

    items,
  };
};

export default function OrdersPage() {
  const { language } = useLanguage();

  const currentLanguage: Language =
    language === "bn" ? "bn" : "en";

  const t = translations[currentLanguage];

  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await appAuth.getAuthSession();

      if (sessionError) {
        throw new Error(t.sessionError);
      }

      if (!session?.access_token) {
        throw new Error(t.loginRequired);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/customer/orders`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },

          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || t.loadError
        );
      }

      const rows = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.orders)
          ? result.data.orders
          : Array.isArray(result.orders)
            ? result.orders
            : [];

      setOrders(
        rows.map((row: any) =>
          normalizeOrder(row, currentLanguage)
        )
      );

    } catch (err) {
      setOrders([]);

      setError(
        err instanceof Error
          ? err.message
          : t.generalError
      );

    } finally {
      setLoading(false);
    }
  }, [currentLanguage, t]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      order.orderNumber.toLowerCase().includes(search) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search)
      );

    const matchesStatus =
      filterStatus === "All" ||
      order.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const statusFilters = [
    { value: "All", label: t.all },
    { value: "Pending", label: t.pending },
    { value: "Processing", label: t.processing },
    { value: "Delivered", label: t.delivered },
    { value: "Cancelled", label: t.cancelled },
  ];

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "Delivered":
        return (
          <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
            <CheckCircle size={14} />
            {t.delivered}
          </span>
        );

      case "Processing":
        return (
          <span className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
            <Clock size={14} />
            {t.processing}
          </span>
        );

      case "Cancelled":
        return (
          <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
            <XCircle size={14} />
            {t.cancelled}
          </span>
        );

      default:
        return (
          <span className="flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
            <Package size={14} />
            {t.pending}
          </span>
        );
    }
  };

  return (
    <div
      className={`min-h-screen bg-[#F8F9FA] px-4 py-10 sm:px-6 lg:px-8 ${
        currentLanguage === "bn" ? "font-bangla" : ""
      }`}
    >
      <div className="mx-auto max-w-6xl">

        {/* Header */}

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-3xl font-bold text-[#0F172A]">
              {t.myOrders}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchOrders()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            {t.refresh}
          </button>

        </div>

        {/* Search and Filter */}

        <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">

          <div className="relative w-full sm:w-80">

            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />

          </div>

          <div className="flex w-full gap-2 overflow-x-auto pb-2 sm:w-auto sm:pb-0">

            {statusFilters.map((status) => (
              <button
                key={status.value}
                type="button"
                onClick={() =>
                  setFilterStatus(status.value)
                }
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-medium transition-all ${
                  filterStatus === status.value
                    ? "bg-[#0F172A] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {status.label}
              </button>
            ))}

          </div>

        </div>

        {/* Error */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            <p>{error}</p>

            <button
              type="button"
              onClick={() => void fetchOrders()}
              className="mt-2 font-semibold underline"
            >
              {t.tryAgain}
            </button>

          </div>
        )}

        {/* Orders List */}

        <div className="space-y-4">

          {loading ? (

            <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">

              <RefreshCw
                className="mx-auto mb-3 animate-spin text-gray-400"
                size={32}
              />

              <p className="font-medium text-gray-500">
                {t.loading}
              </p>

            </div>

          ) : filteredOrders.length > 0 ? (

            filteredOrders.map((order) => (

              <div
                key={order.id}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >

                {/* Order Header */}

                <div className="mb-4 flex flex-col items-start justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">

                  <div>

                    <span className="text-xs text-gray-400">
                      {t.orderId}
                    </span>

                    <h3 className="text-base font-bold text-[#0F172A]">
                      {order.orderNumber}
                    </h3>

                    <span className="text-xs text-gray-500">
                      {t.placedOn} {order.date}
                    </span>

                  </div>

                  <div>
                    {getStatusBadge(order.status)}
                  </div>

                </div>

                {/* Order Body */}

                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">

                  <div className="flex items-center gap-3">

                    {/* Product Images */}

                    {order.items.length > 0 && (
                      <div className="flex shrink-0 -space-x-2 overflow-hidden">

                        {order.items.slice(0, 3).map((item, idx) => (

                          <div
                            key={item.id || idx}
                            className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg border-2 border-white bg-gray-50 shadow-sm"
                          >

                            {item.image ? (

                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    "none";
                                }}
                              />

                            ) : (

                              <Package
                                size={18}
                                className="text-gray-300"
                              />

                            )}

                          </div>

                        ))}

                      </div>
                    )}

                    <div>

                      <p className="text-sm font-medium text-gray-700">
                        {t.items}:{" "}

                        <span className="text-gray-500">
                          {order.items.length > 0
                            ? order.items
                                .map(
                                  (item) =>
                                    `${formatNumber(
                                      item.quantity,
                                      currentLanguage
                                    )}x ${item.name}`
                                )
                                .join(", ")
                            : t.noItemDetails}
                        </span>
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {t.totalQuantity}:{" "}
                        {formatNumber(
                          order.itemsCount,
                          currentLanguage
                        )}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                        {t.total}{" "}
                        {formatPrice(
                          order.totalAmount,
                          currentLanguage
                        )}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-1 text-sm font-semibold text-[#F59E0B] transition-colors hover:text-[#d97706]"
                  >
                    {t.viewDetails}
                    <ChevronRight size={16} />
                  </button>

                </div>

              </div>

            ))

          ) : (

            <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">

              <Package
                className="mx-auto mb-2 text-gray-300"
                size={48}
              />

              <p className="font-medium text-gray-500">
                {orders.length === 0
                  ? t.noOrders
                  : t.noMatchingOrders}
              </p>

            </div>

          )}

        </div>

      </div>

      {/* Order Details Modal */}

      {selectedOrder && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >

            {/* Modal Header */}

            <div className="mb-5 flex items-start justify-between gap-4">

              <div>

                <h2
                  id="order-details-title"
                  className="text-xl font-bold text-[#0F172A]"
                >
                  {t.orderDetails}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedOrder.orderNumber}
                </p>

              </div>

              <button
                type="button"
                aria-label={t.closeDetails}
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

            </div>

            {/* Status */}

            <div className="mb-4 flex items-center justify-between gap-3">

              <span className="text-sm text-gray-500">
                {selectedOrder.date}
              </span>

              {getStatusBadge(selectedOrder.status)}

            </div>

            {/* Shipping Information */}

            {selectedOrder.shippingAddress && (

              <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50/70 p-3 text-xs">

                <p className="font-semibold text-gray-700">
                  {t.shippingAddress}
                </p>

                <p className="mt-1 font-medium text-gray-600">

                  {selectedOrder.shippingName}{" "}

                  {selectedOrder.shippingPhone
                    ? `(${selectedOrder.shippingPhone})`
                    : ""}

                </p>

                <p className="mt-0.5 text-gray-500">
                  {selectedOrder.shippingAddress}
                </p>

                {selectedOrder.deliveryDate &&
                  selectedOrder.deliveryTimeSlot && (

                    <p className="mt-2 font-semibold text-[#12233F]">

                      {t.delivery}:{" "}

                      {formatDeliveryDate(
                        selectedOrder.deliveryDate
                      )}

                      {" · "}

                      {getDeliverySlotLabel(
                        selectedOrder.deliveryTimeSlot
                      )}

                    </p>

                  )}

              </div>

            )}

            {/* Product List */}

            <div className="divide-y divide-gray-100 border-y border-gray-100">

              {selectedOrder.items.map((item, index) => (

                <div
                  key={item.id || index}
                  className="flex items-center justify-between gap-4 py-4"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">

                      {item.image ? (

                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display =
                              "none";

                            const fallback =
                              event.currentTarget
                                .nextElementSibling as HTMLElement;

                            if (fallback) {
                              fallback.style.display = "flex";
                            }
                          }}
                        />

                      ) : null}

                      <div
                        className="items-center justify-center text-gray-300"
                        style={{
                          display: item.image ? "none" : "flex",
                        }}
                      >
                        <Package size={20} />
                      </div>

                    </div>

                    <div className="min-w-0">

                      <p className="line-clamp-1 text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">

                        {t.quantity}:{" "}

                        {formatNumber(
                          item.quantity,
                          currentLanguage
                        )}

                        {" × "}

                        {formatPrice(
                          item.price,
                          currentLanguage
                        )}

                      </p>

                    </div>

                  </div>

                  <p className="whitespace-nowrap text-sm font-semibold text-gray-800">

                    {formatPrice(
                      item.price * item.quantity,
                      currentLanguage
                    )}

                  </p>

                </div>

              ))}

            </div>

            {/* Price Summary */}

            <div className="space-y-1.5 pt-4 text-xs">

              {Boolean(selectedOrder.subtotal) && (

                <div className="flex justify-between text-gray-500">

                  <span>{t.subtotal}</span>

                  <span>
                    {formatPrice(
                      selectedOrder.subtotal!,
                      currentLanguage
                    )}
                  </span>

                </div>

              )}

              {Boolean(selectedOrder.deliveryCharge) && (

                <div className="flex justify-between text-gray-500">

                  <span>{t.deliveryCharge}</span>

                  <span>
                    {formatPrice(
                      selectedOrder.deliveryCharge!,
                      currentLanguage
                    )}
                  </span>

                </div>

              )}

              <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-sm font-bold text-[#0F172A]">

                <span>{t.orderTotal}</span>

                <span className="text-base text-emerald-700">

                  {formatPrice(
                    selectedOrder.totalAmount,
                    currentLanguage
                  )}

                </span>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
