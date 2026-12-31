"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Home, BriefcaseBusiness, MapPin } from "lucide-react";
import type { BillingFormData, Place } from "./CustomerBilling";

type SavedAddress = {
  id: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  address: string;
  type: "Home" | "Office" | "Other";
  isDefault: boolean;
};

type Props = {
  divisions: Place[];
  districts: Place[];
  upazilas: Place[];
  onSelect: (values: Partial<BillingFormData>) => void;
  onAddressesLoaded: (hasAddresses: boolean) => void;
};

const STORAGE_KEY = "aladdin_customer_saved_addresses";

function normalize(value?: string) {
  return (value || "").trim().toLocaleLowerCase();
}

export default function SavedAddresses({ divisions, districts, upazilas, onSelect, onAddressesLoaded }: Props) {
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as SavedAddress[]) : [];
      setAddresses(Array.isArray(parsed) ? parsed : []);
      onAddressesLoaded(Array.isArray(parsed) && parsed.length > 0);
      const defaultAddress = Array.isArray(parsed) ? parsed.find((item) => item.isDefault) : undefined;
      if (defaultAddress) setSelectedId(defaultAddress.id);
    } catch (error) {
      console.error("Checkout saved address load error:", error);
      setAddresses([]);
      onAddressesLoaded(false);
    }
  }, [onAddressesLoaded]);

  const selectedAddress = useMemo(
    () => addresses.find((item) => item.id === selectedId),
    [addresses, selectedId],
  );

  useEffect(() => {
    if (!selectedAddress) return;

    const division = divisions.find((item) => normalize(item.name) === normalize(selectedAddress.division) || normalize(item.bn_name) === normalize(selectedAddress.division));
    const district = districts.find((item) => String(item.division_id) === String(division?.id) && (normalize(item.name) === normalize(selectedAddress.district) || normalize(item.bn_name) === normalize(selectedAddress.district)));
    const upazila = upazilas.find((item) => String(item.district_id) === String(district?.id) && (normalize(item.name) === normalize(selectedAddress.upazila) || normalize(item.bn_name) === normalize(selectedAddress.upazila)));

    if (!division || !district || !upazila) return;

    onSelect({
      divisionId: String(division.id),
      districtId: String(district.id),
      upazilaId: String(upazila.id),
      fullAddress: [selectedAddress.address, selectedAddress.area].filter(Boolean).join(", "),
    });
  }, [selectedAddress, divisions, districts, upazilas, onSelect]);

  if (addresses.length === 0) {
    return (
      <div className="mb-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        এখনো কোনো Saved Location নেই। Account Settings থেকে Add New Location করে ঠিকানা যোগ করো।
      </div>
    );
  }

  return (
    <div className="mb-5 space-y-3">
      <p className="text-sm font-semibold text-slate-700">Saved Locations</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {addresses.map((item) => {
          const active = selectedId === item.id;
          const Icon = item.type === "Office" ? BriefcaseBusiness : item.type === "Home" ? Home : MapPin;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-pressed={active}
              className={`rounded-xl border p-4 text-left transition ${active ? "border-amber-500 bg-amber-50 ring-2 ring-amber-100" : "border-slate-200 bg-white hover:border-amber-300"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#12233f]"><Icon size={17} />{item.type} Address</span>
                {active && <CheckCircle2 size={18} className="text-amber-600" />}
                {!active && item.isDefault && <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">Default</span>}
              </div>
              <p className="mt-2 text-sm leading-5 text-slate-600">{[item.address, item.area, item.upazila, item.district, item.division].filter(Boolean).join(", ")}</p>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">একটি ঠিকানা নির্বাচন করলে নিচের Delivery Address ফিল্ডগুলো স্বয়ংক্রিয়ভাবে পূরণ হবে।</p>
    </div>
  );
}
