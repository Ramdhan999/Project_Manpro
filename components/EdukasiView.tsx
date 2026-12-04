"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  X,
} from "lucide-react";

export interface EduItem {
  id: number;
  type: string;
  title: string;
  subtitle: string | null;
  content: string;
  isPublished: boolean;
}

interface EdukasiViewProps {
  initialItems: EduItem[];
  isBK: boolean;
}

export default function EdukasiView({ initialItems, isBK }: EdukasiViewProps) {
  const router = useRouter();
  const [items, setItems] = useState<EduItem[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EduItem | null>(null);
  const [eType, setEType] = useState("INFO_BEASISWA");
  const [eTitle, setETitle] = useState("");
  const [eSubtitle, setESubtitle] = useState("");
  const [eContent, setEContent] = useState("");
  const [eSaving, setESaving] = useState(false);
  const [eError, setEError] = useState("");

  const mythsAndFacts = items.filter((item) => item.type === "MITOS_FAKTA");
  const infoTipsAndScholarships = items.filter((item) => item.type !== "MITOS_FAKTA");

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

  const reloadItems = async () => {
    const res = await fetch("/api/bk/edukasi");
    const data = await res.json();
    if (data.success && data.data) {
      setItems(data.data);
    }
    router.refresh();
  };

  const openAddModal = () => {
    setEditingItem(null);
    setEType("INFO_BEASISWA");
    setETitle("");
    setESubtitle("");
    setEContent("");
    setEError("");
    setModalOpen(true);
  };

  const openEditModal = (item: EduItem) => {
    setEditingItem(item);
    setEType(item.type);
    setETitle(item.title);
    setESubtitle(item.subtitle || "");
    setEContent(item.content);
    setEError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setESaving(true);
    setEError("");
    try {
      const endpoint = editingItem
        ? `/api/bk/edukasi/${editingItem.id}`
        : "/api/bk/edukasi";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: eType,
          title: eTitle,
          subtitle: eSubtitle,
          content: eContent,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setModalOpen(false);
        await reloadItems();
      } else {
        setEError(result.error || "Gagal menyimpan informasi edukasi.");
      }
    } catch {
      setEError("Gagal menghubungi server.");
    } finally {
      setESaving(false);
    }
  };

  const handleDelete = async (item: EduItem) => {
    if (!window.confirm(`Hapus informasi "${item.title}"?`)) return;
    const res = await fetch(`/api/bk/edukasi/${item.id}`, { method: "DELETE" });
    if (res.ok) await reloadItems();
    else alert("Gagal menghapus informasi edukasi.");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Pusat Edukasi Seleksi Masuk
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Pahami jalurnya. Siapkan langkahmu.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Panduan lengkap mengenai SNBP, UTBK-SNBT, beasiswa, dan Jalur PTS dari tim BK
              SMKN 4 Padalarang untuk membantumu menyusun strategi pendaftaran yang terarah.
            </p>
          </div>

          {isBK && (
            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 w-fit">
                <ShieldCheck className="w-3.5 h-3.5" /> Mode Admin Guru BK
              </span>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Informasi Edukasi
              </button>
            </div>
          )}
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

        {/* Informasi Beasiswa & Tips Terbaru dari Guru BK */}
        {(infoTipsAndScholarships.length > 0 || isBK) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> Info & Pengumuman Guru BK
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Informasi Beasiswa & Strategi Persiapan
                </h3>
                <p className="text-xs text-slate-500">
                  Diperbarui secara berkala oleh Unit Bimbingan dan Konseling SMKN 4 Padalarang.
                </p>
              </div>
              {isBK && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Info / Tips
                </button>
              )}
            </div>

            {infoTipsAndScholarships.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada info beasiswa atau tips yang ditambahkan.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {infoTipsAndScholarships.map((info) => (
                  <div
                    key={info.id}
                    className="p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                          {info.type === "INFO_BEASISWA" ? "Beasiswa & KIP" : "Tips Seleksi"}
                        </span>
                        {info.subtitle && (
                          <span className="text-[11px] font-medium text-slate-400">
                            {info.subtitle}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base flex items-start gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                        <span>{info.title}</span>
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed pl-6">
                        {info.content}
                      </p>
                    </div>

                    {isBK && (
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-indigo-100/80">
                        <button
                          type="button"
                          onClick={() => openEditModal(info)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(info)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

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
        {(mythsAndFacts.length > 0 || isBK) && (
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
              {mythsAndFacts.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
                      <AlertTriangle className="w-4 h-4" /> Mitos:
                    </div>
                    <p className="text-xs font-semibold text-slate-800 italic">
                      &ldquo;{item.title}&rdquo;
                    </p>
                    <div className="pt-2 border-t border-slate-200/80">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 mb-1">
                        <CheckCircle2 className="w-4 h-4" /> Fakta Sebenarnya:
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.content}
                      </p>
                    </div>
                  </div>

                  {isBK && (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3 h-3" /> Hapus
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL ADMIN BK: TAMBAH / EDIT INFORMASI EDUKASI */}
        {isBK && modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900">
                  {editingItem ? "Edit Informasi Edukasi" : "Tambah Informasi Edukasi Baru"}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {eError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {eError}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Konten *
                    </label>
                    <select
                      value={eType}
                      onChange={(e) => setEType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
                    >
                      <option value="INFO_BEASISWA">Info Beasiswa & KIP</option>
                      <option value="TIPS_SELEKSI">Tips & Jadwal Seleksi</option>
                      <option value="MITOS_FAKTA">Mitos vs Fakta SMK</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Label Singkat (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Bantuan Pendidikan"
                      value={eSubtitle}
                      onChange={(e) => setESubtitle(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {eType === "MITOS_FAKTA" ? "Pernyataan Mitos *" : "Judul Informasi *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      eType === "MITOS_FAKTA"
                        ? "Contoh: Masuk PTN lewat jalur vokasi peluangnya kecil..."
                        : "Contoh: Pendaftaran Beasiswa KIP Kuliah 2026 Dibuka!"
                    }
                    value={eTitle}
                    onChange={(e) => setETitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {eType === "MITOS_FAKTA" ? "Fakta Sebenarnya *" : "Penjelasan Lengkap *"}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={eContent}
                    onChange={(e) => setEContent(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={eSaving}
                    className="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {eSaving ? "Menyimpan..." : "Simpan Informasi"}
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
