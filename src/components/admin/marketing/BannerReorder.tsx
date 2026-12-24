"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { toast } from "react-toastify";

type Item = { id: string; name: string; image: string; placement: string };

type Props = {
  banners: Item[];
  getAccessToken: () => Promise<string>;
  onSaved: () => Promise<void>;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function BannerReorder({
  banners,
  getAccessToken,
  onSaved,
}: Props) {
  const [placement, setPlacement] = useState("HOMEPAGE_HERO");
  const [draft, setDraft] = useState<Item[] | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const placements = [
    "TOP_BANNER",
    "HOMEPAGE_HERO",
    "FLASH_SALE",
    "NEW_ARRIVALS",
    "BEST_SELLERS",
    "FEATURED_PRODUCTS",
    "TOP_RATED_PRODUCTS",
  ];

  const items = draft ?? banners.filter((b) => b.placement === placement);

  const move = (from: number, to: number) => {
    if (saving || from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDraft(next);
  };

  const save = async () => {
    try {
      setSaving(true);
      const token = await getAccessToken();
      const response = await fetch(`${API_URL}/api/banners/reorder`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: items.map((b) => b.id) }),
      });
      if (!response.ok) throw new Error("Serial সেভ করা যায়নি।");

      await onSaved();
      setDraft(null);
      toast.success("Banner serial সেভ হয়েছে!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Serial সেভ করা যায়নি।",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#12233F]">Banner Serial</h2>
          <p className="text-sm text-slate-500">
            Drag করে সাজান, তারপর Save Order চাপুন।
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={placement}
            disabled={saving}
            onChange={(e) => {
              setPlacement(e.target.value);
              setDraft(null);
            }}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            {placements.map((p) => (
              <option key={p} value={p}>
                {p.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={save}
            disabled={!draft || saving}
            className="rounded-lg bg-amber-500 px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Order"}
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          এই section-এ কোনো banner নেই।
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((banner, index) => (
            <li
              key={banner.id}
              draggable={!saving}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", banner.id);
                setDragIndex(index);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null) move(dragIndex, index);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`flex cursor-grab items-center gap-3 rounded-xl border p-2 ${
                dragIndex === index
                  ? "border-amber-400 bg-amber-50 opacity-60"
                  : "border-slate-200 bg-white"
              }`}
            >
              <GripVertical size={18} className="shrink-0 text-slate-400" />
              <span className="w-6 text-sm font-bold text-[#12233F]">
                {index + 1}
              </span>
              <img
                src={banner.image}
                alt={banner.name}
                draggable={false}
                className="h-12 w-28 shrink-0 rounded-lg object-cover"
              />
              <span className="min-w-0 flex-1 truncate text-sm">
                {banner.name}
              </span>
              <button
                type="button"
                onClick={() => move(index, index - 1)}
                disabled={index === 0 || saving}
                aria-label="Move up"
                className="rounded-lg border p-1.5 disabled:opacity-30"
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                onClick={() => move(index, index + 1)}
                disabled={index === items.length - 1 || saving}
                aria-label="Move down"
                className="rounded-lg border p-1.5 disabled:opacity-30"
              >
                <ArrowDown size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}