"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Printer,
  Compass,
  ArrowRight,
  School,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Briefcase,
  Share2,
  AlertCircle,
  HelpCircle,
  PhoneCall,
  UserCheck,
} from "lucide-react";

interface CampusItem {
  id: number;
  name: string;
  shortName: string;
  type: string;
  city: string;
  accreditation: string;
  websiteUrl: string;
  admissionPaths: string[];
}

interface MajorItem {
  id: number;
  code: string;
  name: string;
  degree: string;
  category: string;
  riasecPrimary: string;
  riasecSecondary: string | null;
  description: string;
  matchReasons: string;
  passingGradeTip: string | null;
  coreSubjects: string[];
  careerProspects: string[];
  campuses: CampusItem[];
}

interface RecommendationItem {
  id: number;
  rank: number;
  matchScore: number;
  badgeLabel: string;
  major: MajorItem;
}

interface AssessmentDetail {
  sessionId: string;
  completedAt: string;
  student: {
    id: number;
    nisn: string;
    name: string;
    school: string;
    className: string;
    phone: string | null;
  };
  scores: {
    R: number;
    I: number;
    A: number;
    S: number;
    E: number;
    C: number;
  };
  dominantRiasec: string;
  traitsDetail: {
    code: string;
    summary: string;
    strengths: string[];
    careerTendencies: string[];
  };
  recommendations: RecommendationItem[];
}

