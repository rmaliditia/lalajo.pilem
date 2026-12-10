import Link from 'next/link';
import { Star, ArrowUpRight, Sparkles } from 'lucide-react';

export default async function HalamanEksplorasi() {
  const res = await fetch('https://api.tvmaze.com/shows?page=0', {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Gagal mengambil katalog tayangan dari API publik TVMaze.');
  }

  const semuaTayangan = await res.json();
  const daftarTayangan = semuaTayangan.slice(0, 12);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#e8b05c]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Rekomendasi Publik (Server Component)</span>
          </div>
          <p className="mt-0.5 text-xs text-[#b5a392]">
            Data diambil langsung di server dari TVMaze Public API tanpa API Key.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-full border border-[#d6bfa6]/20 bg-[#35291f] px-3.5 py-1.5 text-xs font-medium text-[#f6efe8] transition hover:bg-[#433428]"
        >
          Kembali ke Katalog Saya
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {daftarTayangan.map((item) => (
          <Link
            key={item.id}
            href={`/eksplorasi/${item.id}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#d6bfa6]/15 bg-[#1b140f] transition hover:border-[#e8b05c]/60"
          >
            {item.image?.medium ? (
              <img
                src={item.image.medium}
                alt={item.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#9e8d7c]">
                Tanpa Poster
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#16100c] via-[#16100c]/25 to-transparent" />

            <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#19130e]/80 text-[#f6efe8] backdrop-blur-md transition group-hover:bg-[#f6efe8] group-hover:text-[#19130f]">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>

            <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-1">
              <p className="truncate text-[10px] font-medium text-[#c4b3a1]">
                {item.genres?.[0] || 'Serial'} · {item.premiered?.slice(0, 4) || '-'}
              </p>
              <h2 className="line-clamp-1 text-xs font-semibold text-[#f6efe8]">
                {item.name}
              </h2>
              <div className="flex items-center gap-1 text-[11px] font-medium text-[#e8b05c]">
                <Star className="h-3 w-3 fill-[#e8b05c]" />
                <span>{item.rating?.average ?? 'N/A'}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}