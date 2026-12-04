"use client";

import { useState, useEffect } from "react";
import {
  Search,
  ExternalLink,
  MapPin,
  Award,
  BookOpen,
  Filter,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  X,
} from "lucide-react";

interface MajorSimple {
  id: number;
  name: string;
  degree: string;
  category: string;
}

interface CampusData {
  id: number;
  name: string;
  shortName: string;
  type: string;
  city: string;
  province: string;
  accreditation: string;
  websiteUrl: string;
  admissionPaths: string[];
  majors: MajorSimple[];
}

export default function KampusPage() {
  const [campuses, setCampuses] = useState<CampusData[]>([]);
  const [isBK, setIsBK] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Semua");

  // Modal Admin BK State
  const [campusModalOpen, setCampusModalOpen] = useState(false);
  const [editingCampus, setEditingCampus] = useState<CampusData | null>(null);
  const [cName, setCName] = useState("");
  const [cShortName, setCShortName] = useState("");
  const [cType, setCType] = useState("PTN");
  const [cCity, setCCity] = useState("");
  const [cProvince, setCProvince] = useState("Jawa Barat");
  const [cAccreditation, setCAccreditation] = useState("Unggul");
  const [cWebsite, setCWebsite] = useState("");
  const [cPaths, setCPaths] = useState("SNBP, UTBK-SNBT, Seleksi Mandiri");
  const [cSaving, setCSaving] = useState(false);
  const [cError, setCError] = useState("");

  const loadCampuses = () => {
    setLoading(true);
    fetch("/api/campuses")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setCampuses(res.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCampuses();
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.user?.role === "koordinator_bk") setIsBK(true);
      })
      .catch(() => {});
  }, []);

  const typeOptions = ["Semua", "PTN", "PTS"];

  const filteredCampuses = campuses.filter((c) => {
    const matchesType =
      selectedType === "Semua" ||
      (selectedType === "PTN" && (c.type === "PTN" || c.type === "PTN-BH")) ||
      (selectedType === "PTS" && c.type === "PTS");

    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.shortName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.city.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  const openAddModal = () => {
    setEditingCampus(null);
    setCName("");
    setCShortName("");
    setCType("PTN");
    setCCity("");
    setCProvince("Jawa Barat");
    setCAccreditation("Unggul");
    setCWebsite("https://");
    setCPaths("SNBP, UTBK-SNBT, Seleksi Mandiri");
    setCError("");
    setCampusModalOpen(true);
  };

  const openEditModal = (c: CampusData) => {
    setEditingCampus(c);
    setCName(c.name);
    setCShortName(c.shortName);
    setCType(c.type);
    setCCity(c.city);
    setCProvince(c.province);
    setCAccreditation(c.accreditation);
    setCWebsite(c.websiteUrl);
    setCPaths(c.admissionPaths.join(", "));
    setCError("");
    setCampusModalOpen(true);
  };

  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    setCSaving(true);
    setCError("");
    try {
      const endpoint = editingCampus
        ? `/api/bk/campuses/${editingCampus.id}`
        : "/api/bk/campuses";
      const method = editingCampus ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cName,
          shortName: cShortName,
          type: cType,
          city: cCity,
          province: cProvince,
          accreditation: cAccreditation,
          websiteUrl: cWebsite,
          admissionPaths: cPaths.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setCampusModalOpen(false);
        loadCampuses();
      } else {
        setCError(result.error || "Gagal menyimpan data kampus.");
      }
    } catch {
      setCError("Gagal menghubungi server.");
    } finally {
      setCSaving(false);
    }
  };

  const handleDeleteCampus = async (c: CampusData) => {
    if (!window.confirm(`Hapus kampus "${c.name}" dari direktori?`)) return;
    const res = await fetch(`/api/bk/campuses/${c.id}`, { method: "DELETE" });
    if (res.ok) loadCampuses();
    else alert("Gagal menghapus kampus.");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Direktori Perguruan Tinggi
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Kenali kampus, buka kemungkinan.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Eksplorasi pilihan Perguruan Tinggi Negeri (PTN) dan Perguruan Tinggi Swasta (PTS)
              unggulan di Jawa Barat dan sekitarnya, lengkap dengan akreditasi dan jalur seleksi resmi.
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
                Tambah Kampus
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
              placeholder="Cari nama kampus atau kota..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-slate-400 mr-1 hidden sm:inline" />
            {typeOptions.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedType === t
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Campuses Grid */}
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredCampuses.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
            <p className="text-slate-500 text-sm">Tidak ditemukan kampus yang sesuai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampuses.map((campus) => {
              const isPTN = campus.type.includes("PTN");

              return (
                <div
                  key={campus.id}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between hover:shadow-md transition space-y-5"
                >
                  <div className="space-y-4">
                    {/* Header Badges */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isPTN
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {campus.type}
                      </span>

                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                        <Award className="w-3 h-3" /> Akreditasi: {campus.accreditation}
                      </span>
                    </div>

                    {/* Campus Name & City */}
                    <div>
                      <h3 className="text-lg font-black text-slate-900 leading-snug">
                        {campus.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {campus.city}, {campus.province}
                      </p>
                    </div>

                    {/* Admission Pathways */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Jalur Masuk Tersedia
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {campus.admissionPaths.map((p, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Sample Majors */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> Contoh Program Studi
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {campus.majors.slice(0, 4).map((m) => (
                          <span
                            key={m.id}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-50/70 text-indigo-800"
                          >
                            {m.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* External Link & Admin Controls */}
                  <div className="pt-4 border-t border-slate-100 space-y-2.5">
                    <a
                      href={campus.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Kunjungi Portal PMB Resmi
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>

                    {isBK && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(campus)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit Kampus
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCampus(campus)}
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

        {/* MODAL ADMIN BK: TAMBAH / EDIT KAMPUS */}
        {isBK && campusModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900">
                  {editingCampus ? `Edit Kampus: ${editingCampus.shortName}` : "Tambah Kampus Baru"}
                </h3>
                <button
                  onClick={() => setCampusModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {cError}
                </div>
              )}

              <form onSubmit={handleSaveCampus} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Resmi Perguruan Tinggi *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Politeknik Negeri Bandung"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Singkatan *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: POLBAN"
                      value={cShortName}
                      onChange={(e) => setCShortName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jenis</label>
                    <select
                      value={cType}
                      onChange={(e) => setCType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
                    >
                      <option value="PTN-BH">PTN-BH</option>
                      <option value="PTN">PTN</option>
                      <option value="PTS">PTS</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Kota *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bandung Barat"
                      value={cCity}
                      onChange={(e) => setCCity(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Akreditasi</label>
                    <select
                      value={cAccreditation}
                      onChange={(e) => setCAccreditation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
                    >
                      <option value="Unggul">Unggul</option>
                      <option value="A">A</option>
                      <option value="Baik Sekali">Baik Sekali</option>
                      <option value="B">B</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    URL Website Resmi *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.polban.ac.id"
                    value={cWebsite}
                    onChange={(e) => setCWebsite(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jalur Masuk (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    placeholder="SNBP, UTBK-SNBT, Jalur Mandiri"
                    value={cPaths}
                    onChange={(e) => setCPaths(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setCampusModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={cSaving}
                    className="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {cSaving ? "Menyimpan..." : "Simpan Data Kampus"}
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
