"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  KeyRound,
  Lock,
  Mail,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

function SsoAuthorizeContent() {
  const searchParams = useSearchParams();
  const clientId = searchParams.get("client_id") || "";
  const redirectUri = searchParams.get("redirect_uri") || "";
  const responseType = searchParams.get("response_type") || "";
  const scope = searchParams.get("scope") || "openid profile email role";
  const state = searchParams.get("state") || "";
  const nonce = searchParams.get("nonce") || "";
  const codeChallenge = searchParams.get("code_challenge") || "";
  const codeChallengeMethod = searchParams.get("code_challenge_method") || "S256";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAuthorize = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/oidc/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          redirectUri,
          responseType,
          scope,
          state,
          nonce,
          codeChallenge,
          codeChallengeMethod,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.redirectTo) {
        window.location.href = data.redirectTo;
      } else {
        setErrorMsg(data.error || "Otorisasi SSO OIDC gagal.");
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server OIDC Provider.");
    } finally {
      setLoading(false);
    }
  };

  const scopes = scope.split(/\s+/).filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-slate-50">
      <div className="max-w-7xl w-full mx-auto">
        <Link
          href="/login-bk"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-indigo-700 bg-white border border-slate-200 shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Halaman Masuk
        </Link>
      </div>

      <div className="w-full max-w-lg mx-auto my-auto py-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
            <KeyRound className="w-6 h-6" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            OAuth 2.0 + OpenID Connect (PKCE S256)
          </span>
          <h1 className="text-2xl font-black text-slate-900">
            SSO Portal SMKN 4 Padalarang
          </h1>
          <p className="text-xs text-slate-500">
            Otorisasi identitas Guru BK untuk masuk ke aplikasi{" "}
            <span className="font-bold text-slate-700">{clientId || "arah-web-client"}</span>.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/50 border border-slate-200/80 space-y-5">
          {/* Scope & PKCE Verification Card */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2 text-xs">
            <div className="font-bold text-indigo-900 flex items-center justify-between">
              <span>Izin Akses OIDC (Scope) yang Diminta:</span>
              <span className="px-2 py-0.5 rounded-md bg-white text-indigo-700 font-mono text-[10px] border border-indigo-200">
                PKCE: {codeChallengeMethod}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scopes.map((sc) => (
                <span
                  key={sc}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 font-semibold text-[11px]"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  {sc}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 font-mono truncate">
              state={state.slice(0, 12)}... · nonce={nonce.slice(0, 12)}...
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleAuthorize} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Akun SSO Sekolah (BK)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="nama@smkn4padalarang.sch.id"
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

            <button
              type="submit"
              disabled={loading || !clientId || !codeChallenge}
              className="w-full py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Izinkan & Terbitkan Kode OIDC
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center text-[11px] text-slate-400 space-y-1">
          <p>ID Token ditandatangani dengan RSA-2048 (RS256) · Verifikasi JWKS aktif.</p>
        </div>
      </div>
    </div>
  );
}

export default function SsoAuthorizePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Memuat Portal SSO OIDC...
        </div>
      }
    >
      <SsoAuthorizeContent />
    </Suspense>
  );
}
