"use client";

import { Banknote, Truck } from "lucide-react";

export type ProductDeliveryData = {
  deliveryCharge: string;
};

type ProductDeliveryProps = {
  value: ProductDeliveryData;
  onChange: (value: ProductDeliveryData) => void;
};

export default function ProductDelivery({
  value,
  onChange,
}: ProductDeliveryProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3 px-1">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <Truck size={17} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#12233F]">
            Product Delivery Charge
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            প্রতিটি পণ্যের জন্য নির্দিষ্ট ডেলিভারি চার্জ নির্ধারণ করুন।
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Banknote size={17} />
          </span>
          <div>
            <h3 className="text-[13px] font-bold text-[#12233F]">
              Fixed Delivery Charge
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              এই পণ্যের প্রতিটি ইউনিটের জন্য checkout-এ যোগ হবে।
            </p>
          </div>
        </div>

        <div className="max-w-sm">
          <label
            htmlFor="product-delivery-charge"
            className="mb-1.5 block text-[11px] font-medium text-slate-600"
          >
            Delivery Charge (৳) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              id="product-delivery-charge"
              type="number"
              min="0"
              step="0.01"
              value={value.deliveryCharge}
              onChange={(event) =>
                onChange({ deliveryCharge: event.target.value })
              }
              placeholder="যেমন: 20"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-12 text-xs text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
              required
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
              BDT
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-5 text-slate-400">
            উদাহরণ: পণ্যের মূল্য অনুযায়ী ৳২০, ৳২৫ বা ৳৩০ নির্ধারণ করতে পারেন।
          </p>
        </div>
      </div>
    </section>
  );
}
