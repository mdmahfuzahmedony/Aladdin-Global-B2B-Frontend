"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import * as appAuth from "@/lib/auth-session";
import type { BillingFormData, Place } from "./CustomerBilling";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

// Checkout-এর SavedAddresses এই একই route থেকে ঠিকানা পড়ে।
// backend-এর route বদলালে শুধু এই এক লাইন বদলাতে হবে।
const ADDRESSES_URL = `${API_BASE}/api/customers/addresses`;

const PHONE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

export type SavedAddressesProps = {
  divisions: Place[];
  districts: Place[];
  upazilas: Place[];
  onSelect: (values: Partial<BillingFormData>) => void;
};

type Address = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  area: string | null;
  address: string;
  isDefault: boolean;
};

type AddressLabel = "HOME" | "OFFICE" | "OTHER";

type FormState = {
  label: AddressLabel;
  fullName: string;
  phone: string;
  divisionId: string;
  districtId: string;
  upazilaId: string;
  area: string;
  address: string;
  isDefault: boolean;
};

const EMPTY_FORM: FormState = {
  label: "HOME",
  fullName: "",
  phone: "",
  divisionId: "",
  districtId: "",
  upazilaId: "",
  area: "",
  address: "",
  isDefault: false,
};

function normalize(value?: string | null) {
  return (value || "").trim().toLocaleLowerCase();
}

// সেভ করা মান id অথবা নাম (ইংরেজি/বাংলা), যেকোনোটা হতে পারে
function findPlace(list: Place[], saved: string) {
  const value = normalize(saved);
  if (!value) return undefined;

  return list.find((item) =>
    [String(item.id), item.name, item.bn_name].some(
      (candidate) => normalize(candidate) === value,
    ),
  );
}

function displayName(item: Place) {
  return item.bn_name ? `${item.bn_name} (${item.name})` : item.name;
}

function normalizeLabel(label?: string | null): AddressLabel {
  const value = (label || "").trim().toUpperCase();
  if (value === "OFFICE") return "OFFICE";
  if (value === "OTHER") return "OTHER";
  return "HOME";
}

function labelText(label: string) {
  const normalized = normalizeLabel(label);
  if (normalized === "OFFICE") return "অফিস";
  if (normalized === "OTHER") return "অন্যান্য";
  return "বাসা";
}

function toBillingAddressType(label?: string | null): BillingFormData["addressType"] {
  const normalized = normalizeLabel(label);
  if (normalized === "OFFICE") return "Office";
  if (normalized === "OTHER") return "Other";
  return "Home";
}

async function request(
  url: string,
  init: { method?: string; body?: string; headers?: Record<string, string> } = {},
) {
  const {
    data: { session },
    error,
  } = await appAuth.getAuthSession();

  if (error) throw error;
  if (!session?.access_token) {
    throw new Error("তুমি লগইন করা নেই। প্রথমে লগইন করো।");
  }

  const headers: Record<string, string> = {
    ...(init.headers || {}),
    Authorization: `Bearer ${session.access_token}`,
  };
  if (init.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    method: init.method,
    body: init.body,
    headers,
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    throw new Error("সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করো।");
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(
      payload?.message ||
        payload?.error ||
        `অনুরোধ ব্যর্থ হয়েছে (${response.status})`,
    );
  }

  return payload;
}

