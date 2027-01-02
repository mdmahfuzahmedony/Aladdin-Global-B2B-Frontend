"use client";


import * as appAuth from "@/lib/auth-session";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Tag,
  Banknote,
  AlertCircle,
  Gift,
  Store,
} from "lucide-react";
import { getValidImageUrl } from "../../../../../lib/image-util";
import { calculateDeliveryCharge } from "@/lib/delivery-charge";
import { Package } from "lucide-react";
import {
  getAvailableDeliverySlots,
  getDeliveryDateOptions,
  formatDeliveryDate,
  getDeliverySlotLabel,
} from "@/lib/delivery-schedule";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type AnyObject = Record<string, any>;
type Role = "customer" | "wholesaler" | "dropshipper";

type CartItem = {
  id: string;
  cartItemId?: string;
  productId: string;
  vendorId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  product?: AnyObject;
  vendor?: AnyObject;
};

export type CustomerShippingData = {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  area?: string;
  address: string;
  postalCode?: string;
  addressType?: string;
  deliveryDate: string;
  deliveryTimeSlot: string;
};

type Props = {
  role: Role;
  shipping: CustomerShippingData;
};

const money = (value: number) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getAuthToken = async (): Promise<string> => {
  const {
    data: { session },
    error,
  } = await appAuth.getAuthSession();

  if (error) throw new Error(error.message);
  if (!session?.access_token) {
    throw new Error("অর্ডার করার আগে দয়া করে লগইন করুন।");
  }

  return session.access_token;
};

async function readJsonResponse(response: Response): Promise<AnyObject> {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server থেকে সঠিক response পাওয়া যায়নি।");
  }
}

const getProductPrice = (product: AnyObject): number => {
  const pricing = product?.pricing ?? {};

  const salePrice = pricing.customerSalePrice ?? product?.customerSalePrice;

  if (
    salePrice !== null &&
    salePrice !== undefined &&
    salePrice !== "" &&
    Number.isFinite(Number(salePrice)) &&
    Number(salePrice) > 0
  ) {
    return Number(salePrice);
  }

  const regularPrice =
    pricing.customerRegularPrice ??
    product?.customerRegularPrice ??
    pricing.regularPrice ??
    product?.regularPrice ??
    product?.price;

  const price = Number(regularPrice);
  return Number.isFinite(price) && price >= 0 ? price : 0;
};

const getVendorId = (item: AnyObject): string => {
  const product = item?.product ?? item?.Product ?? {};
  const vendor =
    product?.vendor ?? product?.Vendor ?? item?.vendor ?? item?.Vendor ?? {};

  return String(
    item?.vendorId ??
      item?.vendorID ??
      product?.vendorId ??
      product?.vendorID ??
      vendor?.id ??
      "",
  );
};

const normalizeServerCartItem = (
  raw: AnyObject,
  previousItems: CartItem[] = [],
): CartItem => {
  const product = raw?.product ?? raw?.Product ?? raw?.variant?.product ?? {};

  const vendor =
    product?.vendor ?? product?.Vendor ?? raw?.vendor ?? raw?.Vendor ?? {};

  const productId = String(raw?.productId ?? product?.id ?? "");

  const cartItemId = String(raw?.id ?? "");
  const vendorId = getVendorId({ ...raw, product, vendor });

  const previousItem = previousItems.find(
    (item) =>
      (cartItemId &&
        (item.cartItemId === cartItemId || item.id === cartItemId)) ||
      (productId && item.productId === productId && item.vendorId === vendorId),
  );

  const rawImage =
    product?.images?.[0]?.url ??
    product?.images?.[0] ??
    product?.image ??
    raw?.image ??
    previousItem?.image ??
    "";
  const image = getValidImageUrl(rawImage);

  return {
    id: cartItemId || productId,
    cartItemId,
    productId,
    vendorId,
    name: String(
      product?.name ??
        product?.title ??
        raw?.name ??
        previousItem?.name ??
        "Product",
    ),
    price: getProductPrice(product),
    quantity: Math.max(
      1,
      Number(raw?.quantity ?? raw?.qty ?? previousItem?.quantity ?? 1),
    ),
    image: typeof image === "string" ? image : "",
    product,
    vendor,
  };
};

