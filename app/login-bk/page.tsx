"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

function LoginBKContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryError = searchParams.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(queryError);

  useEffect(() => {
    if (queryError) setErrorMsg(queryError);
  }, [queryError]);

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
    } catch {
      setErrorMsg("Koneksi ke server gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5.5rem)] flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Tombol Kembali di Kiri Atas */}
      <div className="max-w-7xl w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto my-auto py-8 space-y-6">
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
            Masuk untuk memantau rekapitulasi minat siswa, pendampingan konseling, dan audit sistem.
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

          {/* OAuth 2.0 + OIDC Buttons */}
          <div className="space-y-2.5">
            <a
              href="/api/auth/oidc/login"
              className="w-full py-3 px-4 rounded-xl font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <KeyRound className="w-4 h-4" />
              Masuk via SSO OIDC SMKN 4 (OAuth 2.0 + PKCE)
            </a>

            <a
              href="/api/auth/google/login"
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition flex items-center justify-center gap-2 text-xs"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Masuk dengan Google OAuth 2.0 / OIDC
            </a>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              atau kredensial langsung
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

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
                  placeholder="guru.bk@smkn4padalarang.sch.id"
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
        </div>

        <div className="text-center text-xs text-slate-400">
          Dilindungi Rate Limit, RBAC/ABAC, AES-256-GCM PII &amp; Audit Trail.
        </div>
      </div>
    </div>
  );
}

export default function LoginBKPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Memuat Portal Login BK...
        </div>
      }
    >
      <LoginBKContent />
    </Suspense>
  );
}