export default function SavedAddresses({
  divisions: propDivisions,
  districts: propDistricts,
  upazilas: propUpazilas,
  onSelect,
}: SavedAddressesProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [locationError, setLocationError] = useState("");

  const [fallbackDivisions, setFallbackDivisions] = useState<Place[]>([]);
  const [fallbackDistricts, setFallbackDistricts] = useState<Place[]>([]);
  const [fallbackUpazilas, setFallbackUpazilas] = useState<Place[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);
  const hasAutoSelectedRef = useRef(false);
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const divisions = propDivisions.length > 0 ? propDivisions : fallbackDivisions;
  const districts = propDistricts.length > 0 ? propDistricts : fallbackDistricts;
  const upazilas = propUpazilas.length > 0 ? propUpazilas : fallbackUpazilas;

  const locationsReady =
    divisions.length > 0 && districts.length > 0 && upazilas.length > 0;

  const applyAddressToBilling = useCallback(
    (item: Address) => {
      const division = findPlace(divisions, item.division);
      const divisionId = division ? String(division.id) : "";

      const district = findPlace(
        districts.filter((entry) => String(entry.division_id) === divisionId),
        item.district,
      );
      const districtId = district ? String(district.id) : "";

      const upazila = findPlace(
        upazilas.filter((entry) => String(entry.district_id) === districtId),
        item.upazila,
      );

      onSelect({
        fullName: item.fullName,
        phone: item.phone,
        divisionId,
        districtId,
        upazilaId: upazila ? String(upazila.id) : "",
        area: item.area || "",
        fullAddress: item.address || item.area || "",
        addressType: toBillingAddressType(item.label),
      });
    },
    [divisions, districts, upazilas, onSelect],
  );

  const applyAddressRef = useRef(applyAddressToBilling);
  useEffect(() => {
    applyAddressRef.current = applyAddressToBilling;
  }, [applyAddressToBilling]);

  const loadAddresses = useCallback(async () => {
    try {
      setLoadError("");
      const payload = await request(ADDRESSES_URL);
      const list: Address[] = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];

      // ডিফল্ট ঠিকানা সবার আগে
      const sorted = [...list].sort(
        (a, b) => Number(b.isDefault) - Number(a.isDefault),
      );
      setAddresses(sorted);
    } catch (error) {
      console.error("Load Addresses Error:", error);
      setLoadError(
        error instanceof Error
          ? error.message
          : "ঠিকানা লোড করতে সমস্যা হয়েছে।",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  useEffect(() => {
    if (loading || !locationsReady || addresses.length === 0) return;

    if (!hasAutoSelectedRef.current) {
      const initial =
        addresses.find((item) => item.isDefault) || addresses[0];
      hasAutoSelectedRef.current = true;
      setSelectedId(initial.id);
      applyAddressRef.current(initial);
      return;
    }

    const current = selectedIdRef.current
      ? addresses.find((item) => item.id === selectedIdRef.current)
      : undefined;
    if (current) {
      applyAddressRef.current(current);
      return;
    }

    const fallback =
      addresses.find((item) => item.isDefault) || addresses[0];
    setSelectedId(fallback.id);
    applyAddressRef.current(fallback);
  }, [addresses, loading, locationsReady]);

  useEffect(() => {
    if (
      propDivisions.length > 0 &&
      propDistricts.length > 0 &&
      propUpazilas.length > 0
    ) {
      return;
    }

    let cancelled = false;

    async function loadLocations() {
      try {
        setLocationError("");
        const responses = await Promise.all(
          ["divisions", "districts", "upazilas"].map((name) =>
            fetch(`/Data/${name}.json`, { cache: "no-store" }),
          ),
        );

        if (responses.some((response) => !response.ok)) {
          throw new Error(
            "এলাকার তথ্য (JSON) লোড হয়নি। public/Data ফোল্ডার চেক করো।",
          );
        }

        const [divisionData, districtData, upazilaData] = await Promise.all(
          responses.map((response) => response.json()),
        );

        if (
          !Array.isArray(divisionData) ||
          !Array.isArray(districtData) ||
          !Array.isArray(upazilaData)
        ) {
          throw new Error("এলাকার JSON ফাইলের ফরম্যাট সঠিক নয়।");
        }

        if (cancelled) return;
        setFallbackDivisions(divisionData);
        setFallbackDistricts(districtData);
        setFallbackUpazilas(upazilaData);
      } catch (error) {
        console.error("Load Locations Error:", error);
        if (!cancelled) {
          setLocationError(
            error instanceof Error
              ? error.message
              : "এলাকার তথ্য লোড করতে সমস্যা হয়েছে।",
          );
        }
      }
    }

    void loadLocations();
    return () => {
      cancelled = true;
    };
  }, [propDivisions.length, propDistricts.length, propUpazilas.length]);

  useEffect(() => {
    if (formOpen) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [formOpen, editingId]);

  const filteredDistricts = useMemo(
    () =>
      districts.filter(
        (item) => String(item.division_id) === form.divisionId,
      ),
    [districts, form.divisionId],
  );

  const filteredUpazilas = useMemo(
    () =>
      upazilas.filter((item) => String(item.district_id) === form.districtId),
    [upazilas, form.districtId],
  );

  const editingAddress = addresses.find((item) => item.id === editingId);

  function update(values: Partial<FormState>) {
    setForm((current) => ({ ...current, ...values }));
  }

  function openAddForm() {
    setForm({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setEditingId(null);
    setConfirmDeleteId(null);
    setFormOpen(true);
  }

  function openEditForm(item: Address) {
    const division = findPlace(divisions, item.division);
    const divisionId = division ? String(division.id) : "";

    const district = findPlace(
      districts.filter((entry) => String(entry.division_id) === divisionId),
      item.district,
    );
    const districtId = district ? String(district.id) : "";

    const upazila = findPlace(
      upazilas.filter((entry) => String(entry.district_id) === districtId),
      item.upazila,
    );

    setForm({
      label: normalizeLabel(item.label),
      fullName: item.fullName,
      phone: item.phone,
      divisionId,
      districtId,
      upazilaId: upazila ? String(upazila.id) : "",
      area: item.area || "",
      address: item.address,
      isDefault: item.isDefault,
    });
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const division = divisions.find(
      (item) => String(item.id) === form.divisionId,
    );
    const district = districts.find(
      (item) => String(item.id) === form.districtId,
    );
    const upazila = upazilas.find(
      (item) => String(item.id) === form.upazilaId,
    );
    const phone = form.phone.replace(/[\s-]/g, "");

    if (
      !form.fullName.trim() ||
      !phone ||
      !division ||
      !district ||
      !upazila ||
      !form.address.trim()
    ) {
      toast.warning(
        "নাম, ফোন নম্বর, বিভাগ, জেলা, উপজেলা ও সম্পূর্ণ ঠিকানা পূরণ করো।",
      );
      return;
    }

    if (!PHONE_PATTERN.test(phone)) {
      toast.warning("সঠিক মোবাইল নম্বর দাও (যেমন: 01XXXXXXXXX)।");
      return;
    }

    const body = {
      label: form.label,
      fullName: form.fullName.trim(),
      phone,
      division: division.name,
      district: district.name,
      upazila: upazila.name,
      area: form.area.trim(),
      address: form.address.trim(),
      isDefault: form.isDefault,
    };

    try {
      setSaving(true);

      await request(
        editingId ? `${ADDRESSES_URL}/${editingId}` : ADDRESSES_URL,
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(body),
        },
      );

      toast.success(
        editingId
          ? "ঠিকানা আপডেট করা হয়েছে।"
          : "নতুন ঠিকানা সংরক্ষণ করা হয়েছে।",
      );
      closeForm();
      await loadAddresses();
    } catch (error) {
      console.error("Save Address Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "ঠিকানা সংরক্ষণ করতে সমস্যা হয়েছে।",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSetDefault(item: Address) {
    if (busyId) return;
    try {
      setBusyId(item.id);

      await request(`${ADDRESSES_URL}/${item.id}/default`, {
        method: "PATCH",
      });

      toast.success("ডিফল্ট ঠিকানা বদলানো হয়েছে।");
      await loadAddresses();
    } catch (error) {
      console.error("Set Default Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "ডিফল্ট ঠিকানা বদলাতে সমস্যা হয়েছে।",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: Address) {
    if (busyId) return;
    try {
      setBusyId(item.id);

      await request(`${ADDRESSES_URL}/${item.id}`, { method: "DELETE" });

      toast.success("ঠিকানা ডিলিট করা হয়েছে।");
      setConfirmDeleteId(null);
      if (selectedId === item.id) setSelectedId(null);
      if (editingId === item.id) closeForm();
      await loadAddresses();
    } catch (error) {
      console.error("Delete Address Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "ঠিকানা ডিলিট করতে সমস্যা হয়েছে।",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mb-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#12233F]">
            সেভ করা ঠিকানা
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            যেকোনো ঠিকানায় ক্লিক করলে ওই ঠিকানায় ডেলিভারি হবে।
          </p>
        </div>

        {!formOpen && (
          <button
            type="button"
            onClick={openAddForm}
            disabled={!locationsReady}
            className="flex items-center gap-1.5 rounded-xl bg-[#12233F] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            নতুন ঠিকানা যোগ করো
          </button>
        )}
      </div>

      {locationError && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {locationError}
        </div>
      )}

      {formOpen && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-5"
        >
          <h4 className="mb-4 font-semibold text-[#12233F]">
            {editingId ? "ঠিকানা এডিট করো" : "নতুন ঠিকানা"}
          </h4>

          <div className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="ঠিকানার ধরন"
              value={form.label}
              onChange={(value) => update({ label: normalizeLabel(value) })}
              options={[
                { id: "HOME", label: "বাসা" },
                { id: "OFFICE", label: "অফিস" },
                { id: "OTHER", label: "অন্যান্য" },
              ]}
              placeholder="ধরন বেছে নাও"
              allowEmpty={false}
            />

            <InputField
              label="প্রাপকের নাম"
              value={form.fullName}
              onChange={(fullName) => update({ fullName })}
              placeholder="যার নামে ডেলিভারি হবে"
            />

            <InputField
              label="ফোন নম্বর"
              type="tel"
              value={form.phone}
              onChange={(phone) => update({ phone })}
              placeholder="01XXXXXXXXX"
            />

            <SelectField
              label="বিভাগ"
              value={form.divisionId}
              onChange={(divisionId) =>
                update({ divisionId, districtId: "", upazilaId: "" })
              }
              options={divisions.map((item) => ({
                id: String(item.id),
                label: displayName(item),
              }))}
              placeholder="বিভাগ নির্বাচন করো"
            />

            <SelectField
              label="জেলা"
              value={form.districtId}
              onChange={(districtId) => update({ districtId, upazilaId: "" })}
              disabled={!form.divisionId}
              options={filteredDistricts.map((item) => ({
                id: String(item.id),
                label: displayName(item),
              }))}
              placeholder="জেলা নির্বাচন করো"
            />

            <SelectField
              label="উপজেলা"
              value={form.upazilaId}
              onChange={(upazilaId) => update({ upazilaId })}
              disabled={!form.districtId}
              options={filteredUpazilas.map((item) => ({
                id: String(item.id),
                label: displayName(item),
              }))}
              placeholder="উপজেলা নির্বাচন করো"
            />

            <InputField
              label="এলাকা"
              value={form.area}
              onChange={(area) => update({ area })}
              placeholder="তোমার এলাকার নাম"
            />

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                সম্পূর্ণ ঠিকানা
              </label>
              <textarea
                value={form.address}
                onChange={(event) => update({ address: event.target.value })}
                rows={3}
                placeholder="বাড়ি, রাস্তা, গ্রাম, ল্যান্ডমার্ক..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
              />
            </div>
          </div>

          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={form.isDefault}
              disabled={Boolean(editingAddress?.isDefault)}
              onChange={(event) => update({ isDefault: event.target.checked })}
              className="h-4 w-4 accent-[#12233F]"
            />
            এটাকে ডিফল্ট ঠিকানা করো
          </label>

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              বাতিল
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-[#12233F] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1a3155] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving
                ? "সংরক্ষণ হচ্ছে..."
                : editingId
                  ? "ঠিকানা আপডেট করো"
                  : "ঠিকানা সংরক্ষণ করো"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-6 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          ঠিকানা লোড হচ্ছে...
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadAddresses();
            }}
            className="mt-2 font-medium underline"
          >
            আবার চেষ্টা করো
          </button>
        </div>
      ) : addresses.length === 0 ? (
        !formOpen && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
            <MapPin className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-sm text-slate-500">
              এখনো কোনো ঠিকানা সেভ করা নেই। উপরের বাটন দিয়ে প্রথম ঠিকানা
              যোগ করো।
            </p>
          </div>
        )
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {addresses.map((item) => {
            const busy = busyId === item.id;
            const confirming = confirmDeleteId === item.id;
            const isSelected = selectedId === item.id;

            return (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  applyAddressToBilling(item);
                }}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  isSelected
                    ? "border-[#12233F] bg-slate-50 ring-2 ring-[#12233F]/15"
                    : item.isDefault
                      ? "border-amber-400 bg-amber-50/40"
                      : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {labelText(item.label)}
                  </span>

                  {item.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ডিফল্ট
                    </span>
                  )}

                  {isSelected && (
                    <span className="rounded-full bg-[#12233F] px-2.5 py-0.5 text-xs font-semibold text-white">
                      নির্বাচিত
                    </span>
                  )}
                </div>

                <p className="font-semibold text-[#12233F]">{item.fullName}</p>
                {item.phone?.trim() ? (
                  <p className="text-sm text-slate-600">{item.phone}</p>
                ) : (
                  <p className="mt-0.5 text-xs font-medium text-red-600">
                    ফোন নম্বর নেই — অর্ডার করতে এডিট করে নম্বর দাও
                  </p>
                )}

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {[item.address, item.area].filter(Boolean).join(", ")}
                </p>
                <p className="text-sm text-slate-500">
                  {[item.upazila, item.district, item.division]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {confirming ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 rounded-lg bg-red-50 p-3"
                  >
                    <p className="text-sm font-medium text-red-700">
                      এই ঠিকানা ডিলিট করতে চাও?
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        disabled={busy || Boolean(busyId)}
                        className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        {busy ? "ডিলিট হচ্ছে..." : "হ্যাঁ, ডিলিট করো"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={busy || Boolean(busyId)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        বাতিল
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 flex flex-wrap gap-2"
                  >
                    {!item.isDefault && (
                      <button
                        type="button"
                        onClick={() => void handleSetDefault(item)}
                        disabled={Boolean(busyId)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        ডিফল্ট করো
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      disabled={Boolean(busyId) || !locationsReady}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      এডিট
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      disabled={Boolean(busyId)}
                      className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ডিলিট
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419]"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  allowEmpty = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  allowEmpty?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D6A419] focus:ring-1 focus:ring-[#D6A419] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        {allowEmpty && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}