export default function HasilAsesmenPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [data, setData] = useState<AssessmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [counselingModal, setCounselingModal] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/assessment/${sessionId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(res.data);
        } else {
          setErrorMsg(res.error || "Hasil asesmen tidak dapat ditemukan.");
        }
      })
      .catch((err) => {
        console.error(err);
        setErrorMsg("Gagal memuat hasil dari server.");
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">Menghitung analisis minat & rekomendasi jurusan...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900">Hasil Tidak Ditemukan</h3>
          <p className="text-sm text-slate-500">{errorMsg || "Sesi asesmen tidak valid atau telah kadaluarsa."}</p>
          <Link
            href="/"
            className="inline-flex px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const { student, scores, dominantRiasec, traitsDetail, recommendations } = data;

  const riasecDimensionList = [
    { key: "R", name: "Realistik (R)", desc: "Praktis, fisik, mesin, keteknikan", score: scores.R },
    { key: "I", name: "Investigatif (I)", desc: "Logika, analitis, sains, abstraksi", score: scores.I },
    { key: "A", name: "Artistik (A)", desc: "Kreativitas, estetika, desain visual", score: scores.A },
    { key: "S", name: "Sosial (S)", desc: "Komunikasi, membimbing, pelayanan", score: scores.S },
    { key: "E", name: "Enterprising (E)", desc: "Kepemimpinan, bisnis, inisiatif", score: scores.E },
    { key: "C", name: "Konvensional (C)", desc: "Terstruktur, tata kelola data, rapi", score: scores.C },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Print Header (Only visible on paper / PDF export) */}
        <div className="hidden print-only mb-6 border-b-2 border-slate-900 pb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black text-slate-900">LAPORAN PEMETAAN MINAT DAN REKOMENDASI JURUSAN</h1>
              <p className="text-sm text-slate-600">Unit Bimbingan dan Konseling (BK) SMKN 4 Padalarang • Aplikasi arah.</p>
            </div>
            <div className="text-right text-xs text-slate-500">
              ID Sesi: {sessionId}<br />
              Dicetak: {new Date().toLocaleDateString("id-ID")}
            </div>
          </div>
        </div>

        {/* Action Bar (Top) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Langkah 3 dari 3 • Hasil Asesmen Mandiri
            </span>
            <p className="text-xs text-slate-400 mt-0.5">
              Diselesaikan pada {new Date(data.completedAt).toLocaleDateString("id-ID", { dateStyle: "long" })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition"
            >
              <Printer className="w-4 h-4" />
              Cetak / Unduh Hasil PDF
            </button>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition"
            >
              Beranda
            </Link>
          </div>
        </div>

        {/* Student Welcome Hero Header */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {student.name}, ini pilihan untuk potensimu.
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            Tiga rekomendasi program studi terbaik berdasarkan analisis minat Holland RIASEC,
            keunggulan bakat, serta keterkaitan dengan bekal kejuruanmu di{" "}
            <span className="font-semibold text-slate-800">{student.className}</span>.
          </p>
        </div>

        {/* Section 1: Ringkasan Karakter Siswa */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-sm">
                {student.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{student.name}</h3>
                <p className="text-xs text-slate-500">
                  {student.className} • NISN {student.nisn} • {student.school}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold">
              <Compass className="w-4 h-4" />
              Tipe RIASEC Dominan: <span className="text-sm font-black">{dominantRiasec}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" /> Keunggulan Minat Utama
              </h4>
              <ul className="space-y-2 text-sm text-slate-700">
                {traitsDetail.strengths.map((str, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-600" /> Kecenderungan Karir Sesuai
              </h4>
              <ul className="space-y-2 text-sm text-slate-700">
                {traitsDetail.careerTendencies.map((car, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <span>{car}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-xs text-slate-500 italic bg-indigo-50/40 p-3.5 rounded-xl border border-indigo-100">
            {traitsDetail.summary}
          </p>
        </div>

        {/* Section 2: Kategori Minat RIASEC Breakdown */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-lg">Skor Profil Minat RIASEC</h3>
            <span className="text-xs text-slate-400">Skala 0 - 100%</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {riasecDimensionList.map((dim) => {
              const isDominant = dominantRiasec.includes(dim.key);
              return (
                <div
                  key={dim.key}
                  className={`p-4 rounded-2xl border transition ${
                    isDominant
                      ? "bg-indigo-50/60 border-indigo-200 shadow-sm"
                      : "bg-slate-50/60 border-slate-200/70"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-slate-900">{dim.name}</span>
                    <span className={`text-sm font-black ${isDominant ? "text-indigo-600" : "text-slate-700"}`}>
                      {dim.score}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-3">{dim.desc}</p>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isDominant ? "bg-indigo-600" : "bg-slate-400"
                      }`}
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Rekomendasi Program Studi (Top 3 Cards) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Pilihan Terbaik
              </h2>
              <h3 className="text-2xl font-black text-slate-900">
                Top Rekomendasi Program Studi
              </h3>
            </div>
            <span className="text-xs text-slate-500">Berdasarkan Rule Engine</span>
          </div>

          <div className="space-y-6">
            {recommendations.map((rec) => {
              const isFirst = rec.rank === 1;

              return (
                <div
                  key={rec.id}
                  className={`bg-white rounded-3xl p-6 sm:p-8 shadow-sm border transition-all ${
                    isFirst
                      ? "border-indigo-400 ring-2 ring-indigo-500/20 shadow-indigo-100"
                      : "border-slate-200/80"
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                            isFirst
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {rec.badgeLabel || `Pilihan #${rec.rank}`}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          Jenjang {rec.major.degree} • Rumpun {rec.major.category}
                        </span>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900">
                        {rec.major.name}
                      </h4>
                    </div>

                    {/* Match Score Gauge */}
                    <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
                      <div className="text-right">
                        <span className="text-2xl font-black text-indigo-600">
                          {rec.matchScore}%
                        </span>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                          Kecocokan Minat
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="py-6 space-y-5">
                    {/* Gambaran Umum */}
                    <div>
                      <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Gambaran Umum Program Studi
                      </h5>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {rec.major.description}
                      </p>
                    </div>

                    {/* Mengapa Cocok */}
                    <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                      <h5 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" /> Mengapa Cocok Untukmu?
                      </h5>
                      <p className="text-xs text-indigo-950 leading-relaxed">
                        {rec.major.matchReasons}
                      </p>
                    </div>

                    {/* Mata Kuliah Inti & Karir */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div>
                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" /> Mata Kuliah Inti
                        </h5>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.major.coreSubjects.map((sub, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" /> Peluang Karir Masa Depan
                        </h5>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.major.careerProspects.map((car, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                            >
                              {car}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Kampus Rekomendasi di Jawa Barat */}
                    <div className="pt-2">
                      <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <School className="w-3.5 h-3.5 text-slate-400" /> Kampus Rekomendasi Penyelenggara
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {rec.major.campuses.slice(0, 3).map((cp) => (
                          <div
                            key={cp.id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex justify-between items-start gap-1">
                                <span className="font-bold text-xs text-slate-900">{cp.shortName}</span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                                  {cp.type}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">{cp.name}</p>
                            </div>
                            <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                              <span>Akreditasi: <strong>{cp.accreditation}</strong></span>
                              <span className="text-indigo-600 font-semibold">{cp.city}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 4: Panduan Seleksi Masuk PTN & PTS */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Pusat Edukasi Seleksi
            </h2>
            <h3 className="text-xl font-black text-slate-900">
              Pahami Jalur Masuk untuk Memilih Strategi Tepat
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2.5">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                Khusus PTN
              </span>
              <h4 className="font-bold text-slate-900 text-sm">SNBP (Jalur Prestasi)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seleksi berbasis nilai rapor semester 1-5 dan portofolio prestasi vokasi SMK.
                Dibatasi oleh kuota akreditasi sekolah (siswa <em>eligible</em>).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-violet-50/50 border border-violet-100 space-y-2.5">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-violet-600 text-white">
                Khusus PTN
              </span>
              <h4 className="font-bold text-slate-900 text-sm">UTBK-SNBT (Jalur Tes)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ujian tertulis nasional serentak (Tes Potensi Skolastik & Literasi).
                Peluang terbuka bagi seluruh siswa SMK tanpa batas kuota rapor sekolah.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2.5">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                Jalur PTS & Beasiswa
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Seleksi Mandiri / KIP PTS</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pendaftaran fleksibel di kampus swasta berkualitas (seperti ITENAS, Tel-U)
                dengan berbagai beasiswa yayasan dan potongan biaya pendaftaran awal.
              </p>
            </div>
          </div>
        </div>

        {/* Section 5: Call to Action Konseling Guru BK */}
        <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-indigo-950/10 space-y-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
              Langkah Selanjutnya
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">
              Jadikan hasil rekomendasi ini rencana nyata.
            </h3>
            <p className="text-indigo-200 text-sm leading-relaxed">
              Bawalah hasil tes ini saat sesi konseling bersama Guru BK SMKN 4 Padalarang (Ibu Nenda, S.Pd. & tim).
              Guru BK dapat melihat data peminatanmu di sistem untuk mendiskusikan strategi SNBP dan beasiswa.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setCounselingModal(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-indigo-900 bg-white hover:bg-indigo-50 shadow-md transition"
            >
              <PhoneCall className="w-4 h-4 text-indigo-600" />
              Diskusikan dengan Guru BK
            </button>
            <Link
              href="/kampus"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-700/60 hover:bg-indigo-700 border border-indigo-500/40 transition"
            >
              Eksplorasi Direktori Kampus
            </Link>
          </div>
        </div>

        {/* Modal Info Konseling BK */}
        {counselingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-slate-900">Jadwal Konseling BK</h4>
                <p className="text-xs text-slate-500">Unit Bimbingan & Konseling SMKN 4 Padalarang</p>
              </div>
              <div className="space-y-3 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p>
                  <strong>Narahubung:</strong> Ibu Nenda, S.Pd. (Koordinator BK)
                </p>
                <p>
                  <strong>Lokasi:</strong> Ruang Bimbingan dan Konseling SMKN 4 Padalarang
                </p>
                <p>
                  <strong>Waktu Pelayanan:</strong> Senin – Jumat, pukul 08.00 – 15.00 WIB
                </p>
                <p className="pt-1 text-slate-500 border-t border-slate-200">
                  Data hasil kuesionermu telah tersimpan otomatis di Dasbor Guru BK, sehingga kamu bisa langsung menyebutkan Nama dan NISN saat bimbingan.
                </p>
              </div>
              <button
                onClick={() => setCounselingModal(false)}
                className="w-full py-2.5 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                Tutup Informasi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
