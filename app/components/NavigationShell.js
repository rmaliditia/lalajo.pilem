"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, Compass, Braces, Clapperboard } from "lucide-react";

const MENU_NAVIGASI = [
  {
    href: "/",
    label: "Katalog",
    judulLengkap: "Katalog Koleksi",
    icon: Film,
  },
  {
    href: "/eksplorasi",
    label: "Eksplorasi",
    judulLengkap: "API Publik",
    icon: Compass,
  },
  {
    href: "/api/film",
    label: "JSON API",
    judulLengkap: "Endpoint Mentah",
    icon: Braces,
    external: true,
  },
];

function cekAktif(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

function DesktopRailLinks() {
  const pathname = usePathname();

  return (
    <>
      {MENU_NAVIGASI.map((item) => {
        const Icon = item.icon;
        const aktif = !item.external && cekAktif(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            title={`${item.label} — ${item.judulLengkap}`}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition-all ${
              aktif
                ? "bg-[#f6efe8] text-[#19130f] shadow-md"
                : "text-[#c4b3a1] hover:bg-[#46362a] hover:text-[#f6efe8]"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-[#d6bfa6]/20 bg-[#261d16]/95 px-2.5 py-1 text-[11px] font-medium text-[#f6efe8] opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              {item.label} · {item.judulLengkap}
            </span>
          </Link>
        );
      })}
    </>
  );
}

function ActiveLocationBadge() {
  const pathname = usePathname();
  const halamanAktif =
    MENU_NAVIGASI.find(
      (item) => !item.external && cekAktif(pathname, item.href),
    ) || MENU_NAVIGASI[0];

  return (
    <span className="rounded-full border border-[#d6bfa6]/20 bg-[#3a2d22] px-2.5 py-0.5 text-[11px] font-medium text-[#e8b05c]">
      {halamanAktif.judulLengkap}
    </span>
  );
}

function DesktopTopLinks() {
  const pathname = usePathname();

  return (
    <>
      {MENU_NAVIGASI.map((item) => {
        const aktif = !item.external && cekAktif(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              aktif
                ? "bg-[#f6efe8] text-[#19130f]"
                : "border border-[#d6bfa6]/15 bg-[#33271e]/70 text-[#c4b3a1] hover:bg-[#413227] hover:text-[#f6efe8]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function MobileBottomLinks() {
  const pathname = usePathname();

  return (
    <>
      {MENU_NAVIGASI.map((item) => {
        const Icon = item.icon;
        const aktif = !item.external && cekAktif(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
              aktif
                ? "bg-[#f6efe8] text-[#19130f]"
                : "text-[#c4b3a1] hover:text-[#f6efe8]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export default function NavigationShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-[radial-gradient(ellipse_at_top_left,_#463526_0%,_#221913_48%,_#120e0b_100%)] px-2.5 py-2.5 pb-20 sm:px-4 sm:py-4 lg:pb-4">
      <div className="mx-auto flex w-full max-w-[1600px] gap-3 lg:gap-4">
        {/* Desktop Floating Left Rail */}
        <aside className="hidden lg:flex lg:flex-col lg:items-center lg:justify-between lg:py-4">
          <Link
            href="/"
            title="lalajo.pilem"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d6bfa6]/20 bg-[#35291f]/90 text-[#f6efe8] shadow-lg backdrop-blur-xl transition hover:border-[#d6bfa6]/40"
          >
            <Clapperboard className="h-5 w-5 text-[#e8b05c]" />
          </Link>

          <nav
            aria-label="Navigasi Utama"
            className="flex flex-col items-center gap-2.5 rounded-full border border-[#d6bfa6]/15 bg-[#33271e]/85 p-2 shadow-xl backdrop-blur-xl"
          >
            <Suspense
              fallback={
                <div className="flex flex-col gap-2.5">
                  <div className="h-10 w-10 rounded-full bg-[#46362a]/60" />
                  <div className="h-10 w-10 rounded-full bg-[#46362a]/60" />
                  <div className="h-10 w-10 rounded-full bg-[#46362a]/60" />
                </div>
              }
            >
              <DesktopRailLinks />
            </Suspense>
          </nav>

          <div className="flex flex-col items-center gap-1 text-[10px] font-medium text-[#948271]">
            <span>M4</span>
            <span>API</span>
          </div>
        </aside>

        {/* Main Glass Shell */}
        <div className="min-w-0 flex-1 rounded-2xl border border-[#d6bfa6]/15 bg-[#261d16]/80 p-3.5 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-5 lg:p-6">
          {/* Top Location & Brand Bar */}
          <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#d6bfa6]/10 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d6bfa6]/20 bg-[#382b20] lg:hidden">
                <Clapperboard className="h-4 w-4 text-[#e8b05c]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/"
                    className="text-sm font-semibold tracking-tight text-[#f6efe8] sm:text-base"
                  >
                    lalajo.pilem
                  </Link>
                  <Suspense
                    fallback={
                      <span className="h-5 w-24 rounded-full bg-[#3a2d22]" />
                    }
                  >
                    <ActiveLocationBadge />
                  </Suspense>
                </div>
                <p className="text-[11px] text-[#a69584]">
                  Kurasi watchlist & eksplorasi katalog film
                </p>
              </div>
            </div>

            {/* Indikator Posisi Halaman (Desktop) */}
            <div className="hidden items-center gap-1.5 sm:flex">
              <Suspense
                fallback={
                  <div className="flex gap-1.5">
                    <div className="h-6 w-16 rounded-full bg-[#33271e]" />
                    <div className="h-6 w-20 rounded-full bg-[#33271e]" />
                    <div className="h-6 w-16 rounded-full bg-[#33271e]" />
                  </div>
                }
              >
                <DesktopTopLinks />
              </Suspense>
            </div>
          </header>

          {children}
        </div>
      </div>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Navigasi Mobile"
        className="fixed inset-x-3 bottom-2.5 z-40 flex items-center justify-around rounded-2xl border border-[#d6bfa6]/20 bg-[#281f18]/95 p-1.5 shadow-2xl backdrop-blur-xl lg:hidden"
      >
        <Suspense
          fallback={
            <div className="flex w-full justify-around py-2 text-xs text-[#9e8d7c]">
              <span>Memuat menu...</span>
            </div>
          }
        >
          <MobileBottomLinks />
        </Suspense>
      </nav>
    </div>
  );
}
