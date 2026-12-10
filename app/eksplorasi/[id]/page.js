import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star, Calendar, Clock, Languages } from "lucide-react";

export default async function DetailTayanganPublik({ params }) {
  const { id } = await params;

  const res = await fetch(`https://api.tvmaze.com/shows/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    notFound();
  }

  const show = await res.json();
  const sinopsisBersih = (show.summary || "Tidak ada ringkasan.")
    .replace(/<[^>]+>/g, "")
    .trim();

  return (
    <section className="space-y-4">
      <Link
        href="/eksplorasi"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#d6bfa6]/20 bg-[#35291f] px-3.5 py-1.5 text-xs font-medium text-[#f6efe8] transition hover:bg-[#433428]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Kembali ke Eksplorasi</span>
      </Link>

      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#d6bfa6]/15 bg-[#2e231b]/85 p-4 sm:p-6 md:grid-cols-[240px_1fr]">
        <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#d6bfa6]/15 bg-[#1b140f]">
          {show.image?.original || show.image?.medium ? (
            <img
              src={show.image.original || show.image.medium}
              alt={show.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#9e8d7c]">
              Poster Tidak Tersedia
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(show.genres || []).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-[#d6bfa6]/20 bg-[#3a2c21] px-2.5 py-0.5 text-[11px] font-medium text-[#e6d9cc]"
                >
                  {g}
                </span>
              ))}
            </div>
            <h1 className="mt-2 text-lg font-semibold text-[#f6efe8] sm:text-xl">
              {show.name}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#36291f]/80 p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#9e8d7c]">
                <Star className="h-3 w-3 text-[#e8b05c]" /> Rating
              </span>
              <p className="mt-1 text-xs font-semibold text-[#f6efe8]">
                {show.rating?.average ?? "N/A"} / 10
              </p>
            </div>
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#36291f]/80 p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#9e8d7c]">
                <Calendar className="h-3 w-3" /> Rilis
              </span>
              <p className="mt-1 text-xs font-semibold text-[#f6efe8]">
                {show.premiered || "-"}
              </p>
            </div>
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#36291f]/80 p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#9e8d7c]">
                <Clock className="h-3 w-3" /> Durasi
              </span>
              <p className="mt-1 text-xs font-semibold text-[#f6efe8]">
                {show.runtime ? `${show.runtime} mnt` : "-"}
              </p>
            </div>
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#36291f]/80 p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#9e8d7c]">
                <Languages className="h-3 w-3" /> Bahasa
              </span>
              <p className="mt-1 text-xs font-semibold text-[#f6efe8]">
                {show.language || "-"}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xs font-semibold text-[#e6d9cc]">Sinopsis</h2>
            <p className="text-xs leading-relaxed text-[#b5a392]">
              {sinopsisBersih}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
