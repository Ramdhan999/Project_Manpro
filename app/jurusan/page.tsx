"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  Briefcase,
  School,
  ArrowRight,
  Filter,
  Check,
  Scale,
  X,
  Compass,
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

export default function JurusanPage() {
  const [majors, setMajors] = useState<MajorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [compareList, setCompareList] = useState<MajorData[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/majors")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setMajors(res.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["Semua", "Saintek", "Soshum"];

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

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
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

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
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

          {/* Category Filter Pills */}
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
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {major.degree} • {major.category}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          RIASEC: {major.riasecPrimary}{major.riasecSecondary || ""}
                        </span>
                      </div>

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

                  {/* Campuses Footer */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <School className="w-3.5 h-3.5 text-slate-400" />
                      {major.campuses.length} Kampus Rekomendasi
                    </span>
                    <span className="text-[11px] text-indigo-600 font-semibold truncate max-w-[200px]">
                      {major.campuses.map((c) => c.shortName).join(", ")}
                    </span>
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

              {/* Comparison Side-by-Side Grid */}
              <div className="grid grid-cols-2 gap-6">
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
      </div>
    </div>
  );
}
