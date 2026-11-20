import Link from "next/link";
import { Compass, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">arah.</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Sistem Rekomendasi Jurusan Perguruan Tinggi Berbasis Aturan Minat Siswa SMKN 4 Padalarang.
              Membantu siswa menemukan masa depan yang selaras dengan potensi dan bekal vokasi.
            </p>
            <div className="text-xs text-slate-500">
              Mata Kuliah IFB-499 Informatika Terapan (IFTER) • Institut Teknologi Nasional (ITENAS) Bandung
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Navigasi Utama</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition">Beranda</Link>
              </li>
              <li>
                <Link href="/jurusan" className="hover:text-white transition">Eksplorasi Jurusan</Link>
              </li>
              <li>
                <Link href="/kampus" className="hover:text-white transition">Direktori Kampus</Link>
              </li>
              <li>
                <Link href="/edukasi" className="hover:text-white transition">Pusat Edukasi Seleksi</Link>
              </li>
            </ul>
          </div>

          {/* Mitra & Pengembang */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Mitra & Kolaborasi</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Unit BK SMKN 4 Padalarang</li>
              <li>Koordinator: Ibu Nenda, S.Pd.</li>
              <li>Kelompok D-05 Informatika ITENAS</li>
              <li className="pt-2">
                <Link href="/login-bk" className="text-indigo-400 hover:text-indigo-300 font-medium">
                  Portal Guru BK →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© 2026 arah. Hak Cipta Dilindungi Undang-Undang.</p>
          <p className="flex items-center gap-1">
            Dibuat dengan <Heart className="w-3.5 h-3.5 text-rose-500 inline fill-rose-500" /> untuk Pendidikan Vokasi Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
}
