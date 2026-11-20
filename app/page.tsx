"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  ArrowRight,
  BookOpen,
  School,
  Sparkles,
  CheckCircle2,
  Users,
  Award,
  ShieldCheck,
  X,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    nisn: "",
    school: "SMKN 4 Padalarang",
    className: "XII RPL 1",
    academicYear: "2026/2027",
    phone: "",
    agree: true,
  });
  const [errorMsg, setErrorMsg] = useState("");

  const classOptions = [
    "XII RPL 1",
    "XII RPL 2",
    "XII TKJ 1",
    "XII TKJ 2",
    "XII DKV 1",
    "XII DKV 2",
    "XII Otomotif 1",
    "XII Otomotif 2",
    "XII Mesin 1",
    "XII Akuntansi 1",
    "XII Akuntansi 2",
    "XII Bisnis Daring 1",
  ];

  const handleStartTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.nisn.trim()) {
      setErrorMsg("Nama lengkap dan NISN wajib diisi.");
      return;
    }
    if (!formData.agree) {
      setErrorMsg("Mohon setujui ketentuan privasi untuk melanjutkan.");
      return;
    }

    // Simpan identitas siswa ke localStorage untuk sesi pengerjaan kuesioner
    localStorage.setItem("arah_student_data", JSON.stringify(formData));
    setModalOpen(false);
    router.push("/kuesioner");
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-indigo-200/40 via-purple-100/30 to-pink-100/20 blur-3xl -z-10 pointer-events-none" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs sm:text-sm font-semibold shadow-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Platform Rekomendasi Jurusan & Edukasi Kampus</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Masa depanmu, dimulai dari{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                arah yang tepat.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl leading-relaxed mx-auto lg:mx-0">
              Kenali minat dan potensimu melalui asesmen terstandar. Temukan program studi
              perguruan tinggi (PTN & PTS) yang selaras dengan bekal kejuruanmu, lalu
              rencanakan langkah sukses bersama Guru BK SMKN 4 Padalarang.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2 justify-center lg:justify-start">
              <button
                id="mulai"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-300 hover:shadow-indigo-400 transition-all transform hover:-translate-y-0.5"
              >
                Mulai Tes Minat
                <ArrowRight className="w-5 h-5" />
              </button>

              <Link
                href="/jurusan"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 shadow-sm transition"
              >
                Lihat Direktori Jurusan
              </Link>
            </div>

            {/* Micro Highlights */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-left">
              <div>
                <p className="text-2xl font-bold text-slate-900">100%</p>
                <p className="text-xs text-slate-500 font-medium">Akses Mandiri Siswa</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-indigo-600">Top 3-5</p>
                <p className="text-xs text-slate-500 font-medium">Rekomendasi Jurusan</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">PTN & PTS</p>
                <p className="text-xs text-slate-500 font-medium">Jawa Barat & Nasional</p>
              </div>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Visual Card */}
              <div className="relative rounded-3xl bg-white p-6 shadow-2xl shadow-indigo-100 border border-slate-200/80 overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    Hasil Analisis Siswa
                  </span>
                </div>

                <div className="py-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-200">
                      NP
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">Nabila Putri</h4>
                      <p className="text-xs text-slate-500">SMKN 4 Padalarang • XII RPL 1</p>
                    </div>
                  </div>

                  {/* Recommendation Preview Cards */}
                  <div className="space-y-2.5 pt-2">
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 to-indigo-100/60 border border-indigo-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                          Pilihan Utama
                        </span>
                        <p className="text-sm font-bold text-slate-900">Teknik Informatika</p>
                        <p className="text-xs text-slate-600">ITB • ITENAS • POLBAN</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-extrabold text-indigo-600">92%</span>
                        <p className="text-[10px] text-indigo-500 font-medium">Match Score</p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Alternatif Dekat
                        </span>
                        <p className="text-xs font-bold text-slate-800">Sistem Informasi</p>
                      </div>
                      <span className="text-sm font-bold text-slate-700">88%</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Alternatif Berbobot
                        </span>
                        <p className="text-xs font-bold text-slate-800">Sains Data & Statistika</p>
                      </div>
                      <span className="text-sm font-bold text-slate-700">84%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi Guru BK
                  </span>
                  <span>Kode RIASEC: IRC</span>
                </div>
              </div>

              {/* Floating Pill Badge */}
              <div className="absolute -bottom-5 -left-4 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-medium border border-slate-800">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Ada banyak jalan untuk potensimu</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Langkah Mudah Section */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs uppercase font-bold tracking-widest text-indigo-600 mb-2">
              Proses Sederhana & Cepat
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
              3 Langkah Menemukan Arah Kuliahmu
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base">
                01
              </div>
              <h4 className="text-lg font-bold text-slate-900">Kenalan Singkat</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cukup masukkan nama, NISN, dan kelas/jurusan SMK. Tanpa registrasi rumit yang membuang waktu.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base">
                02
              </div>
              <h4 className="text-lg font-bold text-slate-900">Isi Kuesioner Minat</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Jawab butir pertanyaan santai seputar aktivitas favorit dan kecenderungan kerja menggunakan skala 1–5.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base">
                03
              </div>
              <h4 className="text-lg font-bold text-slate-900">Rekomendasi & Konseling</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dapatkan rekomendasi jurusan terbaik, simpan file PDF, dan diskusikan langsung dengan Guru BK sekolah.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pilar Fitur Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <h2 className="text-xs uppercase font-bold tracking-widest text-indigo-600">
            Fitur Komprehensif
          </h2>
          <h3 className="text-3xl font-black text-slate-900">
            Didesain Khusus untuk Kebutuhan SMKN 4 Padalarang
          </h3>
          <p className="text-slate-600 text-base">
            Menggabungkan metode psikometri ilmiah dengan kebutuhan pendataan nyata unit Bimbingan dan Konseling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900">Mesin Aturan RIASEC</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Penalaran logika aturan matematis yang mengkalkulasi kecocokan minat 6 dimensi dengan kurikulum program studi.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <School className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900">Direktori PTN & PTS</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Katalog kampus terakreditasi di Jawa Barat (ITENAS, ITB, UNPAD, Tel-U, POLBAN, dll.) lengkap dengan opsi jalur masuk.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900">Pusat Edukasi Seleksi</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Panduan gamblang perbedaan SNBP, UTBK-SNBT, Jalur Mandiri, dan beasiswa swasta agar siswa tidak salah strategi.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900">Dasbor & Ekspor Excel</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Memudahkan Guru BK memantau peminatan ratusan siswa dan mengunduh rekapan Excel resmi hanya dengan satu klik.
            </p>
          </div>
        </div>
      </section>

      {/* Modal Form Kenalan Diri */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                <Compass className="w-3.5 h-3.5" /> Langkah 1 dari 3
              </div>
              <h3 className="text-2xl font-black text-slate-900">Sebelum mulai, kenalan dulu, yuk!</h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Isi data singkat berikut agar hasil rekomendasi dapat dihubungkan ke sistem bimbingan Guru BK SMKN 4 Padalarang.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleStartTest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Siswa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Nabila Putri Pratama"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    NISN / NIS *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 0068192001"
                    value={formData.nisn}
                    onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kelas / Konsentrasi Keahlian *
                  </label>
                  <select
                    value={formData.className}
                    onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {classOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Asal Sekolah
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={formData.school}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 text-sm cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp (Opsional)
                  </label>
                  <input
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agree}
                    onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    Saya menyetujui hasil asesmen ini direkam untuk keperluan bimbingan konseling Guru BK SMKN 4 Padalarang.
                  </span>
                </label>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2"
                >
                  Lanjutkan ke Kuesioner Minat
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
