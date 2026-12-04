"use client";

import { useState, useEffect } from "react";
import {
  Search,
  BookOpen,
  Briefcase,
  School,
  Filter,
  Scale,
  X,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
} from "lucide-react";

interface CampusSimple {
  id: number;
  name: string;
  shortName: string;
  type: string;
  city: string;
  accreditation: string;
}

interface MajorData {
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
  campuses: CampusSimple[];
}

const RIASEC_OPTIONS = [
  { key: "R", label: "R - Realistik" },
  { key: "I", label: "I - Investigatif" },
  { key: "A", label: "A - Artistik" },
  { key: "S", label: "S - Sosial" },
  { key: "E", label: "E - Enterprising" },
  { key: "C", label: "C - Konvensional" },
];

export default function JurusanPage() {
  const [majors, setMajors] = useState<MajorData[]>([]);
  const [allCampuses, setAllCampuses] = useState<CampusSimple[]>([]);
  const [isBK, setIsBK] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [compareList, setCompareList] = useState<MajorData[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Admin BK Modal State
  const [majorModalOpen, setMajorModalOpen] = useState(false);
  const [editingMajor, setEditingMajor] = useState<MajorData | null>(null);
  const [mCode, setMCode] = useState("");
  const [mName, setMName] = useState("");
  const [mDegree, setMDegree] = useState("S1");
  const [mCategory, setMCategory] = useState("Saintek");
  const [mRiasecPrimary, setMRiasecPrimary] = useState("I");
  const [mRiasecSecondary, setMRiasecSecondary] = useState("R");
  const [mDescription, setMDescription] = useState("");
  const [mMatchReasons, setMMatchReasons] = useState("");
  const [mPassingTip, setMPassingTip] = useState("");
  const [mCoreSubjects, setMCoreSubjects] = useState("");
  const [mCareerProspects, setMCareerProspects] = useState("");
  const [mCampusIds, setMCampusIds] = useState<number[]>([]);
  const [mSaving, setMSaving] = useState(false);
  const [mError, setMError] = useState("");

  const loadMajors = () => {
    setLoading(true);
    fetch("/api/majors")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setMajors(res.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMajors();
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.user?.role === "koordinator_bk") {
          setIsBK(true);
          fetch("/api/campuses")
            .then((cr) => cr.json())
            .then((cd) => {
              if (cd.success && cd.data) setAllCampuses(cd.data);
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const categories = ["Semua", "Saintek", "Soshum", "Vokasi/Terapan"];

  const filteredMajors = majors.filter((m) => {
    const matchesCategory =
      selectedCategory === "Semua" || m.category === selectedCategory;
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleCompare = (major: MajorData) => {
    if (compareList.some((c) => c.id === major.id)) {
      setCompareList(compareList.filter((c) => c.id !== major.id));
    } else {
      if (compareList.length >= 2) {
        alert("Kamu dapat membandingkan maksimal 2 program studi sekaligus.");
        return;
      }
      setCompareList([...compareList, major]);
    }
  };

  const openAddModal = () => {
    setEditingMajor(null);
    setMCode("");
    setMName("");
    setMDegree("S1");
    setMCategory("Saintek");
    setMRiasecPrimary("I");
    setMRiasecSecondary("R");
    setMDescription("");
    setMMatchReasons("");
    setMPassingTip("");
    setMCoreSubjects("");
    setMCareerProspects("");
    setMCampusIds([]);
    setMError("");
    setMajorModalOpen(true);
  };

  const openEditModal = (m: MajorData) => {
    setEditingMajor(m);
    setMCode(m.code);
    setMName(m.name);
    setMDegree(m.degree);
    setMCategory(m.category);
    setMRiasecPrimary(m.riasecPrimary);
    setMRiasecSecondary(m.riasecSecondary || "");
    setMDescription(m.description);
    setMMatchReasons(m.matchReasons);
    setMPassingTip(m.passingGradeTip || "");
    setMCoreSubjects(m.coreSubjects.join(", "));
    setMCareerProspects(m.careerProspects.join(", "));
    setMCampusIds(m.campuses.map((c) => c.id));
    setMError("");
    setMajorModalOpen(true);
  };

  const toggleCampus = (id: number) => {
    setMCampusIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveMajor = async (e: React.FormEvent) => {
    e.preventDefault();
    setMSaving(true);
    setMError("");
    try {
      const endpoint = editingMajor
        ? `/api/bk/majors/${editingMajor.id}`
        : "/api/bk/majors";
      const method = editingMajor ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: mCode,
          name: mName,
          degree: mDegree,
          category: mCategory,
          riasecPrimary: mRiasecPrimary,
          riasecSecondary: mRiasecSecondary,
          description: mDescription,
          matchReasons: mMatchReasons,
          passingGradeTip: mPassingTip,
          coreSubjects: mCoreSubjects.split(",").map((s) => s.trim()).filter(Boolean),
          careerProspects: mCareerProspects.split(",").map((s) => s.trim()).filter(Boolean),
          campusIds: mCampusIds,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setMajorModalOpen(false);
        loadMajors();
      } else {
        setMError(result.error || "Gagal menyimpan program studi.");
      }
    } catch {
      setMError("Gagal menghubungi server.");
    } finally {
      setMSaving(false);
    }
  };

  const handleDeleteMajor = async (m: MajorData) => {
    if (!window.confirm(`Hapus program studi "${m.name}" (${m.code})?`)) return;
    const res = await fetch(`/api/bk/majors/${m.id}`, { method: "DELETE" });
    if (res.ok) loadMajors();
    else alert("Gagal menghapus program studi.");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Eksplorasi Program Studi
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Temukan jurusan yang searah.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Kenali profil keilmuan, mata kuliah yang akan dipelajari, prospek karir masa depan,
              dan daftar perguruan tinggi penyelenggara di Jawa Barat & sekitarnya.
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
                Tambah Program Studi
              </button>
            </div>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari jurusan atau kata kunci..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-slate-400 mr-1 hidden sm:inline" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Compare Floating Banner */}
        {compareList.length > 0 && (
          <div className="sticky top-20 z-40 bg-indigo-900 text-white p-4 rounded-2xl shadow-xl flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-indigo-300" />
              <div>
                <p className="text-xs font-bold">
                  {compareList.length} Jurusan Dipilih untuk Dibandingkan
                </p>
                <p className="text-[11px] text-indigo-200">
                  {compareList.map((c) => c.name).join(" vs ")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCompareList([])}
                className="px-3 py-1.5 rounded-xl text-xs text-indigo-300 hover:text-white"
              >
                Reset
              </button>
              <button
                disabled={compareList.length < 2}
                onClick={() => setCompareModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-white text-indigo-900 text-xs font-bold hover:bg-indigo-50 disabled:opacity-50"
              >
                Bandingkan Sekarang ({compareList.length}/2)
              </button>
            </div>
          </div>
        )}

        {/* Majors Grid */}
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredMajors.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
            <p className="text-slate-500 text-sm">Tidak ditemukan program studi yang sesuai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMajors.map((major) => {
              const isCompared = compareList.some((c) => c.id === major.id);

              return (
                <div
                  key={major.id}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between hover:shadow-md transition space-y-5"
                >
                  <div className="space-y-4">
                    {/* Top tags */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {major.degree} • {major.category}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          RIASEC: {major.riasecPrimary}{major.riasecSecondary || ""}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleCompare(major)}
                          className={`text-xs font-semibold px-3 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                            isCompared
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                          {isCompared ? "Dipilih" : "+ Bandingkan"}
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{major.name}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {major.description}
                      </p>
                    </div>

                    {/* Core Subjects */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> Mata Kuliah Contoh
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {major.coreSubjects.slice(0, 4).map((sub, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Career Prospects */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Briefcase className="w-3 h-3" /> Peluang Karir
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {major.careerProspects.slice(0, 3).map((car, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium"
                          >
                            {car}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Campuses Footer & Admin Controls */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <School className="w-3.5 h-3.5 text-slate-400" />
                        {major.campuses.length} Kampus Rekomendasi
                      </span>
                      <span className="text-[11px] text-indigo-600 font-semibold truncate max-w-[200px]">
                        {major.campuses.map((c) => c.shortName).join(", ")}
                      </span>
                    </div>

                    {isBK && (
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100/80">
                        <button
                          type="button"
                          onClick={() => openEditModal(major)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit Prodi
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMajor(major)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal Komparasi 2 Jurusan */}
        {compareModalOpen && compareList.length === 2 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-4xl w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-xl font-bold text-slate-900">Perbandingan Program Studi</h3>
                </div>
                <button
                  onClick={() => setCompareModalOpen(false)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {compareList.map((c) => (
                  <div key={c.id} className="space-y-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {c.degree} • {c.category}
                      </span>
                      <h4 className="text-lg font-black text-slate-900 mt-1">{c.name}</h4>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-bold text-slate-400 uppercase">Fokus Keilmuan</h5>
                      <p className="text-xs text-slate-700 leading-relaxed mt-1">{c.description}</p>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-bold text-slate-400 uppercase">Mata Kuliah Inti</h5>
                      <ul className="text-xs text-slate-600 list-disc list-inside mt-1 space-y-0.5">
                        {c.coreSubjects.slice(0, 5).map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-bold text-slate-400 uppercase">Peluang Karir</h5>
                      <ul className="text-xs text-slate-600 list-disc list-inside mt-1 space-y-0.5">
                        {c.careerProspects.slice(0, 4).map((car, idx) => (
                          <li key={idx}>{car}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-bold text-slate-400 uppercase">Kampus Rekomendasi</h5>
                      <p className="text-xs font-semibold text-indigo-700 mt-1">
                        {c.campuses.map((cp) => cp.shortName).join(" • ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setCompareModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                >
                  Tutup Perbandingan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL ADMIN BK: TAMBAH / EDIT PROGRAM STUDI */}
        {isBK && majorModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900">
                  {editingMajor ? `Edit Jurusan: ${editingMajor.name}` : "Tambah Program Studi Baru"}
                </h3>
                <button
                  onClick={() => setMajorModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {mError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {mError}
                </div>
              )}

              <form onSubmit={handleSaveMajor} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kode Prodi *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: TI / BD"
                      value={mCode}
                      onChange={(e) => setMCode(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm uppercase"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Program Studi *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bisnis Digital"
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jenjang</label>
                    <select
                      value={mDegree}
                      onChange={(e) => setMDegree(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="S1">S1</option>
                      <option value="D4">D4 (Sarjana Terapan)</option>
                      <option value="D3">D3</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Rumpun</label>
                    <select
                      value={mCategory}
                      onChange={(e) => setMCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="Saintek">Saintek</option>
                      <option value="Soshum">Soshum</option>
                      <option value="Vokasi/Terapan">Vokasi/Terapan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">RIASEC 1 *</label>
                    <select
                      value={mRiasecPrimary}
                      onChange={(e) => setMRiasecPrimary(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      {RIASEC_OPTIONS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">RIASEC 2</label>
                    <select
                      value={mRiasecSecondary}
                      onChange={(e) => setMRiasecSecondary(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="">(Tidak Ada)</option>
                      {RIASEC_OPTIONS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gambaran Umum Program Studi *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={mDescription}
                    onChange={(e) => setMDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alasan Kecocokan
                  </label>
                  <textarea
                    rows={2}
                    value={mMatchReasons}
                    onChange={(e) => setMMatchReasons(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mata Kuliah Contoh (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      placeholder="Algoritma, Basis Data..."
                      value={mCoreSubjects}
                      onChange={(e) => setMCoreSubjects(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Peluang Karier (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      placeholder="Software Engineer, Product Manager..."
                      value={mCareerProspects}
                      onChange={(e) => setMCareerProspects(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tips Peluang / Passing Grade
                  </label>
                  <input
                    type="text"
                    value={mPassingTip}
                    onChange={(e) => setMPassingTip(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                {allCampuses.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kampus Penyelenggara
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allCampuses.map((c) => {
                        const checked = mCampusIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleCampus(c.id)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {c.shortName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setMajorModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={mSaving}
                    className="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {mSaving ? "Menyimpan..." : "Simpan Program Studi"}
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
