"use client";

import { useState, useEffect } from "react";
import {
  Search,
  School,
  ExternalLink,
  MapPin,
  Award,
  BookOpen,
  Filter,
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
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Semua");

  useEffect(() => {
    fetch("/api/campuses")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setCampuses(res.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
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

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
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

                  {/* External Link */}
                  <div className="pt-4 border-t border-slate-100">
                    <a
                      href={campus.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Kunjungi Portal PMB Resmi
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
