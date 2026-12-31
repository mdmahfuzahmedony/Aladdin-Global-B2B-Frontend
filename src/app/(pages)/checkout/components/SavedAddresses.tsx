"use client";

import { useEffect, useRef, useState } from "react";
import * as appAuth from "@/lib/auth-session";

type Place = { id: string; name: string; bn_name?: string };

type Address = {
  id: string; label: string; fullName: string; phone: string; division: string;
  district: string; upazila: string; area: string | null; address: string; isDefault: boolean;
};

export type AddressValues = {
  fullName: string;
  phone: string;
  divisionId: string;
  districtId: string;
  upazilaId: string;
  fullAddress: string;
};

const EMPTY: AddressValues = { fullName: "", phone: "", divisionId: "", districtId: "", upazilaId: "", fullAddress: "" };

export default function SavedAddresses({
  divisions,
  districts,
  upazilas,
  onSelect,
}: {
  divisions: Place[];
  districts: Place[];
  upazilas: Place[];
  onSelect: (values: AddressValues) => void;
}) {
  const [items, setItems] = useState<Address[]>([]);
  const [selected, setSelected] = useState("");
  const applied = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data: { session } } = await appAuth.getAuthSession();
      if (!session?.access_token) return;

      const base = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
      const response = await fetch(`${base}/api/customers/addresses`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || "Address load failed");
      if (!cancelled) setItems(result.data);
    }

    load().catch((error) => console.error("SAVED ADDRESS LOAD ERROR:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  // সেভ করা মান id অথবা নাম, দুটোই হতে পারে
  const idOf = (list: Place[], value: string) =>
    list.find((p) => [p.id, p.name, p.bn_name].includes(value))?.id ?? "";

  const choose = (item: Address) => {
    setSelected(item.id);
    onSelect({
      fullName: item.fullName,
      phone: item.phone,
      divisionId: idOf(divisions, item.division),
      districtId: idOf(districts, item.district),
      upazilaId: idOf(upazilas, item.upazila),
      fullAddress: [item.address, item.area].filter(Boolean).join(", "),
    });
  };

  const ready = items.length > 0 && divisions.length > 0 && districts.length > 0 && upazilas.length > 0;

  // প্রথমবার default ঠিকানা নিজে থেকে বসবে
  useEffect(() => {
    if (!ready || applied.current) return;
    applied.current = true;
    choose(items.find((item) => item.isDefault) ?? items[0]);
  });

  if (!items.length) return null;

  const card = (active: boolean) =>
    `w-full rounded-xl border p-3 text-left text-sm transition ${active ? "border-amber-500 bg-amber-50 ring-2 ring-amber-100" : "border-slate-200 bg-white hover:border-amber-300"}`;

  return (
    <div className="mb-5">
      <p className="mb-2 text-sm font-semibold text-slate-700">সেভ করা ঠিকানা</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => choose(item)} className={card(selected === item.id)}>
            <span className="block font-bold text-[#12233f]">
              {item.fullName} · {item.label === "OFFICE" ? "অফিস" : "বাসা"}
              {item.isDefault ? " (ডিফল্ট)" : ""}
            </span>
            <span className="block text-slate-600">{item.phone}</span>
            <span className="block text-slate-500">{item.address}</span>
          </button>
        ))}
        <button type="button" aria-pressed={selected === "new"} onClick={() => { setSelected("new"); onSelect(EMPTY); }} className={card(selected === "new")}>
          + নতুন ঠিকানা লিখুন
        </button>
      </div>
    </div>
  );
}