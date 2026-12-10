"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorEksplorasi({ error, reset }) {
  return (
    <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 text-center">
      <AlertCircle className="mx-auto h-7 w-7 text-red-300" />
      <h2 className="mt-2 text-sm font-semibold text-red-100">
        Gagal Memuat Katalog Publik
      </h2>
      <p className="mt-1 text-xs text-red-200/80">{error.message}</p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#f6efe8] px-4 py-1.5 text-xs font-semibold text-[#19130f] transition hover:bg-white"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Coba Muat Ulang</span>
      </button>
    </div>
  );
}
