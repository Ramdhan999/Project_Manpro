"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Clock,
  GraduationCap,
  X,
  User,
  SlidersHorizontal,
  ShieldCheck,
  Target,
  HeartHandshake,
  School,
  FileText,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    nisn: "",
    school: "SMKN 4 Padalarang",
    className: "",
    academicYear: "",
    email: "",
    phone: "",
    agree: false,
  });
  const [errorMsg, setErrorMsg] = useState("");

  const academicYearOptions = ["2026/2027", "2025/2026", "2027/2028"];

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
    if (!formData.className) {
      setErrorMsg("Silakan pilih Kelas / Konsentrasi Keahlian terlebih dahulu.");
      return;
    }
    if (!formData.academicYear) {
      setErrorMsg("Silakan pilih Tahun Ajaran terlebih dahulu.");
      return;
    }
    if (!formData.agree) {
      setErrorMsg("Mohon setujui ketentuan privasi untuk melanjutkan.");
      return;
    }

    // Simpan identitas siswa ke localStorage untuk sesi pengerjaan kuesioner
    localStorage.setItem("arah_student_data", JSON.stringify(formData));
    // Pastikan sesi Guru BK sebelumnya (jika ada di browser yang sama) ditutup agar tidak terakses siswa
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setModalOpen(false);
    router.push("/kuesioner");
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-indigo-200/40 via-purple-100/30 to-pink-100/20 blur-3xl -z-10 pointer-events-none" />

      {/* Hero Section (Full Viewport on Desktop & Responsive) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)] flex flex-col justify-between py-6 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center my-auto">
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>LANGKAH KECIL, MASA DEPAN BESAR</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black text-slate-900 tracking-tight leading-[1.12]">
              Masa depanmu,<br className="hidden sm:inline" />
              dimulai dari{" "}
              <span className="text-indigo-600">arah</span><br className="hidden sm:inline" />
              yang tepat.
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed mx-auto lg:mx-0">
              Kenali minat dan potensimu. Temukan program studi yang selaras, lalu rencanakan langkah kuliah bersama guru BK.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 pt-1 justify-center lg:justify-start">
              <button
                id="mulai"
                onClick={() => setModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all transform hover:-translate-y-0.5"
              >
                <ArrowUpRight className="w-5 h-5" />
                Mulai tes minat
              </button>

              <a
                href="#cara-kerja"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm transition"
              >
                Lihat cara kerja
              </a>
            </div>

            {/* Estimate note */}
            <div className="flex items-center justify-center lg:justify-start gap-2 text-xs text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>±10 menit</span>
              <span>·</span>
              <span>30 pernyataan</span>
              <span>·</span>
              <span>Tanpa biaya</span>
            </div>

            {/* Micro Pillars */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-100 text-left">
              <div>
                <p className="text-sm font-bold text-slate-900">Kenali diri</p>
                <p className="text-xs text-slate-500 mt-0.5">Minat & kekuatan</p>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Jelajahi prodi</p>
                <p className="text-xs text-slate-500 mt-0.5">Pilihan yang relevan</p>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Diskusi BK</p>
                <p className="text-xs text-slate-500 mt-0.5">Langkah lebih yakin</p>
              </div>
            </div>
          </div>

          {/* Right Visual Column (Card Photo Ditingkatkan Ukuran & Elegan) */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg lg:max-w-xl">
              {/* Outer soft lavender/indigo card frame */}
              <div className="relative rounded-[2.5rem] bg-gradient-to-tr from-indigo-100/70 via-purple-50/50 to-indigo-50/80 p-4 sm:p-5 lg:p-6 border-2 border-indigo-100 shadow-xl shadow-indigo-100/50">
                <div className="relative rounded-3xl overflow-hidden shadow-lg aspect-[16/10] bg-slate-100">
                  <img
                    src="/images/awal.png"
                    alt="Siswa SMKN 4 Padalarang berdiskusi rencana studi"
                    className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                  />

                  {/* Top-left pill badge */}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-md text-slate-800 text-xs font-bold border border-slate-100">
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    <span>Untuk siswa kelas X–XII</span>
                  </div>

                  {/* Bottom floating card */}
                  <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-[310px] bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">Selangkah lebih kenal dirimu</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">Ada banyak jalan untuk potensimu.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Banner at bottom of Hero (Matching Figma) */}
        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-500 text-center">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Data pribadimu terlindungi. Hasil tes untuk eksplorasi, bukan penentu kelulusan.</span>
        </div>
      </section>

      {/* Section 2: 3 Langkah (Matching Figma) */}
      <section id="cara-kerja" className="bg-white border-y border-slate-100 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold tracking-wider">
              <span>PERJALANANMU DIMULAI DI SINI</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Tiga langkah menuju pilihan yang lebih yakin.
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              Bukan sekadar nama jurusan. Pahami juga alasan di balik pilihanmu.
            </p>
          </div>

          {/* 3 Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 01 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1 transition duration-300 space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-slate-300">01</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900">Ceritakan tentang dirimu</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Isi data singkat agar perjalanan eksplorasimu bisa didampingi guru BK.
                </p>
              </div>
            </div>

            {/* Step 02 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1 transition duration-300 space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-slate-300">02</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900">Kenali minat & caramu berpikir</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Jawab 30 pernyataan dengan jujur. Tidak ada jawaban benar atau salah.
                </p>
              </div>
            </div>

            {/* Step 03 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1 transition duration-300 space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-slate-300">03</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900">Temukan pilihan, susun rencana</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Pelajari rekomendasi prodi, persiapan belajar, dan peluang kariermu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Manfaat Nyata bagi Siswa (Sesuai Bab I & II Proposal) */}
      <section id="manfaat" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#EAF6F3] via-[#F2FAF8] to-[#E6F4F1] border border-[#CEEAE4] p-8 sm:p-12 lg:p-16 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D6EFE9] text-teal-900 text-xs font-bold tracking-wider">
                <span>BUKAN HARUS LANGSUNG TAHU SEMUANYA</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-slate-900 leading-tight">
                Pilihanmu personal.<br />
                Perjalanannya tidak harus sendirian.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Kamu tidak perlu cemas menentukan masa depan. Platform ini dirancang untuk menjawab keraguan siswa SMK agar bisa memilih langkah kuliah dengan tenang dan percaya diri.
              </p>
            </div>

            {/* Right Column: 4 Manfaat Nyata untuk Siswa */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Manfaat 1 */}
              <div className="p-6 rounded-3xl bg-white/95 backdrop-blur-sm border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-200 transition duration-300 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Bukan Ikut-ikutan Teman</h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1">
                    Pilihan jurusan murni dipetakan dari minat dan karakter kerjamu sendiri, bukan karena gengsi atau tren sesaat.
                  </p>
                </div>
              </div>

              {/* Manfaat 2 */}
              <div className="p-6 rounded-3xl bg-white/95 backdrop-blur-sm border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-200 transition duration-300 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Cegah Salah Jurusan</h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1">
                    Menghindari risiko drop out dengan menemukan prodi kuliah yang selaras dengan bekal keahlian vokasi SMK-mu.
                  </p>
                </div>
              </div>

              {/* Manfaat 3 */}
              <div className="p-6 rounded-3xl bg-white/95 backdrop-blur-sm border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-200 transition duration-300 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <School className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Buka Opsi Kampus Luas</h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1">
                    Bukan hanya PTN, temukan kampus PTS berkualitas di Jawa Barat yang memiliki peluang beasiswa dan jalur mandiri.
                  </p>
                </div>
              </div>

              {/* Manfaat 4 */}
              <div className="p-6 rounded-3xl bg-white/95 backdrop-blur-sm border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-200 transition duration-300 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Siap Berdiskusi Yakin</h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1">
                    Unduh laporan hasil tes resmi (PDF) sebagai bukti dan bahan obrolan terarah bersama orang tua dan Guru BK.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Bottom CTA Banner (Matching Figma Deep Indigo Card) */}
      <section className="pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.5rem] bg-gradient-to-r from-[#1E1B4B] via-[#2A2566] to-[#1E1B4B] p-10 sm:p-14 text-white shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
              Tidak perlu menebak.<br />
              Mulai kenali arahmu hari ini.
            </h3>
            <p className="text-sm sm:text-base text-indigo-200">
              Satu tes sederhana untuk membuka lebih banyak kemungkinan.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-[#1E1B4B] bg-white hover:bg-slate-100 shadow-md transition-all transform hover:-translate-y-0.5 text-sm"
            >
              <ArrowRight className="w-4 h-4" />
              Mulai tes minat gratis
            </button>
            <span className="text-[11px] text-indigo-300">
              Jujur pada diri sendiri. Tanpa tekanan.
            </span>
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
                  Nama Lengkap Siswa 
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
                    NISN / NIS 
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
                    Kelas / Konsentrasi Keahlian 
                  </label>
                  <select
                    required
                    value={formData.className}
                    onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="" disabled>-- Pilih Kelas / Keahlian --</option>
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
                    required
                    placeholder="Contoh: SMKN 4 Padalarang"
                    value={formData.school}
                    onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tahun Ajaran 
                  </label>
                  <select
                    required
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="" disabled>-- Pilih Tahun Ajaran --</option>
                    {academicYearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Siswa 
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Contoh: nama@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp 
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 0812378324192"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.agree}
                    onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <span>
                    Saya menyatakan data di atas sudah benar dan menyetujui hasil asesmen digunakan untuk sesi bimbingan bersama Guru BK.
                  </span>
                </label>

                {/* Banner Hijau Reassurance (Muncul saat diceklis, sesuai Gambar 2) */}
                {formData.agree && (
                  <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#E8F7F4] border border-[#BCE8DF] text-teal-800 text-xs transition-all duration-300 animate-fadeIn">
                    <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                    <span className="font-medium">Data hanya untukmu dan guru BK sekolahmu, tidak ditampilkan secara publik.</span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!formData.agree || !formData.className || !formData.academicYear}
                  className={`w-full py-3.5 rounded-2xl font-bold text-white transition-all flex items-center justify-center gap-2 text-sm shadow-md ${
                    formData.agree && formData.className && formData.academicYear
                      ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 cursor-pointer transform hover:-translate-y-0.5"
                      : "bg-slate-300 text-slate-500 shadow-none cursor-not-allowed opacity-60"
                  }`}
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
