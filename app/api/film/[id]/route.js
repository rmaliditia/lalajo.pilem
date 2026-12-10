import { NextResponse } from "next/server";
import { getSemuaFilm, setSemuaFilm } from "@/lib/filmStore";

// GET /api/film/:id
export async function GET(_request, { params }) {
  const { id } = await params;
  const film = getSemuaFilm().find((f) => f.id === Number(id));

  if (!film) {
    return NextResponse.json(
      { pesan: `Film dengan ID ${id} tidak ditemukan.` },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: film }, { status: 200 });
}

// PATCH /api/film/:id
export async function PATCH(request, { params }) {
  const { id } = await params;
  const film = getSemuaFilm().find((f) => f.id === Number(id));

  if (!film) {
    return NextResponse.json(
      { pesan: `Film dengan ID ${id} tidak ditemukan.` },
      { status: 404 },
    );
  }

  try {
    const body = await request.json();

    if (typeof body.sudahDitonton === "boolean") {
      film.sudahDitonton = body.sudahDitonton;
    }

    if (typeof body.rating === "number") {
      if (body.rating < 0 || body.rating > 10) {
        return NextResponse.json(
          { pesan: "Rating harus berada di rentang 0 sampai 10." },
          { status: 400 },
        );
      }
      film.rating = body.rating;
    }

    if (typeof body.judul === "string" && body.judul.trim()) {
      film.judul = body.judul.trim();
    }

    if (typeof body.genre === "string" && body.genre.trim()) {
      film.genre = body.genre.trim();
    }

    return NextResponse.json(
      { pesan: "Data film berhasil diperbarui.", data: film },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { pesan: "Format JSON tidak valid." },
      { status: 400 },
    );
  }
}

// DELETE /api/film/:id
export async function DELETE(_request, { params }) {
  const { id } = await params;
  const daftarFilm = getSemuaFilm();
  const ada = daftarFilm.some((f) => f.id === Number(id));

  if (!ada) {
    return NextResponse.json(
      { pesan: `Film dengan ID ${id} tidak ditemukan.` },
      { status: 404 },
    );
  }

  setSemuaFilm(daftarFilm.filter((f) => f.id !== Number(id)));

  return NextResponse.json(
    { pesan: `Film dengan ID ${id} berhasil dihapus.` },
    { status: 200 },
  );
}
