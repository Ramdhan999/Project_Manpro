import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "arah. - Rekomendasi Jurusan Perguruan Tinggi Berbasis Aturan Minat",
  description:
    "Sistem Rekomendasi Jurusan Perguruan Tinggi Berbasis Aturan Minat Siswa SMKN 4 Padalarang. Masa depanmu, dimulai dari arah yang tepat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="flex flex-col min-h-screen antialiased bg-slate-50 text-slate-800">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
