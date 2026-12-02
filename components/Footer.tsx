import Link from "next/link";
import { Compass } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 py-8 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-slate-900">arah.</span>
              <p className="text-xs text-slate-400">Kenali potensi. Temukan arah.</p>
            </div>
          </div>

          {/* Center Links */}
          <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
            <Link href="/privasi" className="hover:text-slate-900 transition">
              Privasi
            </Link>
            <Link href="/ketentuan" className="hover:text-slate-900 transition">
              Ketentuan
            </Link>
            <Link href="/kontak" className="hover:text-slate-900 transition">
              Hubungi kami
            </Link>
          </div>

          {/* Right Copyright */}
          <p className="text-xs text-slate-400">
            © 2026 arah. Untuk masa depanmu.
          </p>
        </div>
      </div>
    </footer>
  );
}
