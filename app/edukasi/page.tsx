import {
  BookOpen,
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  School,
  GraduationCap,
} from "lucide-react";

export default function EdukasiPage() {
  const comparisonData = [
    {
      aspect: "Pendaftaran & Kelayakan",
      ptn: "Terikat jadwal nasional serentak (SNPMB). SNBP dibatasi kuota siswa eligible (akreditasi sekolah).",
      pts: "Pendaftaran mandiri dan dibuka dalam beberapa gelombang (Gelombang 1, 2, 3), sangat fleksibel.",
    },
    {
      aspect: "Mekanisme Seleksi",
      ptn: "SNBP menggunakan nilai rapor sem 1-5 + sertifikat prestasi; UTBK menggunakan skor tes potensi skolastik & literasi.",
      pts: "Menggunakan seleksi nilai rapor (PMDK), tes potensi akademik mandiri (USM), atau wawancara portofolio.",
    },
    {
      aspect: "Sistem Biaya Perkuliahan",
      ptn: "Menggunakan Uang Kuliah Tunggal (UKT) berkeadilan berdasarkan kemampuan ekonomi orang tua.",
      pts: "Biaya Sumbangan Pengembangan (DPP/BPP) dan SKS, namun tersedia banyak beasiswa yayasan penuh & KIP-Kuliah PTS.",
    },
    {
      aspect: "Peluang Bagi Siswa SMK",
      ptn: "Sangat berpeluang pada prodi linier dan jenjang Sarjana Terapan (D4) Politeknik Negeri (POLBAN, PNJ).",
      pts: "Fasilitas laboratorium terapan sangat lengkap dan link-and-match erat dengan industri swasta.",
    },
  ];

  const mythsAndFacts = [
    {
      myth: "Siswa SMK kalah saing dengan SMA saat mendaftar PTN.",
      fact: "Sejak transformasi seleksi nasional, materi UTBK menguji penalaran umum (TPS) bukan tes mata pelajaran SMA murni. Di jalur SNBP vokasi dan SNBT, siswa SMK memiliki hak setara.",
    },
    {
      myth: "Kuliah di Perguruan Tinggi Swasta (PTS) selalu sangat mahal.",
      fact: "Banyak kampus swasta berkualitas (seperti ITENAS Bandung, Tel-U) menyediakan beasiswa prestasi rapor, beasiswa hafidz, beasiswa atlet, dan kuota KIP Kuliah PTS penuh 100%.",
    },
    {
      myth: "Anak SMK hanya bisa memilih jurusan teknik.",
      fact: "Siswa SMK bebas memilih jurusan apapun sesuai bakat sejatinya, baik rumpun Saintek (Informatika, Elektro) maupun Soshum (Manajemen, DKV, Akuntansi).",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Pusat Edukasi Seleksi Masuk
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Pahami jalurnya. Siapkan langkahmu.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Panduan lengkap mengenai SNBP, UTBK-SNBT, dan Jalur PTS untuk membantumu menyusun
            strategi pendaftaran yang sadar, terarah, dan sesuai kemampuan.
          </p>
        </div>

        {/* 3 Jalur Utama Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* SNBP */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-200/80 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                SNBP • Jalur Prestasi PTN
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                Seleksi Nasional Berdasarkan Prestasi
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Jalur seleksi bebas tes tertulis yang menilai konsistensi nilai rapor semester 1 hingga 5,
                didukung sertifikat kejuaraan dan portofolio kejuruan bagi SMK.
              </p>
              <div className="space-y-2 pt-2">
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Biaya pendaftaran 100% gratis ditanggung negara.
                </div>
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Kandidat ditentukan oleh kuota ranking eligible sekolah.
                </div>
              </div>
            </div>
          </div>

          {/* UTBK-SNBT */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-200/80 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                UTBK-SNBT • Jalur Tes PTN
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                Seleksi Nasional Berdasarkan Tes
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ujian tertulis berbasis komputer terpusat yang menguji Tes Potensi Skolastik (TPS),
                literasi bahasa Indonesia, literasi bahasa Inggris, dan penalaran matematika.
              </p>
              <div className="space-y-2 pt-2">
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Dapat diikuti semua siswa tanpa batasan kuota rapor.
                </div>
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Pilihan hingga 4 program studi (akademik & vokasi).
                </div>
              </div>
            </div>
          </div>

          {/* Jalur Mandiri & Beasiswa PTS */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-200/80 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Jalur PTS & Program Beasiswa
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                Seleksi Mandiri Perguruan Tinggi Swasta
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Penerimaan mahasiswa baru langsung oleh universitas swasta unggulan dengan beragam jalur
                penjaringan seperti jalur nilai rapor (PMDK), prestasi seni/olahraga, dan beasiswa yayasan.
              </p>
              <div className="space-y-2 pt-2">
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Waktu penerimaan panjang (bisa daftar lebih awal).
                </div>
                <div className="text-xs text-slate-700 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  Fasilitas perkuliahan modern & kemitraan industri luas.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Komparasi: Dua Jalur, Pertimbangan Berbeda */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900">
              Dua Jalur, Pertimbangan yang Berbeda
            </h3>
            <p className="text-xs text-slate-500">
              Perbandingan objektif antara Perguruan Tinggi Negeri (PTN) dan Swasta (PTS).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 bg-slate-50 rounded-l-xl w-1/4">Aspek</th>
                  <th className="py-3 px-4 bg-indigo-50 text-indigo-900 w-3/8">
                    Perguruan Tinggi Negeri (PTN)
                  </th>
                  <th className="py-3 px-4 bg-emerald-50 text-emerald-900 rounded-r-xl w-3/8">
                    Perguruan Tinggi Swasta (PTS)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {comparisonData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50">
                    <td className="py-4 px-4 font-bold text-slate-800">{row.aspect}</td>
                    <td className="py-4 px-4 text-slate-600 leading-relaxed">{row.ptn}</td>
                    <td className="py-4 px-4 text-slate-600 leading-relaxed">{row.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mitos vs Fakta Anak SMK */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900">
              Mitos vs Fakta Melanjutkan Studi bagi Siswa SMK
            </h3>
            <p className="text-xs text-slate-500">
              Klarifikasi keraguan yang sering dialami oleh siswa SMKN 4 Padalarang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mythsAndFacts.map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
                  <AlertTriangle className="w-4 h-4" /> Mitos:
                </div>
                <p className="text-xs font-semibold text-slate-800 italic">
                  "{item.myth}"
                </p>
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 mb-1">
                    <CheckCircle2 className="w-4 h-4" /> Fakta Sebenarnya:
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.fact}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
