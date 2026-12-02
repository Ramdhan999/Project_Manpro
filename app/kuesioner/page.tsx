"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  LogOut,
  ShieldCheck,
  Heart,
  HelpCircle,
} from "lucide-react";

interface QuestionItem {
  id: number;
  category: string;
  text: string;
  orderNumber: number;
}

interface StudentInfo {
  name: string;
  nisn: string;
  school: string;
  className: string;
  academicYear?: string;
  email?: string;
  phone?: string;
}

export default function KuesionerPage() {
  const router = useRouter();
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const QUESTIONS_PER_PAGE = 3;
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const likertOptions = [
    { value: 1, label: "Sangat tidak sesuai", short: "Sangat Tidak Sesuai" },
    { value: 2, label: "Tidak sesuai", short: "Kurang Sesuai" },
    { value: 3, label: "Netral", short: "Netral" },
    { value: 4, label: "Sesuai", short: "Sesuai" },
    { value: 5, label: "Sangat sesuai", short: "Sangat Sesuai" },
  ];

  // 1. Muat data identitas siswa dari localStorage
  useEffect(() => {
    const saved = localStorage.getItem("arah_student_data");
    if (!saved) {
      router.push("/#mulai");
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      setStudent(parsed);
    } catch {
      router.push("/#mulai");
      return;
    }

    // Ambil daftar pertanyaan dari API
    fetch("/api/questions")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.questions) {
          setQuestions(data.questions);

          // Cek apakah ada progress tersimpan sementara
          const savedProgress = localStorage.getItem("arah_assessment_progress");
          if (savedProgress) {
            try {
              setAnswers(JSON.parse(savedProgress));
            } catch (e) {}
          }
        } else {
          setErrorMsg("Gagal memuat daftar pertanyaan dari server.");
        }
      })
      .catch((err) => {
        console.error(err);
        setErrorMsg("Koneksi ke server bermasalah.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  // Simpan jawaban ke state dan localStorage (TANPA OTOMATIS PINDAH HALAMAN)
  const handleSelectScore = (questionId: number, score: number) => {
    const updated = { ...answers, [questionId]: score };
    setAnswers(updated);
    localStorage.setItem("arah_assessment_progress", JSON.stringify(updated));
    setErrorMsg("");
  };

  const totalQuestions = questions.length;
  const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);

  // Navigasi batch: Boleh lanjut/pindah walau belum semua dijawab
  const handleNext = () => {
    setErrorMsg("");
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    setErrorMsg("");
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const handleSaveAndExit = () => {
    setExitModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!student) return;

    // Pastikan semua pertanyaan terjawab
    const unanswered = questions.filter((q) => answers[q.id] === undefined);
    if (unanswered.length > 0) {
      setErrorMsg(
        `Masih ada ${unanswered.length} butir yang belum kamu jawab. Harap lengkapi seluruh pernyataan.`
      );
      // Pindahkan ke halaman butir pertama yang belum dijawab
      const firstUnansweredIndex = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstUnansweredIndex !== -1) {
        setCurrentPage(Math.floor(firstUnansweredIndex / QUESTIONS_PER_PAGE));
        window.scrollTo({ top: 100, behavior: "smooth" });
      }
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const formattedAnswers = questions.map((q) => ({
        questionId: q.id,
        category: q.category,
        score: answers[q.id],
      }));

      const res = await fetch("/api/assessment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student,
          answers: formattedAnswers,
        }),
      });

      const result = await res.json();
      if (result.success && result.sessionId) {
        // Hapus progres sementara
        localStorage.removeItem("arah_assessment_progress");
        router.push(`/hasil/${result.sessionId}`);
      } else {
        setErrorMsg(result.error || "Gagal menganalisis hasil asesmen.");
        setSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kegagalan komunikasi dengan server.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Menyiapkan instrumen kuesioner minat...</p>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const currentBatch = questions.slice(
    currentPage * QUESTIONS_PER_PAGE,
    currentPage * QUESTIONS_PER_PAGE + QUESTIONS_PER_PAGE
  );
  const startNum = currentPage * QUESTIONS_PER_PAGE + 1;
  const endNum = Math.min((currentPage + 1) * QUESTIONS_PER_PAGE, totalQuestions);
  const currentScopeNum = Math.min(5, Math.floor(currentPage / 2) + 1);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Stepper (Matching Figma: Data diri -> Tes minat -> Hasil) */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div className="flex items-center gap-6 sm:gap-8 text-xs font-semibold">
            {/* Step 1 */}
            <div className="flex items-center gap-2 text-emerald-700">
              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[10px] font-bold">
                ✓
              </div>
              <span>Data diri</span>
            </div>

            <span className="text-slate-300">──</span>

            {/* Step 2 (Active) */}
            <div className="flex items-center gap-2 text-indigo-600 font-bold">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs shadow-sm shadow-indigo-200">
                2
              </div>
              <span>Tes minat</span>
            </div>

            <span className="text-slate-300">──</span>

            {/* Step 3 */}
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-bold">
                3
              </div>
              <span className="hidden sm:inline">Hasil rekomendasi</span>
            </div>
          </div>

          {/* Top Right: Simpan & Keluar Button (Ungu, Sedikit Lebih Besar) */}
          <button
            onClick={handleSaveAndExit}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-indigo-700 hover:text-indigo-800 bg-white hover:bg-indigo-50 border border-indigo-200 shadow-xs transition transform hover:-translate-y-0.5"
          >
            <LogOut className="w-4 h-4 text-indigo-600" />
            <span>Simpan & keluar</span>
          </button>
        </div>

        {/* Title Header (1 baris penuh ke kanan) */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
            Yuk, kenali dirimu lebih dekat.
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-normal w-full">
            Pilihlah jawaban yang paling menggambarkan dirimu yang sebenarnya. <span className="text-slate-500">Tidak ada jawaban benar atau salah &mdash; kejujuranmu akan menghasilkan rekomendasi yang paling tepat.</span>
          </p>
        </div>

        {/* Progress Bar Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span className="text-slate-600">
              Halaman {currentPage + 1} dari {totalPages || 1} &middot; Pernyataan {startNum}&ndash;{endNum} dari {totalQuestions}
            </span>
            <span className="text-indigo-600 font-bold">{progressPercent}% selesai ({answeredCount}/{totalQuestions})</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2.5 animate-fadeIn">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Grid: Question Card (Batch 3 Soal) + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: 3 Card Terpisah dengan jarak yang pas & kompak */}
          <div className="lg:col-span-8 space-y-3 sm:space-y-3.5">
            {/* Daftar Card Pertanyaan Terpisah */}
            {currentBatch.map((q) => {
              const qAnswer = answers[q.id];
              const isAnswered = qAnswer !== undefined;

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xs border border-slate-200/90 space-y-2.5 sm:space-y-3 hover:border-slate-300 transition-colors"
                >
                  {/* Header Butir Soal */}
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                      Pernyataan {q.orderNumber}
                    </span>
                    {isAnswered ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Sudah dipilih
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-400">
                        Belum dijawab
                      </span>
                    )}
                  </div>

                  {/* Teks Pernyataan (Di-BOLD tapi ukuran proporsional) */}
                  <h3 className="text-slate-900 text-sm sm:text-base font-bold leading-snug">
                    {q.text}
                  </h3>

                  {/* 5 Likert Scale Boxes (Ukuran teks normal & jelas sesuai instruksi) */}
                  <div className="space-y-1.5 pt-0.5">
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                      {likertOptions.map((opt) => {
                        const isSelected = qAnswer === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectScore(q.id, opt.value)}
                            className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all duration-150 flex flex-col items-center justify-between min-h-[70px] sm:min-h-[78px] ${
                              isSelected
                                ? "border-2 border-indigo-600 bg-indigo-50/70 shadow-sm ring-2 sm:ring-4 ring-indigo-600/10"
                                : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/80 bg-white"
                            }`}
                          >
                            {/* Number Indicator */}
                            <div
                              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center transition-colors ${
                                isSelected
                                  ? "bg-indigo-600 text-white shadow-xs"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {opt.value}
                            </div>

                            {/* Text Label (Normal, terbaca jelas & tidak kekecilan) */}
                            <span
                              className={`text-xs sm:text-sm leading-snug font-semibold mt-1 text-center ${
                                isSelected ? "text-indigo-950 font-bold" : "text-slate-700"
                              }`}
                            >
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Indicator Label */}
                    {isAnswered && (
                      <p className="text-xs sm:text-sm font-semibold text-emerald-700 animate-fadeIn pt-0.5">
                        Pilihanmu: {qAnswer} &mdash; {likertOptions.find((o) => o.value === qAnswer)?.label}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Navigation Card Terpisah di Bawah */}
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 shadow-xs border border-slate-200/90 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentPage === 0}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition ${
                  currentPage === 0
                    ? "text-slate-300 border border-slate-100 cursor-not-allowed bg-slate-50"
                    : "text-indigo-600 hover:text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-200 shadow-xs"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 ${currentPage === 0 ? "text-slate-300" : "text-indigo-600"}`} />
                Sebelumnya
              </button>

              {currentPage < totalPages - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-2 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                >
                  Selanjutnya
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Menganalisis Rekomendasi...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Selesai & Lihat Rekomendasi
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Auto-Save Status */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Jawaban tersimpan otomatis di perangkatmu</span>
              <span>·</span>
              <span className="text-emerald-700 font-medium">Online</span>
            </div>

            {/* Reassurance Alert (Gambar 1 Figma) */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Jawaban tetap terlindungi:</span> Jika koneksi terputus, jawaban disimpan sementara di perangkat dan dikirim saat online kembali.
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar (Matching Figma) */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Card 1: Navigasi Butir Soal (Indikator Warna Jelas) */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/90 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">Navigasi Butir Soal</h4>
                  <p className="text-[11px] text-slate-400">Pilih nomor untuk memeriksa jawaban</p>
                </div>
                <span className="text-xs font-extrabold text-indigo-600">
                  {progressPercent}%
                </span>
              </div>

              {/* Grid 6 columns for 30 items */}
              <div className="grid grid-cols-6 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isOnCurrentPage = Math.floor(idx / QUESTIONS_PER_PAGE) === currentPage;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        const targetPage = Math.floor(idx / QUESTIONS_PER_PAGE);
                        setCurrentPage(targetPage);
                        setErrorMsg("");
                        window.scrollTo({ top: 100, behavior: "smooth" });
                      }}
                      className={`h-9 rounded-xl font-extrabold text-xs transition flex items-center justify-center ${
                        isOnCurrentPage
                          ? isAnswered
                            ? "bg-indigo-600 text-white ring-2 ring-indigo-600 ring-offset-2 font-black shadow-sm"
                            : "bg-white text-indigo-600 border-2 border-indigo-600 ring-2 ring-indigo-200 ring-offset-1 font-black shadow-sm"
                          : isAnswered
                          ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
                          : "bg-white text-slate-400 border border-slate-200 hover:border-slate-400 hover:text-slate-600 font-semibold"
                      }`}
                      title={`Pernyataan ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend Indikator */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-indigo-600" />
                  <span className="font-semibold text-slate-700">Sudah</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-white border border-slate-300" />
                  <span className="text-slate-500">Belum</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-white border-2 border-indigo-600" />
                  <span className="font-bold text-indigo-600">Halaman ini</span>
                </div>
              </div>
            </div>

            {/* Card 2: Cakupan Tes Minat (Highlight aktif sesuai nomor soal saat ini) */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/90 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Cakupan Tes Minat
              </span>

              <div className="space-y-2.5">
                {[
                  {
                    num: 1,
                    title: "Minat & Bakat",
                    desc: "Pola aktivitas & ketertarikan",
                  },
                  {
                    num: 2,
                    title: "Gaya Belajar",
                    desc: "Preferensi saat belajar & praktik",
                  },
                  {
                    num: 3,
                    title: "Mata Pelajaran Favorit",
                    desc: "Kecenderungan Saintek / Soshum",
                  },
                  {
                    num: 4,
                    title: "Lingkungan Kerja",
                    desc: "Preferensi suasana & kerja tim",
                  },
                  {
                    num: 5,
                    title: "Nilai & Tujuan Hidup",
                    desc: "Bahan refleksi pilihan prodi",
                  },
                ].map((item) => {
                  const isActive = item.num === currentScopeNum;

                  return (
                    <div
                      key={item.num}
                      className={`flex items-start gap-3 p-2.5 rounded-2xl transition-all duration-200 ${
                        isActive
                          ? "bg-indigo-50/80 border border-indigo-200/80 shadow-xs"
                          : "opacity-60 hover:opacity-80"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 transition-colors ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {item.num}
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className={`text-xs font-bold leading-tight ${isActive ? "text-indigo-950 font-extrabold" : "text-slate-800"}`}>
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Card 3: Kerangka RIASEC (Matching Figma Sidebar) */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/90 space-y-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Kerangka Holland RIASEC
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800">
                  R Realistis
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-100 text-blue-800">
                  I Investigatif
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-100 text-purple-800">
                  A Artistik
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800">
                  S Sosial
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-orange-100 text-orange-800">
                  E Wirausaha
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-100 text-cyan-800">
                  C Konvensional
                </span>
              </div>
            </div>

            {/* Card 4: Jadilah Dirimu Sendiri (Matching Figma Bottom Card) */}
            <div className="bg-gradient-to-br from-indigo-50/70 to-purple-50/60 rounded-3xl p-6 border border-indigo-100 shadow-sm space-y-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/10 text-indigo-700 flex items-center justify-center">
                <Heart className="w-4 h-4 text-indigo-600" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Jadilah dirimu sendiri.</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Minat bisa berkembang, dan hasil ini adalah titik awal untuk mengenal potensi masa depanmu.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="pt-6 pb-12 text-center text-xs text-slate-400">
          Hasilmu hanya dapat diakses olehmu dan guru BK sekolahmu.
        </div>
      </div>

      {/* Modal Konfirmasi Simpan & Keluar */}
      {exitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 animate-scaleUp">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
              <LogOut className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-slate-900">
                Simpan progres & keluar?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Jawabanmu tersimpan otomatis di perangkat ini (<span className="font-bold text-indigo-600">{answeredCount} dari {totalQuestions} terjawab</span>). Kamu bisa kembali kapan saja untuk melanjutkan tanpa kehilangan jawaban.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                Lanjut Mengerjakan
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitModalOpen(false);
                  router.push("/");
                }}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition"
              >
                Ya, Simpan & Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
