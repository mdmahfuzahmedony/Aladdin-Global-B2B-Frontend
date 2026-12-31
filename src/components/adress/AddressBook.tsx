"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { MapPin, Plus, Pencil, Trash2 } from "lucide-react";
import * as appAuth from "@/lib/auth-session";
import { useLanguage } from "@/context/LanguageContext";

const API = `${(process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "")}/api/customers/addresses`;

type Place = { id: string; name: string; bn_name?: string; division_id?: string; district_id?: string };
type Address = {
  id: string; label: string; fullName: string; phone: string; division: string;
  district: string; upazila: string; area: string | null; address: string; isDefault: boolean;
};

const EMPTY = { label: "HOME", fullName: "", phone: "", division: "", district: "", upazila: "", area: "", address: "" };
const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#D6A419] disabled:bg-slate-100";

async function api(path = "", method = "GET", body?: object) {
  const { data: { session } } = await appAuth.getAuthSession();
  if (!session?.access_token) throw new Error("Please login again / আবার login করুন।");

  const response = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || result?.message || "Request failed");
  return result.data;
}

export default function AddressBook() {
  const { language } = useLanguage();
  const tr = (bn: string, en: string) => (language === "bn" ? bn : en);

  const [items, setItems] = useState<Address[]>([]);
  const [places, setPlaces] = useState<{ divisions: Place[]; districts: Place[]; upazilas: Place[] }>({ divisions: [], districts: [], upazilas: [] });
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null); // null = বন্ধ, "new" = নতুন
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      setItems(await api());
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    run(async () => {
      const load = async (name: string) => {
        const json = await (await fetch(`/Data/${name}.json`)).json();
        return (Array.isArray(json) ? json : json.data) as Place[];
      };
      const [divisions, districts, upazilas] = await Promise.all(["divisions", "districts", "upazilas"].map(load));
      setPlaces({ divisions, districts, upazilas });
    });
  }, [run]);

  const set = (key: keyof typeof EMPTY, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const nameOf = (list: Place[], id: string) => list.find((p) => String(p.id) === id)?.name || id;

  const open = (item?: Address) => {
    setError("");
    // পুরোনো ঠিকানায় id-র বদলে নাম থাকতে পারে
    const idOf = (list: Place[], value: string) =>
      String(list.find((p) => [String(p.id), p.name, p.bn_name].includes(value))?.id ?? "");
    setForm(
      item
        ? {
            ...item,
            area: item.area || "",
            division: idOf(places.divisions, item.division),
            district: idOf(places.districts, item.district),
            upazila: idOf(places.upazilas, item.upazila),
          }
        : EMPTY,
    );
    setEditing(item ? item.id : "new");
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await run(() => (editing === "new" ? api("", "POST", form) : api(`/${editing}`, "PUT", form)));
    if (ok) setEditing(null);
  };

  const select = (key: "division" | "district" | "upazila", label: string, options: Place[], reset: Partial<typeof EMPTY> = {}) => (
    <select required value={form[key]} disabled={!options.length} onChange={(e) => setForm((f) => ({ ...f, ...reset, [key]: e.target.value }))} className={field}>
      <option value="">{label}</option>
      {options.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
    </select>
  );

  const input = (key: keyof typeof EMPTY, placeholder: string, required = true) => (
    <input required={required} value={form[key]} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} aria-label={placeholder} className={field} />
  );

  return (
    <section className="text-[#12233F]">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{tr("আমার ঠিকানা", "My Addresses")}</h2>
        {editing === null && items.length < 10 && (
          <button type="button" onClick={() => open()} className="flex items-center gap-2 rounded-xl bg-[#12233F] px-4 py-2.5 text-sm font-bold text-white">
            <Plus size={16} />{tr("নতুন ঠিকানা", "Add address")}
          </button>
        )}
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {editing !== null ? (
        <form onSubmit={save} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          {input("fullName", tr("পুরো নাম", "Full name"))}
          {input("phone", tr("মোবাইল নম্বর", "Mobile number"))}
          {select("division", tr("বিভাগ", "Division"), places.divisions, { district: "", upazila: "" })}
          {select("district", tr("জেলা", "District"), places.districts.filter((p) => String(p.division_id) === form.division), { upazila: "" })}
          {select("upazila", tr("উপজেলা", "Upazila"), places.upazilas.filter((p) => String(p.district_id) === form.district))}
          {input("area", tr("এলাকা (ঐচ্ছিক)", "Area (optional)"), false)}
          <div className="sm:col-span-2">{input("address", tr("বাড়ি, রাস্তা, landmark", "House, road, landmark"))}</div>

          <div className="flex gap-2 sm:col-span-2">
            {["HOME", "OFFICE"].map((label) => (
              <button key={label} type="button" onClick={() => set("label", label)} aria-pressed={form.label === label} className={`rounded-full border px-4 py-2 text-xs font-bold ${form.label === label ? "border-[#D6A419] bg-amber-50" : "border-slate-200"}`}>
                {label === "HOME" ? tr("বাসা", "Home") : tr("অফিস", "Office")}
              </button>
            ))}
          </div>

          <button type="submit" disabled={busy} className="rounded-xl bg-[#D6A419] py-3 text-sm font-bold disabled:opacity-60">{busy ? tr("সেভ হচ্ছে...", "Saving...") : tr("সেভ করুন", "Save")}</button>
          <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-slate-300 py-3 text-sm font-bold">{tr("বাতিল", "Cancel")}</button>
        </form>
      ) : (
        <div className="space-y-3">
          {!busy && !items.length && <p className="py-10 text-center text-sm text-slate-500">{tr("এখনো কোনো ঠিকানা নেই।", "No address yet.")}</p>}

          {items.map((item) => (
            <div key={item.id} className={`rounded-2xl border bg-white p-4 ${item.isDefault ? "border-[#D6A419]" : "border-slate-200"}`}>
              <div className="flex flex-wrap items-center gap-2 font-bold">
                <MapPin size={16} className="text-[#D6A419]" />{item.fullName}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]">{item.label === "OFFICE" ? tr("অফিস", "Office") : tr("বাসা", "Home")}</span>
                {item.isDefault && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px]">{tr("ডিফল্ট", "Default")}</span>}
              </div>
              <p className="mt-1 text-sm text-slate-600">{item.phone}</p>
              <p className="text-sm text-slate-600">
                {[item.address, item.area, nameOf(places.upazilas, item.upazila), nameOf(places.districts, item.district), nameOf(places.divisions, item.division)].filter(Boolean).join(", ")}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold">
                <button type="button" disabled={busy} onClick={() => open(item)} className="flex items-center gap-1"><Pencil size={13} />{tr("সম্পাদনা", "Edit")}</button>
                <button type="button" disabled={busy} onClick={() => window.confirm(tr("ঠিকানাটি মুছবেন?", "Delete this address?")) && run(() => api(`/${item.id}`, "DELETE"))} className="flex items-center gap-1 text-red-600"><Trash2 size={13} />{tr("মুছুন", "Delete")}</button>
                {!item.isDefault && <button type="button" disabled={busy} onClick={() => run(() => api(`/${item.id}/default`, "PATCH"))} className="text-amber-700">{tr("ডিফল্ট করুন", "Set as default")}</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}