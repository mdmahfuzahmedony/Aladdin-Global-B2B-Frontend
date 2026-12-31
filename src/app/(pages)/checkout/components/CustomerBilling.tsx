"use client";

import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { CalendarDays, MapPin, User, Phone } from "lucide-react";
import {
  getAvailableDeliverySlots,
  formatDeliveryDate,
  getDeliveryDateOptions,
  type DeliveryTimeSlot,
} from "@/lib/delivery-schedule";
import SavedAddresses from "./SavedAddresses";


export type CustomerShippingData = {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  postalCode: string;
  deliveryDate: string;
  deliveryTimeSlot: DeliveryTimeSlot;
};

export type Place = {
  id: string;
  name: string;
  bn_name?: string;
  division_id?: string;
  district_id?: string;
};

export type BillingFormData = {
  fullName: string;
  phone: string;
  divisionId: string;
  districtId: string;
  upazilaId: string;
  fullAddress: string;
  postalCode: string;
  deliveryDate: string;
  deliveryTimeSlot: DeliveryTimeSlot | "";
};

type CustomerBillingProps = {
  onShippingChange: (data: CustomerShippingData) => void;
  onDeliveryScheduleChange: (deliveryDate: string, deliveryTimeSlot: DeliveryTimeSlot | "") => void;
};

const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";
const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-50 disabled:cursor-not-allowed disabled:bg-slate-50";
const muted = "rounded-xl bg-slate-50 p-3 text-sm text-slate-500";
const choice = (active: boolean) =>
  `rounded-xl border px-3 py-3 transition ${
    active
      ? "border-amber-500 bg-amber-50 text-[#12233f] ring-2 ring-amber-100"
      : "border-slate-200 bg-white text-slate-700 hover:border-amber-300"
  }`;

