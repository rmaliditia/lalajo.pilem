import { Plus_Jakarta_Sans } from "next/font/google";
import NavigationShell from "./components/NavigationShell";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "lalajo.pilem — Katalog & Watchlist Film",
  description:
    "Aplikasi manajemen katalog film Next.js 16 dengan Route Handlers API",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakarta.className}>
      <body className="antialiased selection:bg-[#e8b05c]/30 selection:text-[#f6efe8]">
        <NavigationShell>{children}</NavigationShell>
      </body>
    </html>
  );
}
