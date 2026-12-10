const dataAwal = [
  {
    id: 1,
    judul: "Jatuh Cinta Seperti di Film-Film",
    genre: "Drama",
    tahun: 2023,
    rating: 8.9,
    durasi: "1j 58m",
    bahasa: "Indonesia",
    sinopsis:
      "Seorang penulis skenario diam-diam menuangkan kisah cintanya pada sahabat lama ke dalam naskah film hitam-putih.",
    poster:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80",
    sudahDitonton: true,
  },
  {
    id: 2,
    judul: "Dune: Part Two",
    genre: "Sci-Fi",
    tahun: 2024,
    rating: 8.8,
    durasi: "2j 46m",
    bahasa: "English",
    sinopsis:
      "Paul Atreides bersatu dengan bangsa Fremen di gurun Arrakis untuk membalas konspirasi yang menghancurkan keluarganya.",
    poster:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
    sudahDitonton: true,
  },
  {
    id: 3,
    judul: "Past Lives",
    genre: "Drama",
    tahun: 2023,
    rating: 8.4,
    durasi: "1j 46m",
    bahasa: "Korean / English",
    sinopsis:
      "Dua sahabat masa kecil dari Seoul dipertemukan kembali di New York setelah dua dekade berpisah.",
    poster:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    sudahDitonton: false,
  },
  {
    id: 4,
    judul: "Spider-Man: Across the Spider-Verse",
    genre: "Animasi",
    tahun: 2023,
    rating: 8.7,
    durasi: "2j 20m",
    bahasa: "English",
    sinopsis:
      "Miles Morales melintasi multiverse dan berhadapan dengan perkumpulan Spider-People untuk melindungi orang terdekatnya.",
    poster:
      "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80",
    sudahDitonton: false,
  },
];

if (!globalThis.daftarFilmStore) {
  globalThis.daftarFilmStore = [...dataAwal];
}

export function getSemuaFilm() {
  return globalThis.daftarFilmStore;
}

export function setSemuaFilm(daftarBaru) {
  globalThis.daftarFilmStore = daftarBaru;
}
