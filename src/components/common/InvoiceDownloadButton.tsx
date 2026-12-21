"use client";

import { useState } from "react";
import { FileDown, LoaderCircle } from "lucide-react";
import * as appAuth from "@/lib/auth-session";

type InvoiceDownloadButtonProps = {
  orderId: string;
  orderNumber?: string | null;
  status?: string | null;
};

// The server does not issue an invoice for these orders.
const NO_INVOICE_STATUSES = ["CANCELLED", "CANCELED", "RETURNED", "REFUNDED"];

export default function InvoiceDownloadButton({
  orderId,
  orderNumber,
  status,
}: InvoiceDownloadButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const blocked = NO_INVOICE_STATUSES.includes((status || "").toUpperCase());

  const handleDownload = async () => {
    if (!orderId || loading || blocked) return;

    setLoading(true);
    setError("");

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

      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiBaseUrl) {
        throw new Error("API URL কনফিগার করা নেই।");
      }

      const response = await fetch(
        `${apiBaseUrl}/api/vendor/orders/${encodeURIComponent(orderId)}/invoice`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;

        throw new Error(
          data?.message || `Invoice ডাউনলোড করা যায়নি (${response.status})`,
        );
      }

      const blob = await response.blob();
      const safeName = String(orderNumber || orderId).replace(
        /[^A-Za-z0-9_-]+/g,
        "_",
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Invoice-${safeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invoice ডাউনলোড করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading || blocked}
        title={
          blocked
            ? "বাতিল বা ফেরত হওয়া অর্ডারের invoice দেওয়া হয় না"
            : "Invoice PDF ডাউনলোড করুন"
        }
        className="inline-flex items-center gap-2 rounded-xl bg-[#FFC400] px-4 py-2.5 text-sm font-bold text-[#12233F] shadow-sm transition hover:bg-[#e6b000] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <FileDown size={16} />
        )}
        {loading ? "তৈরি হচ্ছে..." : "Download Invoice"}
      </button>

      {error && (
        <p role="alert" className="max-w-[260px] text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}