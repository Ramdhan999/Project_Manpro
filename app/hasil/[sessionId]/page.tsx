"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Download,
  Compass,
  School,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Briefcase,
  AlertCircle,
  PhoneCall,
  UserCheck,
  Code2,
  Layers,
  BarChart3,
  Cpu,
  Wrench,
  Palette,
  Calculator,
  TrendingUp,
  Award,
  Building2,
  Info,
  MessageSquare,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  X,
  FileText,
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
  accreditationProdi?: string | null;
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
  counseling?: {
    status: string;
    topic: string | null;
    preferredTime: string | null;
    requestNote: string | null;
    schedule: string | null;
    notes: string | null;
    updatedAt: string | null;
  };
}

const RIASEC_CATALOG = [
  {
    key: "R" as const,
    name: "Realistik",
    shortLabel: "Praktis & Teknis",
    shortTag: "aktivitas praktis",
    strengthTitle: "Berorientasi praktik nyata",
    strengthDesc: "nyaman menangani perangkat, mesin, instalasi, dan penerapan teknis secara langsung.",
    careerBullet: "Merancang, merakit, dan menguji sistem teknis maupun perangkat keras di lapangan.",
  },
  {
    key: "I" as const,
    name: "Investigatif",
    shortLabel: "Analitis",
    shortTag: "analisis & penyelidikan",
    strengthTitle: "Pemikir analitis",
    strengthDesc: "senang memecah masalah menjadi bagian logis dan mencari pola tersembunyi.",
    careerBullet: "Menganalisis persoalan berbasis logika, data, serta riset teknologi mutakhir.",
  },
  {
    key: "A" as const,
    name: "Artistik",
    shortLabel: "Kreatif & Visual",
    shortTag: "ekspresi & gagasan",
    strengthTitle: "Kepekaan estetika & visual",
    strengthDesc: "mampu menuangkan ide orisinal ke dalam karya desain, media, atau tampilan antarmuka.",
    careerBullet: "Menciptakan konsep visual, produk kreatif, dan pengalaman pengguna yang intuitif.",
  },
  {
    key: "S" as const,
    name: "Sosial",
    shortLabel: "Kolaboratif",
    shortTag: "membantu & berkolaborasi",
    strengthTitle: "Kolaboratif & komunikatif",
    strengthDesc: "nyaman bekerja bersama dan menghargai perspektif orang lain dalam proses belajar.",
    careerBullet: "Menghubungkan kebutuhan pengguna, tim, dan masyarakat melalui komunikasi empatik.",
  },
  {
    key: "E" as const,
    name: "Enterprising",
    shortLabel: "Inisiatif & Bisnis",
    shortTag: "inisiatif & memimpin",
    strengthTitle: "Berinisiatif & berorientasi target",
    strengthDesc: "percaya diri mempresentasikan gagasan, mengambil keputusan, dan menggerakkan tim.",
    careerBullet: "Mengelola proyek, strategi bisnis, dan peluang inovasi produk bernilai ekonomi.",
  },
  {
    key: "C" as const,
    name: "Konvensional",
    shortLabel: "Terstruktur & Akurat",
    shortTag: "keteraturan & data",
    strengthTitle: "Teliti & sistematis",
    strengthDesc: "unggul menjaga kerapian data, prosedur operasional, dan ketepatan perhitungan detail.",
    careerBullet: "Mengorganisasi sistem administrasi, laporan keuangan, dan basis data terstruktur.",
  },
];