export default function CustomerBilling({ onShippingChange, onDeliveryScheduleChange }: CustomerBillingProps) {
  const [divisions, setDivisions] = useState<Place[]>([]);
  const [districts, setDistricts] = useState<Place[]>([]);
  const [upazilas, setUpazilas] = useState<Place[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [hasSavedAddresses, setHasSavedAddresses] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [formData, setFormData] = useState<BillingFormData>({
    fullName: "",
    phone: "",
    divisionId: "",
    districtId: "",
    upazilaId: "",
    fullAddress: "",
    postalCode: "",
    deliveryDate: "",
    deliveryTimeSlot: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadLocations() {
      try {
        const responses = await Promise.all(
          ["divisions", "districts", "upazilas"].map((name) => fetch(`/Data/${name}.json`)),
        );
        if (responses.some((response) => !response.ok)) throw new Error("Location JSON ফাইল লোড করা যায়নি।");

        const [divisionData, districtData, upazilaData] = await Promise.all(responses.map((r) => r.json()));
        if (cancelled) return;

        setDivisions(divisionData);
        setDistricts(districtData);
        setUpazilas(upazilaData);
      } catch (error) {
        console.error("LOCATION LOAD ERROR:", error);
        if (!cancelled) setLocationError("ঠিকানার তালিকা লোড হয়নি। JSON ফাইলের path যাচাই করো।");
      } finally {
        if (!cancelled) setLoadingLocations(false);
      }
    }

    loadLocations();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(new Date()), 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const filteredDistricts = districts.filter((item) => item.division_id === formData.divisionId);
  const filteredUpazilas = upazilas.filter((item) => item.district_id === formData.districtId);
  const deliveryDateOptions = getDeliveryDateOptions();
  const availableDeliverySlots = getAvailableDeliverySlots(formData.deliveryDate, currentTime);

  const update = useCallback((values: Partial<BillingFormData>) => {
    setFormData((current) => ({ ...current, ...values }));
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const division = divisions.find((item) => item.id === formData.divisionId);
    const district = districts.find((item) => item.id === formData.districtId);
    const upazila = upazilas.find((item) => item.id === formData.upazilaId);
    const slot = formData.deliveryTimeSlot;

    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !deliveryDateOptions.includes(formData.deliveryDate) ||
      !slot ||
      !availableDeliverySlots.some((item) => item.value === slot) ||
      !division ||
      !district ||
      !upazila ||
      !formData.fullAddress.trim()
    ) {
      toast.info("নাম, ফোন, delivery date, time slot এবং সম্পূর্ণ Delivery Address পূরণ করো।");
      return;
    }

    onShippingChange({
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      division: division.name,
      district: district.name,
      upazila: upazila.name,
      address: formData.fullAddress.trim(),
      postalCode: formData.postalCode.trim(),
      deliveryDate: formData.deliveryDate,
      deliveryTimeSlot: slot,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className={card}>
        <h2 className="text-lg font-bold text-[#12233f]">Customer Information</h2>
        <p className="mb-6 mt-1 text-sm text-slate-500">তোমার যোগাযোগের তথ্য দাও।</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full Name" placeholder="Enter your full name" icon={<User size={17} />} value={formData.fullName} onChange={(fullName) => update({ fullName })} />
          <Input label="Phone Number" placeholder="01XXXXXXXXX" type="tel" icon={<Phone size={17} />} value={formData.phone} onChange={(phone) => update({ phone })} />
        </div>
      </section>

      <section className={card}>
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarDays size={19} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#12233f]">Delivery Date & Time Slot</h2>
            <p className="mt-1 text-sm text-slate-500">আজ থেকে পরবর্তী ৫ দিনের মধ্যে delivery date বেছে নাও।</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {deliveryDateOptions.map((date) => (
            <button
              key={date}
              type="button"
              aria-pressed={formData.deliveryDate === date}
              onClick={() => {
                update({ deliveryDate: date });
                onDeliveryScheduleChange(date, formData.deliveryTimeSlot);
              }}
              className={`text-left ${choice(formData.deliveryDate === date)}`}
            >
              <span className="block text-xs text-slate-500">
                {date === deliveryDateOptions[0] ? "Today" : formatDeliveryDate(date).split(",")[0]}
              </span>
              <span className="mt-1 block text-sm font-semibold">
                {formatDeliveryDate(date).split(",").slice(1).join(",").trim()}
              </span>
            </button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-sm font-semibold text-slate-700">Select a time slot</p>
        {!formData.deliveryDate ? (
          <p className={muted}>Time slot বেছে নেওয়ার আগে delivery date নির্বাচন করো।</p>
        ) : availableDeliverySlots.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-3">
            {availableDeliverySlots.map((slot) => (
              <button
                key={slot.value}
                type="button"
                aria-pressed={formData.deliveryTimeSlot === slot.value}
                onClick={() => {
                  update({ deliveryTimeSlot: slot.value });
                  onDeliveryScheduleChange(formData.deliveryDate, slot.value);
                }}
                className={`text-sm font-semibold ${choice(formData.deliveryTimeSlot === slot.value)}`}
              >
                {slot.label}
              </button>
            ))}
          </div>
        ) : (
          <p className={muted}>এই date-এর আর কোনো delivery time slot পাওয়া যাচ্ছে না। অন্য date বেছে নাও।</p>
        )}
        <p className="mt-3 text-xs leading-5 text-slate-500">নির্বাচিত time slot শুরুর অন্তত ১ ঘণ্টা আগে order করতে হবে।</p>
      </section>

      <section className={card}>
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <MapPin size={19} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#12233f]">Delivery Address</h2>
            <p className="mt-1 text-sm text-slate-500">কোথায় অর্ডারটি পৌঁছে দিতে হবে?</p>
          </div>
        </div>

        <SavedAddresses
          divisions={divisions}
          districts={districts}
          upazilas={upazilas}
          onSelect={update}
          onAddressesLoaded={setHasSavedAddresses}
        />

        {locationError && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{locationError}</p>}

        {!hasSavedAddresses && <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Division"
              placeholder={loadingLocations ? "Loading divisions..." : "Select Division"}
              value={formData.divisionId}
              onChange={(divisionId) => update({ divisionId, districtId: "", upazilaId: "" })}
              options={divisions}
              disabled={loadingLocations}
            />
            <Select
              label="District"
              placeholder={formData.divisionId ? "Select District" : "Select Division First"}
              value={formData.districtId}
              onChange={(districtId) => update({ districtId, upazilaId: "" })}
              options={filteredDistricts}
              disabled={loadingLocations || !formData.divisionId}
            />
          </div>

          <Select
            label="Thana / Upazila"
            placeholder={formData.districtId ? "Select Thana / Upazila" : "Select District First"}
            value={formData.upazilaId}
            onChange={(upazilaId) => update({ upazilaId })}
            options={filteredUpazilas}
            disabled={loadingLocations || !formData.districtId}
          />

          <div>
            <label className={labelClass}>Full Address</label>
            <textarea
              required
              rows={3}
              value={formData.fullAddress}
              onChange={(e) => update({ fullAddress: e.target.value })}
              placeholder="House, Road, Area, Village / Ward"
              className={`${fieldClass} resize-none py-3`}
            />
          </div>
        </div>}
      </section>

      <div className="flex justify-end">
        <button type="submit" className="rounded-xl bg-[#12233f] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800">
          Save & Continue
        </button>
      </div>
    </form>
  );
}

function Input({ label, placeholder, type = "text", icon, value, onChange }: {
  label: string; placeholder: string; type?: string; icon: ReactNode; value: string; onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        <input type={type} required value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${fieldClass} h-11 pl-10`} />
      </div>
    </div>
  );
}

function Select({ label, placeholder, options, value, onChange, disabled }: {
  label: string; placeholder: string; options: Place[]; value: string; onChange: (value: string) => void; disabled: boolean;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <select required value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className={`${fieldClass} h-11`}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>{option.name}</option>
        ))}
      </select>
    </div>
  );
}