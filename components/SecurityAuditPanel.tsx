"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Lock,
  KeyRound,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface AuditLogRow {
  id: number;
  createdAt: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  status: string;
  ipAddress: string | null;
  details: string | null;
  prevHash: string;
  entryHash: string;
}

interface AuditApiResponse {
  success: boolean;
  chainIntegrity: {
    valid: boolean;
    totalEntries: number;
    brokenAtId: number | null;
    reason: string | null;
  };
  summary: {
    totalLogs: number;
    deniedCount: number;
    alertCount: number;
    idorBlockedCount: number;
    oidcSuccessCount: number;
  };
  piiEncryptionStats: {
    encryptedPhones: number;
    totalPhones: number;
    encryptedEmails: number;
    totalEmails: number;
    encryptedNotes: number;
    totalNotes: number;
  };
  rbacMatrix: Record<string, string[]>;
  abacPolicies: Array<{
    id: string;
    name: string;
    rule: string;
    description: string;
  }>;
  logs: AuditLogRow[];
}

export default function SecurityAuditPanel() {
  const [data, setData] = useState<AuditApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadAudit = () => {
    setLoading(true);
    setErrorMsg("");
    fetch("/api/bk/audit")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setData(res);
        } else {
          setErrorMsg(res.error || "Gagal memuat audit keamanan.");
        }
      })
      .catch(() => setErrorMsg("Gagal terhubung ke endpoint audit."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAudit();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        Memeriksa integritas SHA-256 Hash-Chain Audit Trail...
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="bg-rose-50 rounded-3xl border border-rose-200 p-6 text-sm text-rose-700">
        {errorMsg || "Data audit tidak tersedia."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Integrity Status */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Blue Team Security Center
            </span>
            <h2 className="text-xl font-black text-slate-900">
              Audit Trail, Enkripsi AES-256-GCM &amp; Kebijakan RBAC/ABAC
            </h2>
          </div>
          <button
            type="button"
            onClick={loadAudit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Verifikasi Ulang Rantai Hash
          </button>
        </div>

        {/* Hash-chain integrity banner */}
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 ${
            data.chainIntegrity.valid
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          {data.chainIntegrity.valid ? (
            <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-rose-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="text-xs space-y-1">
            <p className="font-black text-sm">
              {data.chainIntegrity.valid
                ? `Integritas Audit Hash-Chain VALID (${data.chainIntegrity.totalEntries} Entri Terverifikasi)`
                : `PERINGATAN: Rantai Hash Audit Terputus pada ID #${data.chainIntegrity.brokenAtId}`}
            </p>
            <p className="opacity-80">
              {data.chainIntegrity.valid
                ? "Setiap aktivitas login, akses PII, CRUD konten, dan percobaan serangan dihitung SHA-256 berantai (prevHash → entryHash) sehingga modifikasi database manual dapat langsung terdeteksi."
                : data.chainIntegrity.reason}
            </p>
          </div>
        </div>

        {/* Security KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Event Audit</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{data.summary.totalLogs}</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80">
            <span className="text-[11px] font-bold text-amber-700 uppercase">Akses Ditolak (401/403)</span>
            <p className="text-2xl font-black text-amber-700 mt-1">{data.summary.deniedCount}</p>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80">
            <span className="text-[11px] font-bold text-rose-700 uppercase">Alert Serangan / IDOR</span>
            <p className="text-2xl font-black text-rose-700 mt-1">
              {data.summary.alertCount} ({data.summary.idorBlockedCount} IDOR)
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200/80">
            <span className="text-[11px] font-bold text-indigo-700 uppercase">Login OIDC PKCE</span>
            <p className="text-2xl font-black text-indigo-700 mt-1">{data.summary.oidcSuccessCount}</p>
          </div>
        </div>

        {/* Encryption & OIDC Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Status Enkripsi At-Rest (AES-256-GCM)</span>
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>
                • No. HP Siswa Terenkripsi:{" "}
                <span className="font-bold text-slate-900">
                  {data.piiEncryptionStats.encryptedPhones}/{data.piiEncryptionStats.totalPhones}
                </span>
              </li>
              <li>
                • Email Siswa Terenkripsi:{" "}
                <span className="font-bold text-slate-900">
                  {data.piiEncryptionStats.encryptedEmails}/{data.piiEncryptionStats.totalEmails}
                </span>
              </li>
              <li>
                • Catatan Konseling BK Terenkripsi:{" "}
                <span className="font-bold text-slate-900">
                  {data.piiEncryptionStats.encryptedNotes}/{data.piiEncryptionStats.totalNotes}
                </span>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              <span>Standar OAuth 2.0 + OpenID Connect Aktif</span>
            </div>
            <ul className="space-y-1 text-slate-600 font-mono text-[11px]">
              <li>• Discovery: /.well-known/openid-configuration</li>
              <li>• Public JWKS (RS256): /api/oidc/jwks</li>
              <li>• Auth Flow: Authorization Code + PKCE S256 + State + Nonce</li>
            </ul>
          </div>
        </div>
      </div>

      {/* RBAC & ABAC Policy Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
            Matriks RBAC (Role-Based Access Control)
          </h3>
          <div className="space-y-2.5 text-xs">
            {Object.entries(data.rbacMatrix).map(([role, perms]) => (
              <div key={role} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-indigo-700 mb-1">{role}</div>
                <div className="flex flex-wrap gap-1">
                  {perms.map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-700"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Aturan ABAC (Attribute-Based Access Control)
          </h3>
          <div className="space-y-2 text-xs">
            {data.abacPolicies.map((pol) => (
              <div key={pol.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {pol.id}: {pol.name}
                  </span>
                </div>
                <p className="font-mono text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded inline-block">
                  {pol.rule}
                </p>
                <p className="text-slate-600">{pol.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Audit Log Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-600" />
          <h3 className="font-bold text-slate-900 text-sm">
            Log Aktivitas &amp; Deteksi Serangan Terbaru (100 Entri Terakhir)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Aktor &amp; Role</th>
                <th className="py-3 px-4">Aksi</th>
                <th className="py-3 px-4">Resource</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">IP / Hash Rantai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 whitespace-nowrap text-slate-600">
                    {new Date(log.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-800">{log.actorEmail}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{log.actorRole}</div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-slate-800">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">
                    {log.resourceType}
                    {log.resourceId ? ` #${log.resourceId}` : ""}
                    {log.details && (
                      <div className="text-[10px] text-slate-400 max-w-xs truncate">
                        {log.details}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        log.status === "SUCCESS"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : log.status === "ALERT"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[10px] text-slate-500">
                    <div>IP: {log.ipAddress}</div>
                    <div>H: {log.entryHash}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