function getStudyPrepMeta(code: string, category: string) {
  switch (code) {
    case "IF":
      return {
        subtitle: "Teknologi & komputasi",
        snbp: "Matematika Tingkat Lanjut",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan logika dan pemecahan masalah kuantitatif.",
        icon: Code2,
      };
    case "SI":
      return {
        subtitle: "Teknologi & bisnis",
        snbp: "Matematika Tingkat Lanjut",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan pemahaman bacaan dan analisis kasus.",
        icon: Layers,
      };
    case "STAT":
      return {
        subtitle: "Sains & analitik data",
        snbp: "Matematika Tingkat Lanjut",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan interpretasi grafik dan data.",
        icon: BarChart3,
      };
    case "TE":
      return {
        subtitle: "Elektronika & otomasi",
        snbp: "Matematika Tingkat Lanjut & Fisika",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan penalaran logis dan fisika dasar terapan.",
        icon: Cpu,
      };
    case "TM":
      return {
        subtitle: "Rekayasa mekanik & industri",
        snbp: "Matematika Tingkat Lanjut & Fisika",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan analisis mekanika dan penalaran kuantitatif.",
        icon: Wrench,
      };
    case "DKV":
      return {
        subtitle: "Desain & media kreatif",
        snbp: "Seni Budaya & Informatika",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, plus Portofolio Karya",
        utbkTip: "Siapkan portofolio desain visual dan sketsa terbaikmu.",
        icon: Palette,
      };
    case "AK":
      return {
        subtitle: "Keuangan & akuntansi",
        snbp: "Matematika & Ekonomi",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan ketelitian hitung cepat dan analisis data angka.",
        icon: Calculator,
      };
    case "MAN":
      return {
        subtitle: "Bisnis & pemasaran",
        snbp: "Ekonomi & Matematika",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Umum",
        utbkTip: "Latihan pemahaman wacana bisnis dan logika keputusan.",
        icon: TrendingUp,
      };
    default:
      return {
        subtitle: `${category} terapan`,
        snbp: category === "Saintek" ? "Matematika Tingkat Lanjut" : "Ekonomi & Sosiologi",
        utbk: "TPS, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika",
        utbkTip: "Latihan konsisten soal penalaran umum dan literasi.",
        icon: BookOpen,
      };
  }
}