export default function OrderSummary({ role, shipping }: Props) {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    id: string;
    couponName: string;
    discount: number;
    productId: string;
    productTitle: string;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [storeRewards, setStoreRewards] = useState<
    Array<{
      vendorId: string;
      storeName: string;
      points: number;
      pointsWorthTk: number;
    }>
  >([]);
  const [selectedPointsByVendor, setSelectedPointsByVendor] = useState<
    Record<string, number>
  >({});

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let previousItems: CartItem[] = [];

      try {
        const storedCart = localStorage.getItem("cart");

        if (storedCart) {
          const parsed: unknown = JSON.parse(storedCart);
          if (Array.isArray(parsed)) {
            previousItems = parsed as CartItem[];
          }
        }
      } catch {
        previousItems = [];
      }

      const token = await getAuthToken();

      const response = await fetch(`${API_BASE_URL}/api/customer/cart`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const result = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          result?.message ?? result?.error ?? "Cart load করা যায়নি।",
        );
      }

      const serverItems: AnyObject[] = Array.isArray(result)
        ? result
        : (result?.items ??
          result?.cart?.items ??
          result?.data?.items ??
          result?.data ??
          []);

      if (!Array.isArray(serverItems)) {
        throw new Error("Server Cart Response সঠিক নয়।");
      }

      const normalized = serverItems.map((item) =>
        normalizeServerCartItem(item, previousItems),
      );

      setItems(normalized);
      localStorage.setItem("cart", JSON.stringify(normalized));
    } catch (err) {
      console.error("Load cart error:", err);
      setError(err instanceof Error ? err.message : "Cart load করা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  // Fetch customer's vendor-wise available reward points
  useEffect(() => {
    if (role !== "customer") return;
    let active = true;
    async function loadRewards() {
      try {
        const token = await getAuthToken();
        const res = await fetch(`${API_BASE_URL}/api/customer/rewards/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = await readJsonResponse(res);
        if (active && payload?.success && Array.isArray(payload?.data?.stores)) {
          setStoreRewards(payload.data.stores);
        }
      } catch {
        // non-blocking
      }
    }
    void loadRewards();
    return () => {
      active = false;
    };
  }, [role]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // Group cart subtotal by vendor so each vendor's points only apply to that vendor
  const vendorSubtotals = React.useMemo(() => {
    const map = new Map<string, { vendorId: string; storeName: string; subtotal: number }>();
    for (const item of items) {
      if (!item.vendorId) continue;
      const storeName = String(
        item.vendor?.storeName ??
          item.product?.vendor?.storeName ??
          "Vendor Store",
      );
      const existing = map.get(item.vendorId) ?? {
        vendorId: item.vendorId,
        storeName,
        subtotal: 0,
      };
      existing.subtotal += item.price * item.quantity;
      map.set(item.vendorId, existing);
    }
    return map;
  }, [items]);

  const eligibleVendorRewards = React.useMemo(() => {
    return storeRewards
      .filter((s) => s.points > 0 && vendorSubtotals.has(s.vendorId))
      .map((s) => {
        const vGroup = vendorSubtotals.get(s.vendorId)!;
        const couponForVendor =
          appliedCoupon &&
          items.some(
            (item) =>
              item.vendorId === s.vendorId &&
              item.productId === appliedCoupon.productId,
          )
            ? Number(appliedCoupon.discount)
            : 0;
        const maxRedeemable = Math.max(
          0,
          Math.min(s.points, Math.floor(Math.max(0, vGroup.subtotal - couponForVendor))),
        );
        return {
          ...s,
          storeName: s.storeName || vGroup.storeName,
          maxRedeemable,
        };
      })
      .filter((s) => s.maxRedeemable > 0);
  }, [storeRewards, vendorSubtotals, appliedCoupon, items]);

  const pointsToRedeemPayload = React.useMemo(() => {
    const result: Record<string, number> = {};
    for (const reward of eligibleVendorRewards) {
      const chosen = Math.floor(Number(selectedPointsByVendor[reward.vendorId] ?? 0));
      if (chosen > 0) {
        result[reward.vendorId] = Math.min(chosen, reward.maxRedeemable);
      }
    }
    return result;
  }, [eligibleVendorRewards, selectedPointsByVendor]);

  const totalPointsUsed = Object.values(pointsToRedeemPayload).reduce(
    (sum, pts) => sum + pts,
    0,
  );
  const pointsDiscount = totalPointsUsed;

  const deliveryCharge = calculateDeliveryCharge(subtotal) ?? 0;
  const deliveryReady =
    items.length > 0 && calculateDeliveryCharge(subtotal) !== null;

  const discount = appliedCoupon ? Number(appliedCoupon.discount) : 0;
  const total = Math.max(0, subtotal + deliveryCharge - discount - pointsDiscount);

  const applyCoupon = async () => {
    setCouponMessage("");

    if (!coupon.trim()) {
      setCouponMessage("কুপন কোড লিখুন।");
      return;
    }

    setCouponLoading(true);

    try {
      const token = await getAuthToken();
      const response = await fetch(
        `${API_BASE_URL}/api/customer/orders/validate-coupon`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ couponCode: coupon.trim() }),
        },
      );

      const result = await readJsonResponse(response);

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message ?? result?.error ?? "কুপন কোডটি সঠিক নয়।",
        );
      }

      setAppliedCoupon(result.data);
      setCouponMessage(result.message ?? "কুপন সফলভাবে প্রয়োগ হয়েছে!");
    } catch (err: unknown) {
      setAppliedCoupon(null);
      setCouponMessage(
        err instanceof Error ? err.message : "কুপন প্রয়োগ করা যায়নি।",
      );
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCoupon("");
    setCouponMessage("");
  };

  const handlePlaceOrder = async () => {
    setError("");
    setSuccess("");

    if (role !== "customer") {
      setError("এই Checkout Order শুধু Customer account-এর জন্য।");
      return;
    }

    if (items.length === 0) {
      setError("আপনার Cart খালি।");
      return;
    }

    if (!deliveryReady) {
      setError("আগে Delivery Settings ঠিক করুন।");
      return;
    }

    if (
      !shipping.fullName?.trim() ||
      !shipping.phone?.trim() ||
      !shipping.division?.trim() ||
      !shipping.district?.trim() ||
      !shipping.upazila?.trim() ||
      !shipping.address?.trim()
    ) {
      setError("Shipping Address-এর প্রয়োজনীয় তথ্য পূরণ করুন।");
      return;
    }

    if (
      !getDeliveryDateOptions().includes(shipping.deliveryDate) ||
      !getAvailableDeliverySlots(shipping.deliveryDate).some(
        (slot) => slot.value === shipping.deliveryTimeSlot,
      )
    ) {
      setError("এই delivery date বা time slot আর পাওয়া যাচ্ছে না। আবার নির্বাচন করুন।");
      return;
    }

    for (const item of items) {
      if (!item.productId || !item.vendorId) {
        setError(
          `${item.name}: Product অথবা Vendor ID পাওয়া যায়নি। Cart reload করুন।`,
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const token = await getAuthToken();

      const response = await fetch(`${API_BASE_URL}/api/customer/orders/cod`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shipping: {
            fullName: shipping.fullName.trim(),
            phone: shipping.phone.trim(),
            division: shipping.division.trim(),
            district: shipping.district.trim(),
            upazila: shipping.upazila.trim(),
            area:
              shipping.area?.trim() || shipping.postalCode?.trim() || "",
            address: shipping.address.trim(),
            note: "",
            deliveryDate: shipping.deliveryDate,
            deliveryTimeSlot: shipping.deliveryTimeSlot,
          },
          couponCode: appliedCoupon?.couponName ?? undefined,
          pointsToRedeem:
            Object.keys(pointsToRedeemPayload).length > 0
              ? pointsToRedeemPayload
              : undefined,
        }),
      });

      const result = await readJsonResponse(response);

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message ?? result?.error ?? "অর্ডার সম্পন্ন করা যায়নি।",
        );
      }

      setSuccess("ক্যাশ অন ডেলিভারি অর্ডার সফলভাবে গ্রহণ করা হয়েছে!");
      localStorage.setItem("cart", "[]");
      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => {
        router.push("/orders");
        router.refresh();
      }, 1200);
    } catch (err) {
      console.error("Place order error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "অর্ডার সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-600">Order Summary লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-[#12233F]">Order Summary</h2>

        {items.length === 0 ? (
          <p className="py-4 text-sm text-gray-500">আপনার Cart খালি।</p>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={item.cartItemId || item.id || `${item.productId}-${index}`}
                className="flex gap-3 border-b border-gray-100 pb-4 last:border-0"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                  {getValidImageUrl(item.image) ? (
                    <img
                      src={getValidImageUrl(item.image)}
                      alt={item.name}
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
                    className="flex flex-col items-center justify-center text-[10px] text-gray-400"
                    style={{
                      display: getValidImageUrl(item.image) ? "none" : "flex",
                    }}
                  >
                    <Package size={20} className="text-gray-300" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800">{item.name}</p>

                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {money(item.price)} × {item.quantity}
                  </p>

                </div>

                <p className="whitespace-nowrap font-bold text-[#12233F]">
                  {money(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {shipping.fullName && shipping.address && (
        <section className="rounded-xl border border-sky-200 bg-sky-50/60 p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#12233F]">
              <MapPin className="h-5 w-5 text-sky-600" />
              Delivery Address
            </h2>
            {shipping.addressType && (
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200">
                {shipping.addressType}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {shipping.fullName} • {shipping.phone}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {[shipping.address, shipping.area].filter(Boolean).join(", ")}
          </p>
          <p className="text-xs text-slate-500">
            {[shipping.upazila, shipping.district, shipping.division]
              .filter(Boolean)
              .join(", ")}
          </p>
        </section>
      )}

      {shipping.deliveryDate && shipping.deliveryTimeSlot && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-[#12233F]">
            <CalendarDays className="h-5 w-5 text-amber-600" />
            Scheduled Delivery
          </h2>
          <p className="text-sm font-semibold text-slate-800">
            {formatDeliveryDate(shipping.deliveryDate)}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {getDeliverySlotLabel(shipping.deliveryTimeSlot)}
          </p>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-[#12233F] flex items-center gap-2">
          <Tag className="h-5 w-5 text-[#D6A419]" />
          Coupon Code
        </h2>

        <div className="flex gap-2">
          <input
            value={coupon}
            onChange={(event) => setCoupon(event.target.value.toUpperCase())}
            placeholder="Enter coupon code (যেমন: SAVE50)"
            disabled={Boolean(appliedCoupon) || couponLoading}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm uppercase outline-none focus:border-[#D6A419] disabled:bg-gray-100 disabled:text-gray-500"
          />

          {appliedCoupon ? (
            <button
              type="button"
              onClick={removeCoupon}
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              onClick={applyCoupon}
              disabled={couponLoading}
              className="rounded-lg bg-[#12233F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1c365e] disabled:opacity-50"
            >
              {couponLoading ? "যাচাই হচ্ছে..." : "Apply"}
            </button>
          )}
        </div>

        {couponMessage && (
          <p
            className={`mt-2 text-sm ${
              appliedCoupon ? "font-medium text-emerald-600" : "text-red-600"
            }`}
          >
            {couponMessage}
          </p>
        )}
      </section>

      {/* Store-wise Reward Points Redemption */}
      {role === "customer" && eligibleVendorRewards.length > 0 && (
        <section className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-orange-50/50 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#12233F]">
              <Gift className="h-5 w-5 text-amber-600" />
              স্টোর পয়েন্ট ব্যবহার করুন
            </h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
              1 পয়েন্ট = ৳1
            </span>
          </div>

          <p className="mb-3 text-xs text-slate-600">
            যে সেলারের কাছ থেকে আগে কিনেছেন, শুধু সেই সেলারের পণ্যেই পয়েন্ট ভাঙাতে পারবেন।
          </p>

          <div className="space-y-3">
            {eligibleVendorRewards.map((reward) => {
              const currentUsed = Math.min(
                Math.floor(Number(selectedPointsByVendor[reward.vendorId] ?? 0)),
                reward.maxRedeemable,
              );
              const isApplied = currentUsed > 0;

              return (
                <div
                  key={reward.vendorId}
                  className="rounded-xl border border-amber-200/80 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 truncate">
                        <Store className="h-4 w-4 shrink-0 text-amber-600" />
                        <span className="truncate">{reward.storeName}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        মোট পয়েন্ট:{" "}
                        <span className="font-bold text-amber-700">
                          {reward.points} pts
                        </span>{" "}
                        • এই অর্ডারে সর্বোচ্চ:{" "}
                        <span className="font-bold text-slate-800">
                          {reward.maxRedeemable} pts (৳{reward.maxRedeemable})
                        </span>
                      </p>
                    </div>

                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-bold text-[#12233F]">
                      <input
                        type="checkbox"
                        checked={isApplied}
                        onChange={(e) => {
                          setSelectedPointsByVendor((prev) => ({
                            ...prev,
                            [reward.vendorId]: e.target.checked
                              ? reward.maxRedeemable
                              : 0,
                          }));
                        }}
                        className="h-4 w-4 accent-amber-600"
                      />
                      ব্যবহার করুন
                    </label>
                  </div>

                  {isApplied && (
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-amber-100 pt-2.5">
                      <label className="text-xs font-medium text-slate-600">
                        কত পয়েন্ট ব্যবহার করবেন:
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={reward.maxRedeemable}
                          value={currentUsed}
                          onChange={(e) => {
                            const val = Math.floor(Number(e.target.value));
                            const clamped = Number.isFinite(val)
                              ? Math.max(0, Math.min(val, reward.maxRedeemable))
                              : 0;
                            setSelectedPointsByVendor((prev) => ({
                              ...prev,
                              [reward.vendorId]: clamped,
                            }));
                          }}
                          className="w-24 rounded-lg border border-amber-300 px-2.5 py-1 text-right text-sm font-bold text-[#12233F] outline-none focus:border-amber-500"
                        />
                        <span className="text-xs font-bold text-emerald-600">
                          -{money(currentUsed)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Cash on Delivery Payment Method Section */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-[#12233F] flex items-center gap-2">
          <Banknote className="h-5 w-5 text-emerald-600" />
          Payment Method
        </h2>

        <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-50/50 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-emerald-600 p-1 text-white">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Cash on Delivery (ক্যাশ অন ডেলিভারি)
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-600">
                কোনো অগ্রিম পেমেন্ট নেই। পণ্য এবং ডেলিভারি চার্জের সর্বমোট টাকা
                পার্সেলটি রিসিভ করার সময় ডেলিভারি ম্যানের কাছে পরিশোধ করবেন।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Summary & Order Placement */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-[#12233F]">
          Order Summary & Payment
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{money(subtotal)}</span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-600">Delivery Charge</span>
            <span className="font-medium">
              {deliveryReady ? money(deliveryCharge) : "চার্জ পাওয়া যায়নি"}
            </span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Coupon Discount</span>
              <span className="font-medium text-emerald-600">
                -{money(discount)}
              </span>
            </div>
          )}

          {pointsDiscount > 0 && (
            <div className="flex justify-between gap-3">
              <span className="text-gray-600">
                Store Points ({totalPointsUsed} pts)
              </span>
              <span className="font-medium text-emerald-600">
                -{money(pointsDiscount)}
              </span>
            </div>
          )}

          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between gap-3 text-base">
              <span className="font-bold text-[#12233F]">
                সর্বমোট পরিশোধযোগ্য (COD)
              </span>
              <span className="text-xl font-extrabold text-[#12233F]">
                {money(total)}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={!deliveryReady || submitting || items.length === 0}
          className="mt-5 w-full rounded-xl bg-[#12233F] py-3.5 px-4 text-center text-base font-bold text-white shadow-md transition hover:bg-[#1a345e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "অর্ডার প্রসেস হচ্ছে..."
            : `Confirm Order — ${money(total)} (Cash on Delivery)`}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>১০০% নিরাপদ ক্যাশ অন ডেলিভারি কেনাকাটা</span>
        </div>
      </section>
    </div>
  );
}
