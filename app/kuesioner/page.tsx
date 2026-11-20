"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  AlertCircle,
  RotateCcw,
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
  phone?: string;
}

export default function KuesionerPage() {
  const router = useRouter();
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const likertOptions = [
    { value: 1, label: "Sangat Tidak Sesuai", desc: "Sama sekali bukan gaya saya" },
    { value: 2, label: "Kurang Sesuai", desc: "Jarang saya minati" },
    { value: 3, label: "Netral", desc: "Biasa saja / Cukup suka" },
    { value: 4, label: "Sesuai", desc: "Cukup menggambarkan diri saya" },
    { value: 5, label: "Sangat Sesuai", desc: "Sangat saya sukai & nikmati" },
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

  // Simpan progres jawaban ke localStorage secara realtime
  const handleSelectScore = (questionId: number, score: number) => {
    const updated = { ...answers, [questionId]: score };
    setAnswers(updated);
    localStorage.setItem("arah_assessment_progress", JSON.stringify(updated));

    // Otomatis lanjut ke pertanyaan berikutnya jika bukan pertanyaan terakhir
    if (currentIndex < questions.length - 1) {
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 250);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!student) return;

    // Pastikan semua pertanyaan terjawab
    const unanswered = questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      setErrorMsg(
        `Masih ada ${unanswered.length} pertanyaan yang belum kamu jawab. Harap lengkapi semua nomor.`
      );
      // Pindahkan ke nomor pertama yang belum terjawab
      const firstUnansweredIndex = questions.findIndex((q) => !answers[q.id]);
      if (firstUnansweredIndex !== -1) {
        setCurrentIndex(firstUnansweredIndex);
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
        setErrorMsg(result.error || "Gagal menyimpan hasil asesmen.");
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
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">Menyiapkan instrumen kuesioner minat...</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const categoryLabels: Record<string, string> = {
    R: "Realistik (Keteknikan & Fisik)",
    I: "Investigatif (Logika & Analisis)",
    A: "Artistik (Kreativitas & Desain)",
    S: "Sosial (Kolaboratif & Konseling)",
    E: "Enterprising (Bisnis & Kepemimpinan)",
    C: "Konvensional (Terstruktur & Data)",
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Langkah 2 dari 3
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500 font-medium">Asesmen Minat Bakat</span>
          </div>

          <div className="text-right">
            <span className="text-xs font-bold text-slate-700">
              {answeredCount} / {totalQuestions} Terjawab ({progressPercent}%)
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Grid: Question Card + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Active Question Area */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/80 space-y-8">
              {/* Question Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700">
                  Pertanyaan {currentIndex + 1} dari {totalQuestions}
                </span>

                {currentQ && (
                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    Kategori: {categoryLabels[currentQ.category] || currentQ.category}
                  </span>
                )}
              </div>

              {/* Question Text */}
              <div className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  "{currentQ?.text}"
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Pilih opsi di bawah yang paling jujur menggambarkan minat dan kebiasaanmu:
                </p>
              </div>

              {/* Likert Scale Buttons */}
              <div className="space-y-3">
                {likertOptions.map((opt) => {
                  const isSelected = answers[currentQ?.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectScore(currentQ.id, opt.value)}
                      className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-600/20"
                          : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-xl font-bold text-sm flex items-center justify-center transition ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {opt.value}
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${isSelected ? "text-indigo-900" : "text-slate-800"}`}>
                            {opt.label}
                          </p>
                          <p className="text-xs text-slate-500">{opt.desc}</p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Navigation Controls */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
                    currentIndex === 0
                      ? "text-slate-300 cursor-not-allowed"
                      : "text-slate-700 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Sebelumnya
                </button>

                {currentIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition"
                  >
                    Selanjutnya
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 transition disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Menganalisis Hasil...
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
            </div>

            {/* Psychological / Motivational Banner */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-3 text-xs text-indigo-900 leading-relaxed">
              <Sparkles className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Tips Pengisian:</span> Tidak ada jawaban benar atau salah. Jawablah sesuai kepribadian alamimu yang sebenarnya agar rekomendasi jurusan dari sistem akurat dan relevan.
              </div>
            </div>
          </div>

          {/* Right: Student Profile & Question Grid Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Student Card */}
            {student && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Data Peserta Tes
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-tight">{student.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">
                      {student.className} • NISN {student.nisn}
                    </p>
                    <p className="text-[11px] text-slate-400">{student.school}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Kelengkapan Jawaban</span>
                    <span className="font-bold text-indigo-600">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Question Quick-Jump Grid */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Navigasi Butir Soal</span>
                <span className="text-[11px] text-slate-400">Klik untuk lompat</span>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentIndex;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-xl font-bold text-xs transition flex items-center justify-center ${
                        isCurrent
                          ? "ring-2 ring-indigo-600 bg-indigo-600 text-white"
                          : isAnswered
                          ? "bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-indigo-100" />
                  <span>Terjawab</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-slate-100" />
                  <span>Belum</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-md bg-indigo-600" />
                  <span>Aktif</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
