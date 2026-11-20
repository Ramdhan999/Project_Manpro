"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Compass,
  FileSpreadsheet,
  LogOut,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Eye,
  ArrowUpDown,
  GraduationCap,
  Sparkles,
  School,
  X,
} from "lucide-react";

interface StudentSessionItem {
  id: string;
  no: number;
  studentId: number;
  nisn: string;
  name: string;
  className: string;
  school: string;
  phone: string;
  completedAt: string;
  dominantRiasec: string;
  primaryRecommendation: string;
  primaryScore: number;
  secondaryRecommendation: string;
  secondaryScore: number;
  tertiaryRecommendation: string;
  tertiaryScore: number;
  status: string;
}

interface DashboardMetrics {
  totalStudents: number;
  totalMapped: number;
  needCounseling: number;
  eligibleSnbp: number;
}

export default function DasborBKPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [sessions, setSessions] = useState<StudentSessionItem[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [detailModalItem, setDetailModalItem] = useState<StudentSessionItem | null>(null);

  const fetchDashboardData = () => {
    setLoading(true);
    let url = "/api/bk/dashboard?";
    if (selectedClass) url += `class=${encodeURIComponent(selectedClass)}&`;
    if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}`;

    fetch(url)
      .then((res) => {
        if (res.status === 401) {
          router.push("/login-bk");
          throw new Error("Unauthorized");
        }
        return res.json();
      })
      .then((res) => {
        if (res.success) {
          setCurrentUser(res.currentUser);
          setMetrics(res.metrics);
          setClasses(res.classes || []);
          setSessions(res.data || []);
        }
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedClass]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboardData();
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const response = await fetch("/api/bk/export");
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Rekap_Peminatan_Siswa_SMKN4_Padalarang.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Gagal mengunduh file Excel.");
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login-bk");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header & User Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Panel Pengelolaan & Konseling BK
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Setiap siswa, punya arah.
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Selamat bertugas,{" "}
              <span className="font-bold text-slate-800">
                {currentUser?.name || "Guru BK"}
              </span>{" "}
              ({currentUser?.email})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {exporting ? "Mengunduh Excel..." : "Ekspor Excel (.xlsx)"}
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        {metrics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Total Siswa Mengisi
              </span>
              <p className="text-3xl font-black text-slate-900">{metrics.totalStudents}</p>
              <p className="text-[11px] text-slate-500">Terdaftar di sistem pemetaan</p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Sesi Tes Terselesaikan
              </span>
              <p className="text-3xl font-black text-indigo-600">{metrics.totalMapped}</p>
              <p className="text-[11px] text-slate-500">Telah memiliki profil RIASEC</p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                Potensi Siap SNBP
              </span>
              <p className="text-3xl font-black text-emerald-600">{metrics.eligibleSnbp}</p>
              <p className="text-[11px] text-slate-500">Skor kecocokan tinggi (≥ 88%)</p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                Perlu Pendampingan
              </span>
              <p className="text-3xl font-black text-amber-600">{metrics.needCounseling}</p>
              <p className="text-[11px] text-slate-500">Memerlukan bimbingan tatap muka</p>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau NISN siswa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-20 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              Cari
            </button>
          </form>

          {/* Class Filter Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Filter Kelas:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">Semua Kelas</option>
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Rekapitulasi Peminatan Siswa</h3>
            <span className="text-xs text-slate-500">
              Menampilkan {sessions.length} data siswa
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">No</th>
                  <th className="py-3.5 px-4">Siswa</th>
                  <th className="py-3.5 px-4">Kelas SMK</th>
                  <th className="py-3.5 px-4">Tanggal Tes</th>
                  <th className="py-3.5 px-4 text-center">RIASEC</th>
                  <th className="py-3.5 px-4">Pilihan Utama (Top 1)</th>
                  <th className="py-3.5 px-4 text-center">Skor %</th>
                  <th className="py-3.5 px-4">Alternatif Dekat</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Memuat data pengisian siswa...
                    </td>
                  </tr>
                ) : sessions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      Belum ada data siswa yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  sessions.map((item, index) => {
                    const isHigh = item.primaryScore >= 88;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                          {index + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-400">NISN: {item.nisn}</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">
                          {item.className}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          {new Date(item.completedAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px]">
                            {item.dominantRiasec}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {item.primaryRecommendation}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`font-black text-sm ${isHigh ? "text-indigo-600" : "text-amber-600"}`}>
                            {item.primaryScore}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {item.secondaryRecommendation}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isHigh
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setDetailModalItem(item)}
                              className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                              title="Tinjau Detail Cepat"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <Link
                              href={`/hasil/${item.id}`}
                              target="_blank"
                              className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[10px] font-bold"
                            >
                              Laporan PDF
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Detail Siswa Cepat untuk Guru BK */}
        {detailModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Detail Peminatan Siswa
                  </span>
                  <h3 className="text-xl font-black text-slate-900">{detailModalItem.name}</h3>
                  <p className="text-xs text-slate-500">
                    {detailModalItem.className} • NISN {detailModalItem.nisn}
                  </p>
                </div>
                <button
                  onClick={() => setDetailModalItem(null)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs text-slate-700">
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-900">Profil Dominan RIASEC</span>
                    <span className="text-sm font-black text-indigo-700">{detailModalItem.dominantRiasec}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Siswa memiliki kecenderungan kepribadian peminatan vokasi yang kuat pada kombinasi tiga dimensi tersebut.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider">
                    Hasil Rekomendasi Program Studi
                  </span>

                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase">Top 1 (Pilihan Utama)</span>
                      <p className="font-bold text-slate-900">{detailModalItem.primaryRecommendation}</p>
                    </div>
                    <span className="font-black text-sm text-indigo-600">{detailModalItem.primaryScore}%</span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Top 2 (Alternatif Dekat)</span>
                      <p className="font-bold text-slate-900">{detailModalItem.secondaryRecommendation}</p>
                    </div>
                    <span className="font-black text-sm text-slate-700">{detailModalItem.secondaryScore}%</span>
                  </div>

                  {detailModalItem.tertiaryRecommendation !== "-" && (
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Top 3 (Alternatif Berbobot)</span>
                        <p className="font-bold text-slate-900">{detailModalItem.tertiaryRecommendation}</p>
                      </div>
                      <span className="font-black text-sm text-slate-700">{detailModalItem.tertiaryScore}%</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 text-slate-500 flex justify-between">
                  <span>Kontak WhatsApp: <strong>{detailModalItem.phone}</strong></span>
                  <span>Status: <strong>{detailModalItem.status}</strong></span>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <Link
                  href={`/hasil/${detailModalItem.id}`}
                  target="_blank"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs text-center hover:bg-indigo-700 transition"
                >
                  Buka Halaman Laporan Lengkap
                </Link>
                <button
                  onClick={() => setDetailModalItem(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
