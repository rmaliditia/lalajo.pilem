import { NextResponse } from "next/server";
import { getSemuaFilm } from "@/lib/filmStore";

// GET /api/film, /api/film?cari=dune, /api/film?genre=Drama, /api/film?status=watchlist
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const kataKunci = (searchParams.get("cari") || "").trim().toLowerCase();
  const genre = (searchParams.get("genre") || "").trim();
  const status = (searchParams.get("status") || "").trim().toLowerCase();

  let hasil = getSemuaFilm();

  if (kataKunci) {
    hasil = hasil.filter((f) => f.judul.toLowerCase().includes(kataKunci));
  }

  if (genre && genre !== "Semua") {
    hasil = hasil.filter((f) => f.genre.toLowerCase() === genre.toLowerCase());
  }

  if (status === "ditonton") {
    hasil = hasil.filter((f) => f.sudahDitonton === true);
  } else if (status === "watchlist") {
    hasil = hasil.filter((f) => f.sudahDitonton === false);
  }

  return NextResponse.json(
    { total: hasil.length, data: hasil },
    { status: 200 },
  );
}

// POST /api/film untuk menambah film baru
export async function POST(request) {
  try {
    const body = await request.json();
    const judul = (body.judul || "").trim();
    const genre = (body.genre || "Drama").trim();
    const tahun = Number(body.tahun);
    const rating = body.rating !== undefined ? Number(body.rating) : 0;
    const sudahDitonton = Boolean(body.sudahDitonton);

    if (!judul || !tahun || tahun < 1900 || tahun > 2030) {
      return NextResponse.json(
        {
          pesan:
            "Judul film dan tahun rilis (1900–2030) wajib diisi dengan valid.",
        },
        { status: 400 },
      );
    }

    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      return NextResponse.json(
        { pesan: "Rating harus berupa angka antara 0 sampai 10." },
        { status: 400 },
      );
    }

    const daftarFilm = getSemuaFilm();
    const idBaru =
      daftarFilm.length > 0 ? Math.max(...daftarFilm.map((f) => f.id)) + 1 : 1;

    const filmBaru = {
      id: idBaru,
      judul,
      genre,
      tahun,
      rating,
      sudahDitonton,
    };

    daftarFilm.push(filmBaru);

    return NextResponse.json(
      { pesan: "Film berhasil ditambahkan ke katalog.", data: filmBaru },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { pesan: "Format JSON tidak valid." },
      { status: 400 },
    );
  }
}