export default function HasilAsesmenPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [data, setData] = useState<AssessmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [counselingModal, setCounselingModal] = useState(false);
  const [campusModalMajor, setCampusModalMajor] = useState<MajorItem | null>(null);
  const [reqTopic, setReqTopic] = useState("Memantapkan pilihan program studi");
  const [reqPreferredTime, setReqPreferredTime] = useState("");
  const [reqNote, setReqNote] = useState("");
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqErrorMsg, setReqErrorMsg] = useState("");
  const [reqSuccessMsg, setReqSuccessMsg] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/assessment/${sessionId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(res.data);
          if (res.data.counseling?.topic) setReqTopic(res.data.counseling.topic);
          if (res.data.counseling?.preferredTime) setReqPreferredTime(res.data.counseling.preferredTime);
          if (res.data.counseling?.requestNote) setReqNote(res.data.counseling.requestNote);
          try {
            localStorage.setItem("arah_last_session_id", sessionId);
          } catch {}
          // Sinkronkan identitas siswa untuk Navbar
          window.dispatchEvent(
            new CustomEvent("arah_student_updated", {
              detail: {
                name: res.data.student?.name,
                className: res.data.student?.className,
                sessionId,
              },
            })
          );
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

  const handleSubmitCounseling = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqSubmitting(true);
    setReqErrorMsg("");
    setReqSuccessMsg("");

    try {
      const res = await fetch(`/api/assessment/${sessionId}/counseling`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: reqTopic,
          preferredTime: reqPreferredTime,
          requestNote: reqNote,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                counseling: result.counseling,
              }
            : prev
        );
        setReqSuccessMsg("Pengajuan pendampingan terkirim! Guru BK akan melihat permintaanmu di dasbor.");
        setTimeout(() => {
          setCounselingModal(false);
          setReqSuccessMsg("");
        }, 1200);
      } else {
        setReqErrorMsg(result.error || "Gagal mengirim pengajuan pendampingan.");
      }
    } catch {
      setReqErrorMsg("Koneksi ke server bermasalah.");
    } finally {
      setReqSubmitting(false);
    }
  };

  const getInitials = (nameStr: string) => {
    if (!nameStr) return "S";
    const parts = nameStr.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">
            Menyusun ringkasan karakter & rekomendasi program studimu...
          </p>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    const isAccessDenied =
      errorMsg.includes("IDOR") || errorMsg.includes("Akses ditolak");
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900">
            {isAccessDenied ? "Akses Hasil Dilindungi" : "Hasil Tidak Ditemukan"}
          </h3>
          <p className="text-sm text-slate-500">
            {errorMsg || "Sesi asesmen tidak valid atau telah kedaluwarsa."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Link
              href="/"
              className="inline-flex px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700"
            >
              Kembali ke Beranda
            </Link>
            {isAccessDenied && (
              <Link
                href="/login-bk"
                className="inline-flex px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200"
              >
                Masuk Guru BK
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { student, scores, dominantRiasec, recommendations } = data;
  const firstName = student.name.trim().split(/\s+/)[0] || student.name;
  const formattedDate = new Date(data.completedAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Sort 6 dimensi RIASEC untuk menemukan Top 3
  const sortedTraits = [...RIASEC_CATALOG]
    .map((item) => ({
      ...item,
      score: scores[item.key],
    }))
    .sort((a, b) => b.score - a.score);

  const top3Traits = sortedTraits.slice(0, 3);
  const top1 = top3Traits[0];
  const top2 = top3Traits[1];

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
        {/* Print Header (Hanya muncul saat cetak / PDF) */}
        <div className="hidden print-only mb-6 border-b-2 border-slate-900 pb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-black text-slate-900">
                LAPORAN PEMETAAN MINAT DAN REKOMENDASI PROGRAM STUDI
              </h1>
              <p className="text-xs text-slate-600">
                Unit Bimbingan dan Konseling (BK) SMKN 4 Padalarang · Aplikasi arah.
              </p>
            </div>
            <div className="text-right text-xs text-slate-500">
              ID Sesi: {sessionId}
              <br />
              Selesai: {formattedDate}
            </div>
          </div>
        </div>

        {/* 1. TOP HEADER & ACTION */}
        <section id="ringkasan" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Tes selesai · {formattedDate}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                {firstName}, ini pilihan untuk potensimu.
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
                Tiga program studi untuk kamu pelajari. Ini awal percakapan, bukan batas pilihanmu.
              </p>
            </div>

            <div className="no-print flex items-center gap-2.5 shrink-0 self-start sm:self-center">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
              >
                <Download className="w-4 h-4" />
                Unduh hasil PDF
              </button>
            </div>
          </div>

          {/* 2. STUDENT PROFILE & TOP 3 PROMINENT INTERESTS CARD */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xs border border-slate-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Profil Siswa (Kiri) */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#EEF2FF] text-[#4F46E5] font-black text-base sm:text-lg flex items-center justify-center shrink-0">
                {getInitials(student.name)}
              </div>
              <div>
                <h2 className="font-black text-slate-900 text-base sm:text-lg leading-tight">
                  {student.name}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {student.className} · NISN {student.nisn}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{student.school}</p>
              </div>
            </div>

            {/* Garis pemisah desktop */}
            <div className="hidden lg:block w-px h-14 bg-slate-100" />

            {/* Peminatan yang paling menonjol (Kanan) */}
            <div className="flex-1 space-y-2.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Peminatan yang paling menonjol
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {top3Traits.map((trait) => (
                  <div key={trait.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{trait.shortLabel}</span>
                      <span className="font-black text-slate-900">{trait.score}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${trait.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-400">
                Ringkasan dari 30 pernyataan · Bahan pengenalan, bukan ujian akademik.
              </p>
            </div>
          </div>
        </section>

        {/* 3. RINGKASAN KARAKTER SISWA */}
        <section className="space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Ringkasan karakter {firstName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Berdasarkan pola jawaban kuesioner. Nilai naratif — bukan diagnosis psikologis.
            </p>
          </div>

          {/* 2 Cards: Keunggulan Minat & Kecenderungan Karier */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left: Keunggulan Minat */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Keunggulan minat
                  </h3>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {top3Traits.map((trait) => (
                    <li key={trait.key} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                      <span>
                        <strong className="text-slate-900">{trait.strengthTitle}</strong> —{" "}
                        {trait.strengthDesc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-bold">
                  {top1.shortLabel} · Berdasarkan pola jawaban kuesioner
                </span>
              </div>
            </div>

            {/* Right: Kecenderungan Karier */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Kecenderungan karier
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Berdasarkan pola minat, {firstName} cenderung cocok dengan peran yang memadukan{" "}
                <span className="font-semibold text-slate-800">{top1.shortTag}</span> dan{" "}
                <span className="font-semibold text-slate-800">{top2.shortTag}</span> — bukan
                bakat yang paling kaku, melainkan arah yang paling selaras untuk digali lebih jauh.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                {top3Traits.map((trait) => (
                  <li key={trait.key} className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{trait.careerBullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kategori Minat - RIASEC Breakdown Card */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Kategori minat - RIASEC
              </h3>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-bold">
                Dominan: {top1.name} · {top2.name} ({dominantRiasec})
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-800">{top1.name}</strong> tampak relevan sebagai
              bahan dialog tentang pola aktivitas {firstName}. Kategori ini tetap terbuka untuk
              dieksplorasi — tidak ada label kepribadian yang tetap.
            </p>

            {/* 6 RIASEC Dimension Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-2 border-t border-slate-100">
              {RIASEC_CATALOG.map((dim) => {
                const isDominant = dim.key === top1.key || dim.key === top2.key;
                const scoreVal = scores[dim.key];

                return (
                  <div
                    key={dim.key}
                    className={`flex items-center justify-between py-1.5 px-2.5 rounded-xl text-xs sm:text-sm ${
                      isDominant ? "bg-indigo-50/70" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-black w-4 ${
                          isDominant ? "text-indigo-700" : "text-slate-700"
                        }`}
                      >
                        {dim.key}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={
                          isDominant ? "font-bold text-indigo-950" : "text-slate-600"
                        }
                      >
                        {dim.name} — {dim.shortTag}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-extrabold ${
                        isDominant ? "text-indigo-600" : "text-slate-400"
                      }`}
                    >
                      {scoreVal}%
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 pt-1">
              Pemetaan ini bersifat sementara untuk eksplorasi, bukan skor RIASEC akademis.
              Gunakan sebagai bahan percakapan bersama guru BK.
            </p>
          </div>
        </section>

        {/* 4. REKOMENDASI PROGRAM STUDI (3 KOLOM SEJAJAR) */}
        <section id="rekomendasi" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Rekomendasi program studi
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pemetaan memadukan kecocokan minat, materi peluang, dan profil kejuruan{" "}
                <span className="font-semibold text-slate-700">{student.className}</span>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {recommendations.slice(0, 3).map((rec, idx) => {
              const isFirst = idx === 0;
              const prep = getStudyPrepMeta(rec.major.code, rec.major.category);
              const IconComp = prep.icon;
              const rankTag =
                idx === 0
                  ? "Pilihan paling selaras"
                  : idx === 1
                  ? "Alternatif eksplorasi 1"
                  : "Alternatif eksplorasi 2";

              return (
                <div
                  key={rec.id}
                  className={`bg-white rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5 transition-all ${
                    isFirst
                      ? "border-2 border-indigo-600 shadow-lg shadow-indigo-100/70"
                      : "border border-slate-200/90 shadow-xs hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Top Pill Tag */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                          isFirst
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {rankTag}
                      </span>
                      {!isFirst && <ChevronRight className="w-4 h-4 text-slate-300" />}
                    </div>

                    {/* Icon & Percentage */}
                    <div className="flex items-center justify-between pt-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          isFirst
                            ? "bg-indigo-50 text-indigo-600"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="text-right">
                        <span className="text-2xl sm:text-3xl font-black text-emerald-600 leading-none">
                          {rec.matchScore}%
                        </span>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                          kecocokan minat
                        </p>
                      </div>
                    </div>

                    {/* Major Name & Bar */}
                    <div className="space-y-2">
                      <div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                          {rec.major.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                          {prep.subtitle}
                        </p>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${rec.matchScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Mengapa cocok untukmu? */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-700">
                        Mengapa cocok untukmu?
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rec.major.matchReasons}
                      </p>
                    </div>

                    {/* Box Mapel Pendukung SNBP & Materi Persiapan UTBK */}
                    <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                          <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Mapel pendukung SNBP</span>
                        </div>
                        <p className="text-xs text-slate-600 pl-5 font-medium">
                          {prep.snbp}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                          <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Materi persiapan UTBK</span>
                        </div>
                        <p className="text-xs text-slate-600 pl-5 leading-relaxed">
                          {prep.utbk}
                        </p>
                        <p className="text-[11px] text-slate-400 pl-5 leading-snug pt-0.5">
                          {prep.utbkTip}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Pilihan karier untuk dipelajari */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-bold text-slate-700">
                      Pilihan karier untuk dipelajari
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {rec.major.careerProspects.slice(0, 3).map((car, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                          <span>{car}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400">
            Mapel pendukung SNBP pada kartu ini mengacu pada Permendikbudristek 345/2022.
            UTBK mengacu ketetapan SNPMB 2026 terbaru sesuai program.
          </p>
        </section>

        {/* 5. EKSPLORASI LEBIH LANJUT (3 KOLOM) */}
        <section id="eksplorasi" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Eksplorasi lebih lanjut
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pelajari detail prodi, kampus penyelenggara, dan panduan seleksi sebelum memutuskan pilihan.
              </p>
            </div>
            <Link
              href="/jurusan"
              className="no-print inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 shrink-0"
            >
              Eksplorasi semua jurusan
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {recommendations.slice(0, 3).map((rec) => {
              const prep = getStudyPrepMeta(rec.major.code, rec.major.category);
              const IconComp = prep.icon;
              const campusNames =
                rec.major.campuses.length > 0
                  ? rec.major.campuses.map((c) => c.shortName).join(", ")
                  : "Berbagai PTN/PTS Terakreditasi";

              return (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200/90 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm leading-tight">
                            {rec.major.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">{prep.subtitle}</p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-emerald-600 shrink-0">
                        {rec.matchScore}%
                      </span>
                    </div>

                    {/* Gambaran Umum */}
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-800">Gambaran Umum</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rec.major.description}
                      </p>
                    </div>

                    {/* Keunggulan & Prospek */}
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-800">Keunggulan & Prospek</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rec.major.passingGradeTip ||
                          `Lulusan memiliki prospek luas di bidang ${rec.major.careerProspects
                            .slice(0, 2)
                            .join(", ")}.`}
                      </p>
                    </div>

                    {/* Kampus Penyelenggara */}
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-800">
                        Kampus Penyelenggara (contoh)
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {campusNames} — verifikasi akreditasi dan daya tampung di laman resmi
                        masing-masing kampus.
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="no-print space-y-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setCampusModalMajor(rec.major)}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50/70 hover:bg-indigo-50/60 text-xs font-bold text-slate-800 hover:text-indigo-700 transition flex items-center justify-center gap-2"
                    >
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      Cek kampus & akreditasi
                    </button>
                    <Link
                      href="/edukasi"
                      className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-indigo-600 transition"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Panduan seleksi SNPMB</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. PANDUAN MEMILIH JALUR SELEKSI */}
        <section
          id="panduan-seleksi"
          className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200/90 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Panduan memilih jalur seleksi
            </h2>
            <Link
              href="/edukasi"
              className="no-print inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 shrink-0"
            >
              Buka Pusat Edukasi Seleksi
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* SNBP */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">SNBP</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Seleksi Nasional Berdasarkan Prestasi. Menggunakan nilai rapor serta prestasi
                  akademik. Tidak ada ujian tulis — daftar melalui PDSS dan SNPMB.
                </p>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 leading-relaxed">
                Perhatikan mata pelajaran pendukung dan persentase kuota yang ditetapkan sekolah.
              </p>
            </div>

            {/* SNBT / UTBK */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">SNBT / UTBK</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Seleksi Nasional Berdasarkan Tes. Ujian UTBK mencakup TPS (Tes Potensi Skolastik)
                  dan Literasi — tidak menguji mapel peminatan secara langsung.
                </p>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 leading-relaxed">
                Latihan logika, pemahaman kuantitatif, dan literasi untuk meningkatkan skor TPS.
              </p>
            </div>

            {/* Seleksi Mandiri */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                    <School className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Seleksi Mandiri</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Diselenggarakan oleh masing-masing PTN/PTS. Persyaratan dan jadwal berbeda setiap
                  kampus — cek laman resmi kampus tujuan.
                </p>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 leading-relaxed">
                Bandingkan biaya pendidikan, beasiswa, dan mekanisme seleksi sebelum mendaftar.
              </p>
            </div>
          </div>

          {/* Info Note Banner */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-indigo-900 text-xs flex items-center gap-2.5">
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              Skor kecocokan minat bukan indikator peluang lolos seleksi. Cek ketentuan terbaru di
              laman resmi SNPMB dan kampus tujuan.
            </span>
          </div>
        </section>

        {/* 7. JADIKAN HASIL INI LANGKAH NYATA & PENGAJUAN PENDAMPINGAN GURU BK */}
        <section className="no-print bg-emerald-50/80 border border-emerald-200/80 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Jadikan hasil ini langkah nyata.
              </h2>
              <ol className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-decimal list-inside">
                <li>Pelajari kurikulum prodi dari kampus tujuan.</li>
                <li>Bandingkan dengan minat, nilai rapor, dan realitasmu.</li>
                <li>Ajukan pendampingan jika kamu ingin berdiskusi langsung dengan Ibu Nenda / Guru BK.</li>
              </ol>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-center">
              <Link
                href="/kampus"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm text-emerald-800 bg-white/80 hover:bg-white border border-emerald-200 transition"
              >
                <School className="w-4 h-4 text-emerald-600" />
                Direktori Kampus
              </Link>
              <button
                type="button"
                onClick={() => setCounselingModal(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition"
              >
                <MessageSquare className="w-4 h-4" />
                {data.counseling && data.counseling.status !== "BELUM_AJUKAN"
                  ? "Kelola Pengajuan Pendampingan"
                  : "Ajukan Pendampingan BK"}
              </button>
            </div>
          </div>

          {/* Status Pendampingan Siswa (Tampil jika siswa sudah mengajukan / terjadwal / selesai) */}
          {data.counseling && data.counseling.status !== "BELUM_AJUKAN" && (
            <div className="bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  Status Pendampingan Guru BK
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    data.counseling.status === "SELESAI"
                      ? "bg-emerald-100 text-emerald-800"
                      : data.counseling.status === "TERJADWAL"
                      ? "bg-indigo-100 text-indigo-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {data.counseling.status === "SELESAI"
                    ? "Sudah Didampingi BK"
                    : data.counseling.status === "TERJADWAL"
                    ? "Terjadwal Konseling"
                    : "Menunggu Konfirmasi Guru BK"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
                {data.counseling.topic && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Topik Pilihanmu
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">{data.counseling.topic}</p>
                    {data.counseling.preferredTime && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Preferensi waktu: {data.counseling.preferredTime}
                      </p>
                    )}
                  </div>
                )}

                {data.counseling.schedule && (
                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                    <span className="text-[10px] font-bold uppercase text-indigo-500 block">
                      Jadwal dari Guru BK
                    </span>
                    <p className="font-bold text-indigo-950 mt-0.5">{data.counseling.schedule}</p>
                    <p className="text-[11px] text-indigo-700 mt-0.5">
                      Lokasi: Ruang BK SMKN 4 Padalarang
                    </p>
                  </div>
                )}
              </div>

              {data.counseling.notes && (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-950">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block mb-1">
                    Catatan & Arahan Guru BK
                  </span>
                  <p className="leading-relaxed">{data.counseling.notes}</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 8. BOTTOM EXPLORATION DISCLAIMER */}
        <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-indigo-900 text-xs flex items-start sm:items-center gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Rekomendasi ini bersifat eksploratif, bukan keputusan penerimaan. Gunakan sebagai bahan
            eksplorasi bersama guru BK. Cek info ketentuan terbaru di laman resmi SNPMB serta kampus
            tujuan.
          </span>
        </div>

        {/* MODAL: CEK KAMPUS & AKREDITASI PER PRODI */}
        {campusModalMajor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs no-print animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 max-h-[85vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Daftar Kampus Penyelenggara
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    {campusModalMajor.name}
                  </h3>
                </div>
                <button
                  onClick={() => setCampusModalMajor(null)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {campusModalMajor.campuses.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{cp.name}</p>
                        <p className="text-xs text-slate-500">
                          {cp.shortName} · {cp.city}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                        {cp.type}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <span className="text-slate-600">
                        Akreditasi: <strong className="text-emerald-700">{cp.accreditation}</strong>
                      </span>
                      <a
                        href={cp.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        Kunjungi Laman Resmi
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Link
                  href="/kampus"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs text-center hover:bg-indigo-700 transition"
                >
                  Buka Direktori Kampus Lengkap
                </Link>
                <button
                  onClick={() => setCampusModalMajor(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AJUKAN PENDAMPINGAN / KONSELING BK */}
        {counselingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs no-print animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900">
                      Ajukan Pendampingan Guru BK
                    </h4>
                    <p className="text-xs text-slate-500">
                      Ibu Nenda, S.Pd. & Tim BK SMKN 4 Padalarang
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setCounselingModal(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
                <p>
                  <strong>Lokasi:</strong> Ruang Bimbingan & Konseling SMKN 4 Padalarang
                </p>
                <p>
                  <strong>Jam Layanan:</strong> Senin – Jumat, 08.00 – 15.00 WIB
                </p>
              </div>

              {reqErrorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {reqErrorMsg}
                </div>
              )}
              {reqSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  {reqSuccessMsg}
                </div>
              )}

              <form onSubmit={handleSubmitCounseling} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Apa yang ingin kamu diskusikan? *
                  </label>
                  <select
                    value={reqTopic}
                    onChange={(e) => setReqTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="Memantapkan pilihan program studi">
                      Memantapkan pilihan program studi
                    </option>
                    <option value="Strategi jalur SNBP / UTBK-SNBT">
                      Strategi jalur SNBP / UTBK-SNBT
                    </option>
                    <option value="Konsultasi kampus tujuan & beasiswa KIP-K">
                      Konsultasi kampus tujuan & beasiswa KIP-K
                    </option>
                    <option value="Masih bingung memadukan minat dengan nilai rapor">
                      Masih bingung memadukan minat dengan nilai rapor
                    </option>
                    <option value="Diskusi karier & persiapan setelah lulus SMK">
                      Diskusi karier & persiapan setelah lulus SMK
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Preferensi Waktu Konseling (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Senin jam istirahat 2 / Rabu sepulang sekolah"
                    value={reqPreferredTime}
                    onChange={(e) => setReqPreferredTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pesan atau Pertanyaan untuk Guru BK (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ceritakan singkat hal yang ingin kamu konsultasikan bersama Ibu..."
                    value={reqNote}
                    onChange={(e) => setReqNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setCounselingModal(false)}
                    className="px-4 py-2.5 rounded-xl font-semibold text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={reqSubmitting}
                    className="flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200 transition disabled:opacity-50"
                  >
                    {reqSubmitting ? "Mengirim Pengajuan..." : "Kirim Pengajuan Pendampingan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
