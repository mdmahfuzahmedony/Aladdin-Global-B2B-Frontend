"use client";

export type ProductDeliveryScope = "UPAZILA_BASED" | "NATIONWIDE";

type Props = {
  scope: ProductDeliveryScope | "";
  nationwideCharge: string;
  onScopeChange: (scope: ProductDeliveryScope) => void;
  onNationwideChargeChange: (charge: string) => void;
};

const scopeOptions: {
  value: ProductDeliveryScope;
  label: string;
  description: string;
}[] = [
  {
    value: "UPAZILA_BASED",
    label: "Local (Sadar / Upazila)",
    description: "Delivery charge is based on the total cart amount.",
  },
  {
    value: "NATIONWIDE",
    label: "Nationwide",
    description: "Set a fixed delivery charge for this product.",
  },
];

export default function ProductDeliverySettingsForm({
  scope,
  nationwideCharge,
  onScopeChange,
  onNationwideChargeChange,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-slate-900">Delivery Settings</h2>
        <p className="mt-1 text-xs text-slate-500">
          Choose where this product can be delivered.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {scopeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={scope === option.value}
            onClick={() => onScopeChange(option.value)}
            className={`rounded-xl border p-3 text-left transition ${
              scope === option.value
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className="block text-xs font-semibold text-slate-900">
              {option.label}
            </span>
            <span className="mt-1 block text-[11px] leading-4 text-slate-500">
              {option.description}
            </span>
          </button>
        ))}
      </div>

      {scope === "UPAZILA_BASED" && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
          Local delivery uses the cart subtotal rates: ৳20 below ৳500, ৳25
          from ৳500 to below ৳1,000, and ৳30 from ৳1,000.
        </p>
      )}

      {scope === "NATIONWIDE" && (
        <label className="mt-4 block max-w-xs">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Fixed Nationwide Delivery Charge (৳)
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={nationwideCharge}
            onChange={(event) => onNationwideChargeChange(event.target.value)}
            placeholder="Enter fixed charge"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      )}
    </section>
  );
}
