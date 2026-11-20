"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Compass, ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, KeyRound } from "lucide-react";

export default function LoginBKPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push("/guru-bk");
      } else {
        setErrorMsg(data.error || "Email atau kata sandi tidak valid.");
      }
    } catch (err) {
      setErrorMsg("Koneksi ke server gagal.");
    } finally {
      setLoading(false);
    }
  };

  const fillQuickAccount = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Compass className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">arah.</span>
          </Link>
          <h2 className="text-2xl font-black text-slate-900">Portal Guru BK SMKN 4</h2>
          <p className="text-xs text-slate-500">
            Masuk untuk memantau rekapitulasi minat siswa dan mengunduh berkas Excel resmi.
          </p>
        </div>

        {/* Login Form Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-slate-200/80 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Akun Guru BK
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="nenda@smkn4padalarang.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Masuk ke Dasbor BK
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Access Helper for Testing */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <KeyRound className="w-3.5 h-3.5 text-indigo-500" /> Akun Terdaftar (Uji Coba Pengujian):
            </span>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => fillQuickAccount("nenda@smkn4padalarang.sch.id", "GuruBK2026!")}
                className="w-full text-left p-2 rounded-lg bg-slate-50 hover:bg-indigo-50 text-[11px] text-slate-600 hover:text-indigo-700 transition border border-slate-200 flex justify-between items-center"
              >
                <span><strong>Ibu Nenda (Koordinator BK):</strong> nenda@...</span>
                <span className="text-[10px] text-indigo-600 font-semibold">Klik Isi</span>
              </button>

              <button
                type="button"
                onClick={() => fillQuickAccount("bk@smkn4padalarang.sch.id", "SMKN4Hebat!")}
                className="w-full text-left p-2 rounded-lg bg-slate-50 hover:bg-indigo-50 text-[11px] text-slate-600 hover:text-indigo-700 transition border border-slate-200 flex justify-between items-center"
              >
                <span><strong>Tim BK SMKN 4:</strong> bk@...</span>
                <span className="text-[10px] text-indigo-600 font-semibold">Klik Isi</span>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-slate-400">
          Akses tertutup khusus pengelola BK SMKN 4 Padalarang.
        </div>
      </div>
    </div>
  );
}
