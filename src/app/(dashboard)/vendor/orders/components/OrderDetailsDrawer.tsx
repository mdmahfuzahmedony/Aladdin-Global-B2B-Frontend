"use client";


import * as appAuth from "@/lib/auth-session";
import { useEffect, useState } from "react";
import {
  X,
  Package,
  UserRound,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  CalendarDays,
  Hash,
  Truck,
  LoaderCircle,
  AlertCircle,
  ShoppingBag,
  Send,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { getValidImageUrl } from "../../../../../../lib/image-util";
import {
  formatDeliveryDate,
  getDeliverySlotLabel,
} from "@/lib/delivery-schedule";
import InvoiceDownloadButton from "@/components/common/InvoiceDownloadButton";


/* -------------------------------------------------------------------------- */
/*                                    TYPES                                   */
/* -------------------------------------------------------------------------- */

export type VendorOrderDetails = {
  id: string;
  orderNumber?: string | null;
  status?: string | null;
  paymentStatus?: string | null;
  totalAmount?: number | string | null;
  subtotal?: number | string | null;
  deliveryCharge?: number | string | null;
  deliveryFee?: number | string | null;
  discount?: number | string | null;
  note?: string | null;
  createdAt?: string | null;

  customer?: {
    fullName?: string | null;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;

  customerName?: string | null;
  customerEmail?: string | null;

  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingDivision?: string | null;
  shippingDistrict?: string | null;
  shippingUpazila?: string | null;
  shippingArea?: string | null;
  shippingAddress?: string | null;
  deliveryDate?: string | null;
  deliveryTimeSlot?: string | null;

  courierShipment?: {
    id?: string;
    consignmentId?: string | null;
    trackingCode?: string | null;
    deliveryStatus?: string;
    bookingStatus?: string;
    codAmount?: number | string | null;
    deliveryCharge?: number | string | null;
    bookedAt?: string | null;
  } | null;

  items?: {
    id?: string;
    productName?: string | null;
    productTitle?: string | null;
    quantity?: number | null;
    unitPrice?: number | string | null;
    totalPrice?: number | string | null;
    productImage?: string | null;
    product?: {
      images?: string[];
      image?: string | null;
      name?: string | null;
      title?: string | null;
      price?: number | string | null;
      deliverySettings?: {
        scope?: string | null;
      } | null;
    } | null;
  }[] | null;
};

type VendorOrderItem = NonNullable<VendorOrderDetails["items"]>[number];

type OrderDetailsDrawerProps = {
  order: VendorOrderDetails | null;
  loading: boolean;
  error: string;
  open: boolean;
  onClose: () => void;
  onCourierBooked?: (orderId: string) => void;
  onStatusUpdated: (
    orderId: string,
    status: string,
    paymentStatus?: string | null,
  ) => void;
};

/* -------------------------------------------------------------------------- */
/*                              HELPER FUNCTIONS                              */
/* -------------------------------------------------------------------------- */

function formatCurrency(amount?: number | string | null): string {
  return `৳${Number(amount || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date?: string | null): string {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function getStatusStyle(status: string): string {
  const value = status.toUpperCase();

  if (["DELIVERED", "COMPLETED"].includes(value)) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (["PROCESSING", "CONFIRMED", "PACKED", "SHIPPED"].includes(value)) {
    return "bg-blue-50 text-blue-700 ring-blue-200";
  }

  if (["CANCELLED", "CANCELED", "RETURNED", "REFUNDED"].includes(value)) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  return "bg-amber-50 text-amber-700 ring-amber-200";
}

function getPaymentStyle(status: string): string {
  const value = status.toUpperCase();

  if (value === "PAID") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (["FAILED", "REFUNDED"].includes(value)) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  return "bg-amber-50 text-amber-700 ring-amber-200";
}

function getCustomerName(order: VendorOrderDetails): string {
  return (
    order.customer?.fullName ||
    order.customer?.name ||
    order.shippingName ||
    order.customerName ||
    "Unknown Customer"
  );
}

function getCustomerEmail(order: VendorOrderDetails): string {
  return order.customer?.email || order.customerEmail || "";
}

function getCustomerPhone(order: VendorOrderDetails): string {
  return order.customer?.phone || order.shippingPhone || "";
}

function getItemName(item: VendorOrderItem): string {
  return (
    item.productName ||
    item.productTitle ||
    item.product?.name ||
    item.product?.title ||
    "Product"
  );
}

function isUpazilaBasedOrder(order: VendorOrderDetails | null | undefined) {
  return (
    order?.items?.some(
      (item) =>
        item.product?.deliverySettings?.scope === "UPAZILA_BASED",
    ) ?? false
  );
}

/* -------------------------------------------------------------------------- */
/*                              REUSABLE COMPONENTS                           */
/* -------------------------------------------------------------------------- */

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-slate-400">{icon}</div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{label}</p>

        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="text-[#D6A419]">{icon}</span>

      <h3 className="text-sm font-bold text-[#12233F]">{title}</h3>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             DRAWER COMPONENT                               */
/* -------------------------------------------------------------------------- */

export default function OrderDetailsDrawer({
  order,
  loading,
  error,
  open,
  onClose,
  onCourierBooked,
  onStatusUpdated,
}: OrderDetailsDrawerProps) {
  const hasCourierBooking =
    order?.courierShipment?.bookingStatus === "SUCCESS";
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState(
    hasCourierBooking ? "অর্ডারটি ইতিমধ্যে Steadfast কুরিয়ারে বুক করা হয়েছে।" : "",
  );
  const [bookingError, setBookingError] = useState("");
  const [courierBooked, setCourierBooked] = useState(hasCourierBooking);
  const [trackingCode, setTrackingCode] = useState(
    order?.courierShipment?.trackingCode || "",
  );
  const [consignmentId, setConsignmentId] = useState(
    order?.courierShipment?.consignmentId || "",
  );
  const [deliveryStatus, setDeliveryStatus] = useState(
    hasCourierBooking ? order?.courierShipment?.deliveryStatus || "PENDING" : "",
  );
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState("");
  const [statusUpdateMessage, setStatusUpdateMessage] = useState("");

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const handleMarkDelivered = async () => {
    if (
      !order?.id ||
      order.status?.toUpperCase() !== "PENDING" ||
      statusUpdating
    ) {
      return;
    }

    setStatusUpdating(true);
    setStatusUpdateError("");
    setStatusUpdateMessage("");

    try {
      const { data: sessionData, error: sessionError } =
        await appAuth.getAuthSession();

      if (sessionError) throw sessionError;

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("লগইন সেশন পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লগইন করুন।");
      }

      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiBaseUrl) {
        throw new Error("API URL কনফিগার করা নেই।");
      }

      const response = await fetch(
        `${apiBaseUrl}/api/vendor/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "DELIVERED" }),
        },
      );

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: {
          status?: string;
          paymentStatus?: string | null;
        };
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Order status update failed (${response.status})`,
        );
      }

      if (data.data?.status !== "DELIVERED") {
        throw new Error("সার্ভার থেকে আপডেট করা order status পাওয়া যায়নি।");
      }

      onStatusUpdated(order.id, data.data.status, data.data.paymentStatus);
      setStatusUpdateMessage("Order marked as delivered. This change is saved.");
    } catch (err) {
      setStatusUpdateError(
        err instanceof Error
          ? err.message
          : "অর্ডারের স্ট্যাটাস আপডেট করা যায়নি।",
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleSendToCourier = async () => {
    if (!order?.id || isUpazilaBasedOrder(order) || bookingLoading) return;

    setBookingLoading(true);
    setBookingMessage("");
    setBookingError("");

    try {
      const { data: sessionData, error: sessionError } =
        await appAuth.getAuthSession();

      if (sessionError) throw sessionError;

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error(
          "লগইন সেশন পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লগইন করুন।",
        );
      }

      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${apiBaseUrl}/api/courier/vendor-orders/${encodeURIComponent(
          order.id,
        )}/book`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Courier booking failed (${response.status})`,
        );
      }

      setCourierBooked(true);
      setBookingMessage(
        data.message || "Steadfast courier-এ সফলভাবে অর্ডার বুক করা হয়েছে!",
      );

      const shipment = data.shipment;
      setTrackingCode(shipment?.trackingCode || "");
      setConsignmentId(shipment?.consignmentId || "");
      setDeliveryStatus(shipment?.deliveryStatus || "PENDING");

      onCourierBooked?.(order.id);
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : "কুরিয়ার বুকিং করতে সমস্যা হয়েছে।",
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleRefreshTracking = async () => {
    if (!order?.id || isUpazilaBasedOrder(order) || trackingLoading) return;

    setTrackingLoading(true);
    setBookingError("");

    try {
      const { data: sessionData } = await appAuth.getAuthSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("লগইন সেশন পাওয়া যায়নি।");
      }

      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${apiBaseUrl}/api/courier/vendor-orders/${encodeURIComponent(
          order.id,
        )}/tracking`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || "ট্র্যাকিং স্ট্যাটাস রিফ্রেশ করা যায়নি।",
        );
      }

      if (data?.shipment?.deliveryStatus) {
        setDeliveryStatus(data.shipment.deliveryStatus);
        setBookingMessage(
          `সর্বশেষ কুরিয়ার স্ট্যাটাস: ${data.shipment.deliveryStatus}`,
        );
      }
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : "ট্র্যাকিং স্ট্যাটাস পেতে সমস্যা হয়েছে।",
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  if (!open) return null;

  const items = order?.items || [];

  const calculatedSubtotal = items.reduce((sum, item) => {
    if (item.totalPrice !== undefined) {
      return sum + Number(item.totalPrice || 0);
    }

    return sum + Number(item.unitPrice || 0) * Number(item.quantity || 1);
  }, 0);

  const subtotal =
    order?.subtotal !== undefined && order.subtotal !== null
      ? Number(order.subtotal)
      : calculatedSubtotal;

  const customerName = order ? getCustomerName(order) : "";
  const customerEmail = order ? getCustomerEmail(order) : "";
  const customerPhone = order ? getCustomerPhone(order) : "";
  const currentStatus = order?.status?.toUpperCase() ?? "";
  const canUpdateDeliveryStatus =
    currentStatus === "PENDING" || currentStatus === "DELIVERED";

  const addressParts = order
    ? [
        order.shippingAddress,
        order.shippingArea,
        order.shippingUpazila,
        order.shippingDistrict,
        order.shippingDivision,
      ].filter(Boolean)
    : [];

  const fullAddress = addressParts.length
    ? addressParts.join(", ")
    : "Shipping address not provided";

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      aria-label="Order details"
    >
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close order details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-950/40 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
        className="relative z-10 flex h-full w-full max-w-[620px] flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#12233F] text-white">
              <ShoppingBag size={21} />
            </div>

            <div className="min-w-0">
              <h2
                id="order-drawer-title"
                className="text-lg font-bold text-[#12233F]"
              >
                Order Details
              </h2>

              <p className="mt-0.5 truncate text-xs text-slate-500">
                {order
                  ? `Order #${order.orderNumber || order.id}`
                  : "Order information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6">
          {/* Loading */}
          {loading && (
            <div className="flex min-h-[350px] flex-col items-center justify-center gap-4">
              <LoaderCircle size={38} className="animate-spin text-[#D6A419]" />

              <div className="text-center">
                <p className="font-semibold text-[#12233F]">
                  Loading order details
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Please wait a moment...
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <AlertCircle size={28} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Unable to load order
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-[#12233F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b355c]"
              >
                Close
              </button>
            </div>
          )}

          {/* Order content */}
          {!loading && !error && order && (
            <div className="space-y-5">
              {/* Order summary */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Order number
                    </p>

                    <h3 className="mt-1 break-all text-xl font-bold text-[#12233F]">
                      #{order.orderNumber || order.id}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">
                    {canUpdateDeliveryStatus ? (
                      <div
                        role="group"
                        aria-label="Order status"
                        className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
                      >
                        <button
                          type="button"
                          aria-pressed={currentStatus === "PENDING"}
                          disabled
                          className={`inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            currentStatus === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "text-slate-400"
                          }`}
                        >
                          Pending
                        </button>
                        <button
                          type="button"
                          aria-pressed={currentStatus === "DELIVERED"}
                          onClick={handleMarkDelivered}
                          disabled={
                            currentStatus !== "PENDING" || statusUpdating
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed ${
                            currentStatus === "DELIVERED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-white text-emerald-700 shadow-sm hover:bg-emerald-50 disabled:opacity-60"
                          }`}
                        >
                          {statusUpdating ? (
                            <LoaderCircle size={13} className="animate-spin" />
                          ) : currentStatus === "DELIVERED" ? (
                            <CheckCircle2 size={13} />
                          ) : null}
                          Delivery
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                          order.status || "PENDING",
                        )}`}
                      >
                        {(order.status || "PENDING").replaceAll("_", " ")}
                      </span>
                    )}

                    <span
                      className={`inline-flex max-w-full items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getPaymentStyle(
                        order.paymentStatus || "PENDING",
                      )}`}
                    >
                      Payment: {(order.paymentStatus || "PENDING").replaceAll(
                        "_",
                        " ",
                      )}
                    </span>
                  </div>
                </div>

                {statusUpdateError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    {statusUpdateError}
                  </p>
                )}
                {statusUpdateMessage && (
                  <p
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800"
                  >
                    <CheckCircle2 size={16} className="shrink-0" />
                    {statusUpdateMessage}
                  </p>
                )}

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm text-slate-500">
                    Total order amount (COD)
                  </p>

                  <p className="mt-1 text-3xl font-bold text-[#12233F]">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </section>

              {/* Steadfast Courier Booking Section */}
              {!isUpazilaBasedOrder(order) && (
              <section className="rounded-2xl border-2 border-emerald-500/30 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                      <Truck size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#12233F]">
                        Steadfast Courier Integration
                      </h3>
                      <p className="text-xs text-slate-500">
                        সরাসরি Steadfast Courier-এ অর্ডার কনসাইনমেন্ট তৈরি করুন
                      </p>
                    </div>
                  </div>

                  {courierBooked && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                      <CheckCircle2 size={13} />
                      Booked
                    </span>
                  )}
                </div>

                {courierBooked ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5 text-xs text-slate-700">
                          <p className="font-semibold text-emerald-800">
                            {bookingMessage ||
                              "Steadfast Courier-এ সফলভাবে বুক করা হয়েছে"}
                          </p>

                          {consignmentId && (
                            <p className="flex items-center gap-1.5">
                              <span className="font-medium text-slate-500">
                                Consignment ID:
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {consignmentId}
                              </span>
                            </p>
                          )}

                          {trackingCode && (
                            <p className="flex items-center gap-1.5">
                              <span className="font-medium text-slate-500">
                                Tracking Code:
                              </span>
                              <span className="font-mono font-bold text-emerald-700">
                                {trackingCode}
                              </span>
                            </p>
                          )}

                          {deliveryStatus && (
                            <p className="flex items-center gap-1.5">
                              <span className="font-medium text-slate-500">
                                Status:
                              </span>
                              <span className="inline-block uppercase font-bold text-slate-800">
                                {deliveryStatus}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleRefreshTracking}
                        disabled={trackingLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        <RefreshCw
                          size={14}
                          className={
                            trackingLoading
                              ? "animate-spin text-emerald-600"
                              : ""
                          }
                        />
                        {trackingLoading
                          ? "যাচাই হচ্ছে..."
                          : "Track / Status Refresh"}
                      </button>

                      {trackingCode && (
                        <a
                          href={`https://steadfast.com.bd/t/${encodeURIComponent(trackingCode)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200"
                        >
                          Steadfast-এ ট্র্যাক করুন ↗
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="mb-4 text-xs leading-5 text-slate-600">
                      এই অর্ডারের জন্য Steadfast কুরিয়ারে বুকিং নিশ্চিত করতে
                      নিচের বাটনে ক্লিক করুন। স্বয়ংক্রিয়ভাবে Consignment তৈরি
                      হবে ও Tracking Code পাওয়া যাবে।
                    </p>

                    <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-xs space-y-1.5 border border-slate-200">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Recipient Name:</span>
                        <span className="font-semibold text-slate-800">
                          {order.shippingName || customerName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Recipient Phone:</span>
                        <span className="font-mono font-semibold text-slate-800">
                          {order.shippingPhone || customerPhone}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">COD Collection:</span>
                        <span className="font-bold text-emerald-700">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                      <div className="pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Address: </span>
                        <span className="text-slate-700 font-medium">
                          {fullAddress}
                        </span>
                      </div>
                    </div>

                    {bookingError && (
                      <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-red-600"
                          />
                          <div className="space-y-1">
                            <p className="font-bold text-red-900">
                              বুকিং করা সম্ভব হয়নি:
                            </p>
                            <p className="leading-relaxed text-red-800">
                              {bookingError}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleSendToCourier}
                      disabled={bookingLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {bookingLoading ? (
                        <>
                          <LoaderCircle size={18} className="animate-spin" />
                          Steadfast-এ পাঠানো হচ্ছে...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Send to Steadfast Courier
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>
              )}

              {/* Customer */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <SectionTitle
                  icon={<UserRound size={19} />}
                  title="Customer Information"
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <InfoRow
                    icon={<UserRound size={17} />}
                    label="Customer name"
                    value={customerName}
                  />

                  <InfoRow
                    icon={<Mail size={17} />}
                    label="Email address"
                    value={customerEmail}
                  />

                  <InfoRow
                    icon={<Phone size={17} />}
                    label="Phone number"
                    value={customerPhone}
                  />

                  <InfoRow
                    icon={<Hash size={17} />}
                    label="Order ID"
                    value={order.id}
                  />
                </div>
              </section>

              {/* Shipping address */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <SectionTitle
                  icon={<MapPin size={19} />}
                  title="Shipping Information"
                />

                <div className="space-y-4">
                  <InfoRow
                    icon={<UserRound size={17} />}
                    label="Recipient"
                    value={order.shippingName || customerName}
                  />

                  <InfoRow
                    icon={<Phone size={17} />}
                    label="Contact number"
                    value={order.shippingPhone || customerPhone}
                  />

                  <InfoRow
                    icon={<MapPin size={17} />}
                    label="Delivery address"
                    value={fullAddress}
                  />

                  {order.deliveryDate && order.deliveryTimeSlot && (
                    <InfoRow
                      icon={<CalendarDays size={17} />}
                      label="Scheduled delivery"
                      value={`${formatDeliveryDate(order.deliveryDate)} · ${getDeliverySlotLabel(order.deliveryTimeSlot)}`}
                    />
                  )}
                </div>
              </section>

              {/* Products */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <SectionTitle
                  icon={<Package size={19} />}
                  title={`Ordered Products (${items.length})`}
                />

                {items.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-4 py-8 text-center">
                    <Package size={28} className="mx-auto text-slate-400" />

                    <p className="mt-2 text-sm text-slate-500">
                      No product details are available for this order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item, index) => {
                      const quantity = Number(item.quantity || 1);
                      const unitPrice = Number(item.unitPrice || 0);

                      const itemTotal =
                        item.totalPrice !== undefined
                          ? Number(item.totalPrice || 0)
                          : unitPrice * quantity;

                      return (
                        <div
                          key={item.id || `${order.id}-item-${index}`}
                          className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                        >
                          <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                            {getValidImageUrl(
                              item.productImage ||
                                item.product?.images?.[0] ||
                                item.product?.image,
                            ) ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={getValidImageUrl(
                                  item.productImage ||
                                    item.product?.images?.[0] ||
                                    item.product?.image,
                                )}
                                alt={getItemName(item)}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                  const fallback = event.currentTarget
                                    .nextElementSibling as HTMLElement;
                                  if (fallback) fallback.style.display = "flex";
                                }}
                              />
                            ) : null}
                            <div
                              className="items-center justify-center text-slate-300"
                              style={{
                                display: getValidImageUrl(
                                  item.productImage ||
                                    item.product?.images?.[0] ||
                                    item.product?.image,
                                )
                                  ? "none"
                                  : "flex",
                              }}
                            >
                              <Package size={26} />
                            </div>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-semibold text-[#12233F]">
                              {getItemName(item)}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Quantity: {quantity}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Unit price: {formatCurrency(unitPrice)}
                            </p>
                          </div>

                          <div className="shrink-0 self-center text-right">
                            <p className="text-sm font-bold text-[#12233F]">
                              {formatCurrency(itemTotal)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Payment summary */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <SectionTitle
                  icon={<CreditCard size={19} />}
                  title="Payment Summary"
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-slate-500">Subtotal</span>

                    <span className="font-medium text-slate-800">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Truck size={15} />
                      Delivery charge
                    </span>

                    <span className="font-medium text-slate-800">
                      {formatCurrency(
                        order.deliveryCharge ?? order.deliveryFee ?? 0,
                      )}
                    </span>
                  </div>

                  {Number(order.discount ?? 0) > 0 && (
                    <div className="flex items-center justify-between gap-4 text-sm text-emerald-600">
                      <span className="font-medium">
                        Coupon discount{" "}
                        {order.note ? `(${order.note})` : ""}
                      </span>
                      <span className="font-semibold">
                        -{formatCurrency(order.discount)}
                      </span>
                    </div>
                  )}

                  <div className="border-t border-dashed border-slate-200 pt-3">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-bold text-[#12233F]">Total</span>

                      <span className="text-xl font-bold text-[#12233F]">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {!loading && !error && !order && (
            <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500">
              No order selected.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          {order && !loading && !error ? (
            <InvoiceDownloadButton
              orderId={order.id}
              orderNumber={order.orderNumber}
              status={order.status}
            />
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl bg-[#12233F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b355c]"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}