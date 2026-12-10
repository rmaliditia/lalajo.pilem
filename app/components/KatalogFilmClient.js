"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Star,
  Calendar,
  Languages,
  Clock,
  CheckCircle2,
  Bookmark,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Flame,
  SlidersHorizontal,
  X,
  Sparkles,
} from "lucide-react";

const GENRE_OPTIONS = [
  "Semua",
  "Drama",
  "Sci-Fi",
  "Animasi",
  "Action",
  "Thriller",
];

export default function KatalogFilmClient() {
  const [daftarFilm, setDaftarFilm] = useState([]);
  const [semuaFilmCache, setSemuaFilmCache] = useState([]);
  const [cari, setCari] = useState("");
  const [saranTerbuka, setSaranTerbuka] = useState(false);
  const [filterGenre, setFilterGenre] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("semua");

  const [selectedId, setSelectedId] = useState(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [formTambahOpen, setFormTambahOpen] = useState(false);

  // State form tambah film (POST)
  const [judulBaru, setJudulBaru] = useState("");
  const [genreBaru, setGenreBaru] = useState("Drama");
  const [tahunBaru, setTahunBaru] = useState("2025");
  const [ratingBaru, setRatingBaru] = useState("8.5");
  const [durasiBaru, setDurasiBaru] = useState("2j 05m");
  const [bahasaBaru, setBahasaBaru] = useState("Indonesia");
  const [sinopsisBaru, setSinopsisBaru] = useState("");

  // State edit rating cepat (PATCH)
  const [editRating, setEditRating] = useState("");

  const [loading, setLoading] = useState(true);
  const [pesanNotif, setPesanNotif] = useState({ tipe: "", teks: "" });
  const searchBoxRef = useRef(null);

  async function muatFilm(
    kata = cari,
    genre = filterGenre,
    status = filterStatus,
    syncCache = false,
  ) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (kata.trim()) params.set("cari", kata.trim());
      if (genre !== "Semua") params.set("genre", genre);
      if (status !== "semua") params.set("status", status);

      const res = await fetch(`/api/film?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat daftar film dari server.");
      const json = await res.json();

      setDaftarFilm(json.data);
      if (syncCache) {
        setSemuaFilmCache(json.data);
      }

      if (json.data.length > 0) {
        setSelectedId((prev) =>
          json.data.some((f) => f.id === prev) ? prev : json.data[0].id,
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setPesanNotif({ tipe: "error", teks: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatFilm("", "Semua", "semua", true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tutup custom search suggestions saat klik di luar kotak pencarian
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSaranTerbuka(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filmAktif = useMemo(() => {
    if (!daftarFilm.length) return null;
    return daftarFilm.find((f) => f.id === selectedId) || daftarFilm[0];
  }, [daftarFilm, selectedId]);

  useEffect(() => {
    if (filmAktif) {
      setEditRating(String(filmAktif.rating ?? 0));
    }
  }, [filmAktif]);

  // Daftar saran pencarian yang disesuaikan dengan gaya web
  const saranPencarian = useMemo(() => {
    const sumber = semuaFilmCache.length ? semuaFilmCache : daftarFilm;
    const q = cari.trim().toLowerCase();
    if (!q) return sumber.slice(0, 4);
    return sumber
      .filter(
        (f) =>
          f.judul.toLowerCase().includes(q) ||
          f.genre.toLowerCase().includes(q) ||
          String(f.tahun).includes(q),
      )
      .slice(0, 5);
  }, [cari, semuaFilmCache, daftarFilm]);

  function geserFilmHero(arah) {
    if (daftarFilm.length <= 1 || !filmAktif) return;
    const idx = daftarFilm.findIndex((f) => f.id === filmAktif.id);
    const nextIdx =
      arah === "next"
        ? (idx + 1) % daftarFilm.length
        : (idx - 1 + daftarFilm.length) % daftarFilm.length;
    setSelectedId(daftarFilm[nextIdx].id);
  }

  async function handleTambahFilm(e) {
    e.preventDefault();
    setPesanNotif({ tipe: "", teks: "" });

    const res = await fetch("/api/film", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: judulBaru,
        genre: genreBaru,
        tahun: Number(tahunBaru),
        rating: Number(ratingBaru),
        durasi: durasiBaru,
        bahasa: bahasaBaru,
        sinopsis:
          sinopsisBaru.trim() ||
          `Film ${genreBaru} rilisan ${tahunBaru} dalam koleksi lalajo.pilem.`,
        sudahDitonton: false,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      setPesanNotif({
        tipe: "error",
        teks: json.pesan || "Gagal menambahkan film.",
      });
      return;
    }

    setJudulBaru("");
    setSinopsisBaru("");
    setFormTambahOpen(false);
    setPesanNotif({ tipe: "sukses", teks: json.pesan });
    await muatFilm(cari, filterGenre, filterStatus, true);
    if (json.data?.id) setSelectedId(json.data.id);
  }

  async function handleToggleStatus(film) {
    const res = await fetch(`/api/film/${film.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sudahDitonton: !film.sudahDitonton }),
    });
    const json = await res.json();
    if (res.ok) {
      setPesanNotif({ tipe: "sukses", teks: json.pesan });
      muatFilm(cari, filterGenre, filterStatus, true);
    }
  }

  async function handleUpdateRating(e) {
    e.preventDefault();
    if (!filmAktif) return;
    const nilai = Number(editRating);
    const res = await fetch(`/api/film/${filmAktif.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: nilai }),
    });
    const json = await res.json();
    if (!res.ok) {
      setPesanNotif({ tipe: "error", teks: json.pesan });
      return;
    }
    setPesanNotif({ tipe: "sukses", teks: "Rating film diperbarui." });
    muatFilm(cari, filterGenre, filterStatus, true);
  }

  async function handleHapusFilm(id) {
    const res = await fetch(`/api/film/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok) {
      setMobileInspectorOpen(false);
      setPesanNotif({ tipe: "sukses", teks: json.pesan });
      muatFilm(cari, filterGenre, filterStatus, true);
    }
  }

  const totalDitonton = semuaFilmCache.filter((f) => f.sudahDitonton).length;

  // Konten Panel Detail Kanan (dipakai baik di Desktop Sidebar maupun Mobile Sheet)
  const renderInspectorContent = () => {
    if (!filmAktif) {
      return (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-[#d6bfa6]/10 bg-[#31251c]/60 p-4 text-center text-xs text-[#a69584]">
          Pilih salah satu film untuk melihat detail & mengelola statusnya.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Poster Film */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#d6bfa6]/15 bg-[#1b140f]">
          <img
            src={filmAktif.poster}
            alt={filmAktif.judul}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#19130e] via-[#19130e]/25 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <span className="inline-block rounded-md bg-[#19130e]/80 px-2 py-0.5 text-[10px] font-medium text-[#e8b05c] backdrop-blur-md">
              ID #{filmAktif.id}
            </span>
            <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-[#f6efe8]">
              {filmAktif.judul}
            </h3>
          </div>
        </div>

        {/* Released Year */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9e8d7c]">
            <Calendar className="h-3.5 w-3.5" />
            <span>Tahun Rilis</span>
          </div>
          <p className="text-xs font-semibold text-[#f6efe8]">
            {filmAktif.tahun}
          </p>
        </div>

        {/* Available Languages */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9e8d7c]">
            <Languages className="h-3.5 w-3.5" />
            <span>Bahasa Tersedia</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(filmAktif.bahasa || "English")
              .split("/")
              .map((b) => b.trim())
              .map((bahasa) => (
                <span
                  key={bahasa}
                  className="rounded-lg border border-[#d6bfa6]/15 bg-[#36291f] px-2.5 py-1 text-[11px] font-medium text-[#e6d9cc]"
                >
                  {bahasa}
                </span>
              ))}
          </div>
        </div>

        {/* Ratings & Watch Status Cards (2 kolom seperti referensi) */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9e8d7c]">
            <Star className="h-3.5 w-3.5" />
            <span>Penilaian & Status</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#35281e]/85 p-2.5">
              <span className="block text-[10px] text-[#a69584]">
                Skor Katalog
              </span>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#f6efe8]">
                <Star className="h-3.5 w-3.5 fill-[#e8b05c] text-[#e8b05c]" />
                <span>{filmAktif.rating}/10</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#d6bfa6]/15 bg-[#35281e]/85 p-2.5">
              <span className="block text-[10px] text-[#a69584]">Status</span>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#f6efe8]">
                {filmAktif.sudahDitonton ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Ditonton</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5 text-[#e8b05c]" />
                    <span>Watchlist</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Genre Pill */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9e8d7c]">
            <Clock className="h-3.5 w-3.5" />
            <span>Genre & Durasi</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-lg border border-[#d6bfa6]/15 bg-[#36291f] px-2.5 py-1 text-[11px] font-medium text-[#e6d9cc]">
              {filmAktif.genre}
            </span>
            <span className="rounded-lg border border-[#d6bfa6]/15 bg-[#36291f] px-2.5 py-1 text-[11px] font-medium text-[#c4b3a1]">
              {filmAktif.durasi || "2j 05m"}
            </span>
          </div>
        </div>

        {/* Form Ubah Rating Cepat (PATCH) */}
        <form
          onSubmit={handleUpdateRating}
          className="rounded-xl border border-[#d6bfa6]/15 bg-[#33271e]/75 p-2.5"
        >
          <label className="block text-[11px] font-medium text-[#c4b3a1]">
            Perbarui Skor (PATCH /api/film/{filmAktif.id})
          </label>
          <div className="mt-1.5 flex gap-1.5">
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={editRating}
              onChange={(e) => setEditRating(e.target.value)}
              className="w-full rounded-lg border border-[#d6bfa6]/20 bg-[#231a14] px-2.5 py-1.5 text-xs text-[#f6efe8] focus:border-[#e8b05c] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#f6efe8] px-3 py-1.5 text-xs font-semibold text-[#19130f] transition hover:bg-white"
            >
              Simpan
            </button>
          </div>
        </form>

        {/* Tombol Toggle Status & Hapus */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleToggleStatus(filmAktif)}
            className="flex-1 rounded-xl border border-[#d6bfa6]/20 bg-[#3a2c21] px-3 py-2 text-xs font-semibold text-[#f6efe8] transition hover:bg-[#493729]"
          >
            {filmAktif.sudahDitonton
              ? "Pindah ke Watchlist"
              : "Tandai Ditonton"}
          </button>
          <button
            type="button"
            onClick={() => handleHapusFilm(filmAktif.id)}
            title="Hapus film (DELETE)"
            className="flex items-center justify-center rounded-xl border border-red-400/20 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_300px]">
      {/* KOLOM TENGAH: Search, Filter, Hero Banner, Grid Film */}
      <div className="min-w-0 space-y-4">
        {/* Baris Pencarian & Tombol Tambah Film */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input + Custom Styled Suggestions */}
          <div ref={searchBoxRef} className="relative flex-1 sm:max-w-md">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSaranTerbuka(false);
                muatFilm(cari, filterGenre, filterStatus);
              }}
              className="relative flex items-center"
            >
              <input
                type="text"
                autoComplete="off"
                placeholder="Cari judul film atau genre..."
                value={cari}
                onFocus={() => setSaranTerbuka(true)}
                onChange={(e) => {
                  setCari(e.target.value);
                  setSaranTerbuka(true);
                }}
                className="w-full rounded-full border border-[#d6bfa6]/15 bg-[#35291f]/85 py-2 pl-4 pr-10 text-xs text-[#f6efe8] placeholder-[#9e8d7c] transition focus:border-[#e8b05c]/60 focus:bg-[#3d2f24] focus:outline-none"
              />
              {cari ? (
                <button
                  type="button"
                  onClick={() => {
                    setCari("");
                    muatFilm("", filterGenre, filterStatus);
                  }}
                  className="absolute right-8 text-[#9e8d7c] hover:text-[#f6efe8]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button
                type="submit"
                aria-label="Cari film"
                className="absolute right-3 text-[#c4b3a1] hover:text-[#f6efe8]"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Custom Styled Search Suggestions Dropdown */}
            {saranTerbuka && saranPencarian.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-30 overflow-hidden rounded-2xl border border-[#d6bfa6]/20 bg-[#2b2119]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-medium text-[#9e8d7c]">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-[#e8b05c]" />
                    {cari.trim()
                      ? "Saran Pencarian Cocok"
                      : "Rekomendasi Cepat"}
                  </span>
                  <span>{saranPencarian.length} judul</span>
                </div>
                <div className="mt-1 space-y-0.5">
                  {saranPencarian.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCari(item.judul);
                        setSelectedId(item.id);
                        setSaranTerbuka(false);
                        muatFilm(item.judul, filterGenre, filterStatus);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition hover:bg-[#3e3025]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-semibold text-[#f6efe8]">
                          {item.judul}
                        </p>
                        <p className="text-[10px] text-[#a69584]">
                          {item.genre} · {item.tahun}
                        </p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#3a2d22] px-2 py-0.5 text-[10px] font-medium text-[#e8b05c]">
                        <Star className="h-2.5 w-2.5 fill-[#e8b05c]" />
                        {item.rating}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ringkasan Statistik & Tombol Tambah */}
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-2 rounded-full border border-[#d6bfa6]/15 bg-[#33271e]/75 px-3 py-1.5 text-[11px] text-[#c4b3a1]">
              <span>
                Koleksi:{" "}
                <strong className="font-semibold text-[#f6efe8]">
                  {semuaFilmCache.length}
                </strong>
              </span>
              <span className="text-[#6d5d4f]">|</span>
              <span>
                Ditonton:{" "}
                <strong className="font-semibold text-[#e8b05c]">
                  {totalDitonton}
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setFormTambahOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-full bg-[#f6efe8] px-3.5 py-2 text-xs font-semibold text-[#19130f] shadow-md transition hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{formTambahOpen ? "Tutup Form" : "Tambah Film"}</span>
            </button>
          </div>
        </div>

        {/* Form Tambah Film (Collapsible POST /api/film) */}
        {formTambahOpen && (
          <form
            onSubmit={handleTambahFilm}
            className="rounded-2xl border border-[#d6bfa6]/20 bg-[#32261d]/90 p-4 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#f6efe8]">
                Tambah Koleksi Baru (POST /api/film)
              </h2>
              <button
                type="button"
                onClick={() => setFormTambahOpen(false)}
                className="text-[#9e8d7c] hover:text-[#f6efe8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                placeholder="Judul film (wajib)"
                value={judulBaru}
                onChange={(e) => setJudulBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
              <select
                value={genreBaru}
                onChange={(e) => setGenreBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] focus:border-[#e8b05c] focus:outline-none"
              >
                {GENRE_OPTIONS.filter((g) => g !== "Semua").map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Tahun (mis. 2025)"
                value={tahunBaru}
                onChange={(e) => setTahunBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                placeholder="Rating (0-10)"
                value={ratingBaru}
                onChange={(e) => setRatingBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[140px_160px_1fr_auto]">
              <input
                type="text"
                placeholder="Durasi (2j 10m)"
                value={durasiBaru}
                onChange={(e) => setDurasiBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Bahasa (English)"
                value={bahasaBaru}
                onChange={(e) => setBahasaBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Sinopsis singkat (opsional)"
                value={sinopsisBaru}
                onChange={(e) => setSinopsisBaru(e.target.value)}
                className="rounded-xl border border-[#d6bfa6]/20 bg-[#231a14] px-3 py-2 text-xs text-[#f6efe8] placeholder-[#8e7d6c] focus:border-[#e8b05c] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#f6efe8] px-4 py-2 text-xs font-semibold text-[#19130f] transition hover:bg-white"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        {/* Filter Pills (Genre & Status Tonton) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5">
            {GENRE_OPTIONS.map((genre) => {
              const aktif = filterGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => {
                    setFilterGenre(genre);
                    muatFilm(cari, genre, filterStatus);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    aktif
                      ? "bg-[#f6efe8] text-[#19130f] shadow-sm"
                      : "border border-[#d6bfa6]/15 bg-[#35291f]/80 text-[#c4b3a1] hover:bg-[#433428] hover:text-[#f6efe8]"
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[#d6bfa6]/15 bg-[#31251c]/80 p-1 text-[11px]">
            {[
              { id: "semua", label: "Semua" },
              { id: "watchlist", label: "Watchlist" },
              { id: "ditonton", label: "Ditonton" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setFilterStatus(st.id);
                  muatFilm(cari, filterGenre, st.id);
                }}
                className={`rounded-full px-2.5 py-1 font-medium transition ${
                  filterStatus === st.id
                    ? "bg-[#4d3b2d] text-[#f6efe8]"
                    : "text-[#9e8d7c] hover:text-[#f6efe8]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notifikasi Sukses / Error Validasi */}
        {pesanNotif.teks && (
          <div
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs ${
              pesanNotif.tipe === "error"
                ? "border-red-400/25 bg-red-500/15 text-red-200"
                : "border-emerald-400/25 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            <span>{pesanNotif.teks}</span>
            <button
              type="button"
              onClick={() => setPesanNotif({ tipe: "", teks: "" })}
              className="opacity-75 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* HERO BANNER (Satu-satunya elemen yang memakai font-bold) */}
        {filmAktif && (
          <section className="relative min-h-[230px] overflow-hidden rounded-2xl border border-[#d6bfa6]/15 bg-[#1b140f] sm:min-h-[265px] sm:rounded-3xl">
            <img
              src={filmAktif.poster}
              alt={filmAktif.judul}
              className="absolute inset-0 h-full w-full object-cover opacity-55 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#17110d] via-[#17110d]/85 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17110d] via-transparent to-transparent" />

            <div className="relative flex h-full min-h-[230px] flex-col justify-between p-4 sm:min-h-[265px] sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6bfa6]/20 bg-[#2b2119]/85 px-3 py-1 text-[11px] font-medium text-[#f6efe8] backdrop-blur-md">
                  <Flame className="h-3 w-3 text-[#e8b05c]" />
                  <span>Pilihan Utama</span>
                </span>
              </div>

              <div className="mt-6 max-w-xl space-y-2">
                {/* HANYA HERO TITLE YANG MEMAKAI font-bold */}
                <h1 className="text-xl font-bold tracking-tight text-[#f6efe8] sm:text-2xl">
                  {filmAktif.judul}
                </h1>
                <p className="text-xs text-[#c4b3a1]">
                  {filmAktif.tahun} · {filmAktif.genre} ·{" "}
                  {filmAktif.durasi || "2j 05m"} ·{" "}
                  <span className="text-[#e8b05c]">
                    ★ {filmAktif.rating}/10
                  </span>
                </p>
                <p className="line-clamp-2 text-xs leading-relaxed text-[#b5a392]">
                  {filmAktif.sinopsis}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(filmAktif)}
                      className="flex items-center gap-1.5 rounded-full bg-[#f6efe8] px-4 py-1.5 text-xs font-semibold text-[#19130f] shadow-md transition hover:bg-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {filmAktif.sudahDitonton
                          ? "Sudah Ditonton"
                          : "Tandai Ditonton"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileInspectorOpen(true)}
                      className="flex items-center gap-1.5 rounded-full border border-[#d6bfa6]/25 bg-[#2e231b]/80 px-3.5 py-1.5 text-xs font-medium text-[#f6efe8] backdrop-blur-md transition hover:bg-[#3d2f24] xl:hidden"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Detail & Edit</span>
                    </button>
                  </div>

                  {/* Navigasi Slide Prev / Next */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => geserFilmHero("prev")}
                      aria-label="Film sebelumnya"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6bfa6]/20 bg-[#2b2119]/85 text-[#f6efe8] backdrop-blur-md transition hover:bg-[#413227]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => geserFilmHero("next")}
                      aria-label="Film berikutnya"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6bfa6]/20 bg-[#2b2119]/85 text-[#f6efe8] backdrop-blur-md transition hover:bg-[#413227]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* GRID KATALOG KOLEKSI */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#f6efe8]">
              Koleksi Tersimpan ({daftarFilm.length})
            </h2>
            <span className="text-[11px] text-[#9e8d7c]">
              Klik kartu untuk melihat detail & kelola
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-[3/4] animate-pulse rounded-2xl border border-[#d6bfa6]/10 bg-[#33271e]/70"
                />
              ))}
            </div>
          ) : daftarFilm.length === 0 ? (
            <div className="rounded-2xl border border-[#d6bfa6]/15 bg-[#31251c]/60 p-8 text-center">
              <p className="text-xs font-medium text-[#c4b3a1]">
                Tidak ada film yang cocok dengan pencarian atau filter saat ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {daftarFilm.map((film) => {
                const terpilih = filmAktif?.id === film.id;
                return (
                  <article
                    key={film.id}
                    onClick={() => {
                      setSelectedId(film.id);
                      if (window.innerWidth < 1280) {
                        setMobileInspectorOpen(true);
                      }
                    }}
                    className={`group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl border transition-all ${
                      terpilih
                        ? "border-[#e8b05c] ring-2 ring-[#e8b05c]/30"
                        : "border-[#d6bfa6]/15 hover:border-[#d6bfa6]/40"
                    }`}
                  >
                    <img
                      src={film.poster}
                      alt={film.judul}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16100c] via-[#16100c]/30 to-transparent" />

                    {/* Status Badge di Pojok Atas */}
                    <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-[#19130e]/80 px-2 py-0.5 text-[10px] font-medium text-[#e6d9cc] backdrop-blur-md">
                        {film.genre}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                          film.sudahDitonton
                            ? "bg-emerald-500/20 text-emerald-200"
                            : "bg-amber-500/20 text-amber-200"
                        }`}
                      >
                        {film.sudahDitonton ? "Ditonton" : "Watchlist"}
                      </span>
                    </div>

                    {/* Info Judul & Rating di Bawah */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-1">
                      <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-[#f6efe8]">
                        {film.judul}
                      </h3>
                      <div className="flex items-center justify-between text-[11px] text-[#c4b3a1]">
                        <span>{film.tahun}</span>
                        <span className="flex items-center gap-1 font-medium text-[#e8b05c]">
                          <Star className="h-3 w-3 fill-[#e8b05c]" />
                          {film.rating}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* KOLOM KANAN: Detail Inspector Panel (Desktop) */}
      <aside className="hidden xl:block">
        <div className="sticky top-4 rounded-2xl border border-[#d6bfa6]/15 bg-[#2d221a]/85 p-4 shadow-xl">
          {renderInspectorContent()}
        </div>
      </aside>

      {/* MOBILE DETAIL SHEET (Agar nyaman diakses di layar HP tanpa scroll jauh) */}
      {mobileInspectorOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-2.5 backdrop-blur-sm xl:hidden">
          <div className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#d6bfa6]/20 bg-[#281f18] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#d6bfa6]/10 pb-2.5">
              <span className="text-xs font-semibold text-[#f6efe8]">
                Detail & Kelola Film
              </span>
              <button
                type="button"
                onClick={() => setMobileInspectorOpen(false)}
                className="rounded-full bg-[#382b20] p-1.5 text-[#c4b3a1] hover:text-[#f6efe8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderInspectorContent()}
          </div>
        </div>
      )}
    </div>
  );
}
