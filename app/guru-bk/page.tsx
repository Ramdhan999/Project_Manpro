"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileSpreadsheet,
  LogOut,
  Search,
  Eye,
  X,
  Plus,
  Pencil,
  Trash2,
  ClipboardList,
  BookOpen,
  MessageSquare,
  Phone,
  Mail,
  School,
  Compass,
  Sparkles,
  ExternalLink,
  User,
  ShieldCheck,
} from "lucide-react";
import SecurityAuditPanel from "@/components/SecurityAuditPanel";

interface StudentSessionItem {
  id: string;
  no: number;
  studentId: number;
  nisn: string;
  name: string;
  className: string;
  school: string;
  academicYear: string;
  email: string;
  phone: string;
  completedAt: string;
  dominantRiasec: string;
  primaryRecommendation: string;
  primaryScore: number;
  secondaryRecommendation: string;
  secondaryScore: number;
  tertiaryRecommendation: string;
  tertiaryScore: number;
  counselingStatus: string;
  status: string;
  counselingTopic: string;
  counselingPreferredTime: string;
  counselingRequestNote: string;
  counselingSchedule: string;
  counselingNotes: string;
}

interface DashboardMetrics {
  totalStudents: number;
  totalMapped: number;
  pendingCounseling: number;
  completedCounseling: number;
}

interface QuestionItem {
  id: number;
  category: string;
  text: string;
  orderNumber: number;
}

interface MajorAdminItem {
  id: number;
  code: string;
  name: string;
  degree: string;
  category: string;
  riasecPrimary: string;
  riasecSecondary: string;
  description: string;
  matchReasons: string;
  passingGradeTip: string;
  coreSubjects: string[];
  careerProspects: string[];
  campusIds: number[];
  campuses: { id: number; shortName: string; name: string }[];
}

interface CampusAdminItem {
  id: number;
  name: string;
  shortName: string;
  type: string;
  city: string;
  province: string;
  accreditation: string;
  websiteUrl: string;
  admissionPaths: string[];
  majorsCount: number;
}

interface EduAdminItem {
  id: number;
  type: string;
  title: string;
  subtitle: string | null;
  content: string;
  isPublished: boolean;
}

const RIASEC_OPTIONS = [
  { key: "R", label: "R - Realistik", badge: "bg-amber-100 text-amber-800" },
  { key: "I", label: "I - Investigatif", badge: "bg-indigo-100 text-indigo-800" },
  { key: "A", label: "A - Artistik", badge: "bg-purple-100 text-purple-800" },
  { key: "S", label: "S - Sosial", badge: "bg-emerald-100 text-emerald-800" },
  { key: "E", label: "E - Enterprising", badge: "bg-orange-100 text-orange-800" },
  { key: "C", label: "C - Konvensional", badge: "bg-cyan-100 text-cyan-800" },
];

function formatWaLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  if (digits.startsWith("62")) return `https://wa.me/${digits}`;
  return `https://wa.me/${digits}`;
}

export default function DasborBKPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "siswa" | "soal" | "jurusan" | "kampus" | "edukasi" | "keamanan"
  >("siswa");

  // State Pemantauan Siswa & Pendampingan
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [sessions, setSessions] = useState<StudentSessionItem[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedCounseling, setSelectedCounseling] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Modal Detail & Pendampingan Siswa
  const [detailModalItem, setDetailModalItem] = useState<StudentSessionItem | null>(null);
  const [editStatus, setEditStatus] = useState("BELUM_AJUKAN");
  const [editSchedule, setEditSchedule] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingCounseling, setSavingCounseling] = useState(false);
  const [counselingFeedback, setCounselingFeedback] = useState("");

  // State Kelola Bank Soal
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState("SEMUA");
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);
  const [qCategory, setQCategory] = useState("R");
  const [qText, setQText] = useState("");
  const [qOrder, setQOrder] = useState<string>("");
  const [qSaving, setQSaving] = useState(false);
  const [qError, setQError] = useState("");

  // State Kelola Eksplorasi Jurusan
  const [majors, setMajors] = useState<MajorAdminItem[]>([]);
  const [majorsLoading, setMajorsLoading] = useState(false);
  const [majorModalOpen, setMajorModalOpen] = useState(false);
  const [editingMajor, setEditingMajor] = useState<MajorAdminItem | null>(null);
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

  // State Kelola Direktori Kampus
  const [campuses, setCampuses] = useState<CampusAdminItem[]>([]);
  const [campusesLoading, setCampusesLoading] = useState(false);
  const [campusModalOpen, setCampusModalOpen] = useState(false);
  const [editingCampus, setEditingCampus] = useState<CampusAdminItem | null>(null);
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

  // State Kelola Pusat Edukasi
  const [eduItems, setEduItems] = useState<EduAdminItem[]>([]);
  const [eduLoading, setEduLoading] = useState(false);
  const [eduModalOpen, setEduModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<EduAdminItem | null>(null);
  const [eType, setEType] = useState("INFO_BEASISWA");
  const [eTitle, setETitle] = useState("");
  const [eSubtitle, setESubtitle] = useState("");
  const [eContent, setEContent] = useState("");
  const [eSaving, setESaving] = useState(false);
  const [eError, setEError] = useState("");

  const handleUnauthorized = (res: Response) => {
    if (res.status === 401) {
      router.push("/login-bk");
      throw new Error("Unauthorized");
    }
  };

  const fetchDashboardData = () => {
    setLoading(true);
    let url = "/api/bk/dashboard?";
    if (selectedClass) url += `class=${encodeURIComponent(selectedClass)}&`;
    if (selectedCounseling) url += `counseling=${encodeURIComponent(selectedCounseling)}&`;
    if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}`;

    fetch(url)
      .then((res) => {
        handleUnauthorized(res);
        return res.json();
      })
      .then((res) => {
        if (res.success) {
          setCurrentUser(res.currentUser);
          setMetrics(res.metrics);
          setClasses(res.classes || []);
          setSessions(res.data || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const fetchQuestions = () => {
    setQuestionsLoading(true);
    fetch("/api/bk/questions")
      .then((res) => {
        handleUnauthorized(res);
        return res.json();
      })
      .then((res) => {
        if (res.success && res.questions) setQuestions(res.questions);
      })
      .catch((err) => console.error(err))
      .finally(() => setQuestionsLoading(false));
  };

  const fetchMajors = () => {
    setMajorsLoading(true);
    fetch("/api/bk/majors")
      .then((res) => {
        handleUnauthorized(res);
        return res.json();
      })
      .then((res) => {
        if (res.success && res.data) setMajors(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setMajorsLoading(false));
  };

  const fetchCampuses = () => {
    setCampusesLoading(true);
    fetch("/api/bk/campuses")
      .then((res) => {
        handleUnauthorized(res);
        return res.json();
      })
      .then((res) => {
        if (res.success && res.data) setCampuses(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setCampusesLoading(false));
  };

  const fetchEduItems = () => {
    setEduLoading(true);
    fetch("/api/bk/edukasi")
      .then((res) => {
        handleUnauthorized(res);
        return res.json();
      })
      .then((res) => {
        if (res.success && res.data) setEduItems(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setEduLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedClass, selectedCounseling]);

  useEffect(() => {
    if (activeTab === "soal" && questions.length === 0) fetchQuestions();
    if (activeTab === "jurusan") {
      if (majors.length === 0) fetchMajors();
      if (campuses.length === 0) fetchCampuses();
    }
    if (activeTab === "kampus" && campuses.length === 0) fetchCampuses();
    if (activeTab === "edukasi" && eduItems.length === 0) fetchEduItems();
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboardData();
  };

  // --- Handlers Pendampingan ---
  const openDetailModal = (item: StudentSessionItem) => {
    setDetailModalItem(item);
    setEditStatus(item.counselingStatus || "BELUM_AJUKAN");
    setEditSchedule(item.counselingSchedule || "");
    setEditNotes(item.counselingNotes || "");
    setCounselingFeedback("");
  };

  const handleSaveCounseling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailModalItem) return;
    setSavingCounseling(true);
    setCounselingFeedback("");

    try {
      const res = await fetch(`/api/bk/counseling/${detailModalItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          schedule: editSchedule,
          notes: editNotes,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setCounselingFeedback("Status & catatan pendampingan berhasil disimpan!");
        fetchDashboardData();
        setTimeout(() => {
          setDetailModalItem(null);
          setCounselingFeedback("");
        }, 900);
      } else {
        setCounselingFeedback(result.error || "Gagal menyimpan pembaruan.");
      }
    } catch {
      setCounselingFeedback("Koneksi ke server gagal.");
    } finally {
      setSavingCounseling(false);
    }
  };

  // --- Handlers Bank Soal ---
  const openAddQuestionModal = () => {
    setEditingQuestion(null);
    setQCategory("R");
    setQText("");
    setQOrder(String(questions.length + 1));
    setQError("");
    setQuestionModalOpen(true);
  };

  const openEditQuestionModal = (q: QuestionItem) => {
    setEditingQuestion(q);
    setQCategory(q.category);
    setQText(q.text);
    setQOrder(String(q.orderNumber));
    setQError("");
    setQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qText.trim().length < 10) {
      setQError("Teks pernyataan soal minimal 10 karakter.");
      return;
    }
    setQSaving(true);
    setQError("");
    try {
      const endpoint = editingQuestion
        ? `/api/bk/questions/${editingQuestion.id}`
        : "/api/bk/questions";
      const method = editingQuestion ? "PUT" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: qCategory,
          text: qText.trim(),
          orderNumber: qOrder ? Number(qOrder) : undefined,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setQuestionModalOpen(false);
        fetchQuestions();
      } else {
        setQError(result.error || "Gagal menyimpan pernyataan soal.");
      }
    } catch {
      setQError("Gagal menghubungi server.");
    } finally {
      setQSaving(false);
    }
  };

  const handleDeleteQuestion = async (q: QuestionItem) => {
    if (!window.confirm(`Hapus pernyataan #${q.orderNumber}?\n"${q.text}"`)) return;
    const res = await fetch(`/api/bk/questions/${q.id}`, { method: "DELETE" });
    if (res.ok) fetchQuestions();
    else alert("Gagal menghapus soal.");
  };

  // --- Handlers Eksplorasi Jurusan ---
  const openAddMajorModal = () => {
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

  const openEditMajorModal = (m: MajorAdminItem) => {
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
    setMCampusIds(m.campusIds || []);
    setMError("");
    setMajorModalOpen(true);
  };

  const toggleMajorCampus = (id: number) => {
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

      const coreArr = mCoreSubjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const careerArr = mCareerProspects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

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
          coreSubjects: coreArr,
          careerProspects: careerArr,
          campusIds: mCampusIds,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setMajorModalOpen(false);
        fetchMajors();
      } else {
        setMError(result.error || "Gagal menyimpan program studi.");
      }
    } catch {
      setMError("Gagal menghubungi server.");
    } finally {
      setMSaving(false);
    }
  };

  const handleDeleteMajor = async (m: MajorAdminItem) => {
    if (!window.confirm(`Hapus program studi "${m.name}" (${m.code})?`)) return;
    const res = await fetch(`/api/bk/majors/${m.id}`, { method: "DELETE" });
    if (res.ok) fetchMajors();
    else alert("Gagal menghapus program studi.");
  };

  // --- Handlers Direktori Kampus ---
  const openAddCampusModal = () => {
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

  const openEditCampusModal = (c: CampusAdminItem) => {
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

      const pathsArr = cPaths
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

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
          admissionPaths: pathsArr,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setCampusModalOpen(false);
        fetchCampuses();
      } else {
        setCError(result.error || "Gagal menyimpan data kampus.");
      }
    } catch {
      setCError("Gagal menghubungi server.");
    } finally {
      setCSaving(false);
    }
  };

  const handleDeleteCampus = async (c: CampusAdminItem) => {
    if (!window.confirm(`Hapus kampus "${c.name}" dari direktori?`)) return;
    const res = await fetch(`/api/bk/campuses/${c.id}`, { method: "DELETE" });
    if (res.ok) fetchCampuses();
    else alert("Gagal menghapus kampus.");
  };

  // --- Handlers Pusat Edukasi ---
  const openAddEduModal = () => {
    setEditingEdu(null);
    setEType("INFO_BEASISWA");
    setETitle("");
    setESubtitle("");
    setEContent("");
    setEError("");
    setEduModalOpen(true);
  };

  const openEditEduModal = (item: EduAdminItem) => {
    setEditingEdu(item);
    setEType(item.type);
    setETitle(item.title);
    setESubtitle(item.subtitle || "");
    setEContent(item.content);
    setEError("");
    setEduModalOpen(true);
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    setESaving(true);
    setEError("");
    try {
      const endpoint = editingEdu
        ? `/api/bk/edukasi/${editingEdu.id}`
        : "/api/bk/edukasi";
      const method = editingEdu ? "PUT" : "POST";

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
        setEduModalOpen(false);
        fetchEduItems();
      } else {
        setEError(result.error || "Gagal menyimpan informasi edukasi.");
      }
    } catch {
      setEError("Gagal menghubungi server.");
    } finally {
      setESaving(false);
    }
  };

  const handleDeleteEdu = async (item: EduAdminItem) => {
    if (!window.confirm(`Hapus informasi "${item.title}"?`)) return;
    const res = await fetch(`/api/bk/edukasi/${item.id}`, { method: "DELETE" });
    if (res.ok) fetchEduItems();
    else alert("Gagal menghapus informasi edukasi.");
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const response = await fetch("/api/bk/export");
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Rekap_Peminatan_Siswa_SMKN4_Padalarang.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert("Gagal mengunduh file Excel.");
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login-bk");
  };

  const getStatusBadgeStyle = (code: string) => {
    switch (code) {
      case "MENGAJUKAN":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "TERJADWAL":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "SELESAI":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const filteredQuestions =
    filterCategory === "SEMUA"
      ? questions
      : questions.filter((q) => q.category === filterCategory);

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Top Header & User Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Panel Admin & Konseling Guru BK
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Setiap siswa, punya arah.
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Selamat bertugas,{" "}
              <span className="font-bold text-slate-800">
                {currentUser?.name || "Guru BK"}
              </span>{" "}
              ({currentUser?.email})
            </p>
            {currentUser && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  RBAC: {currentUser.role === "koordinator_bk" ? "Koordinator BK" : "Guru BK"}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                  ABAC Scope: Kelas {currentUser.assignedGrades || "XII"} · {currentUser.school || "SMKN 4 Padalarang"}
                </span>
                {currentUser.authMethod && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-semibold">
                    Auth: {currentUser.authMethod}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {exporting ? "Mengunduh Excel..." : "Ekspor Excel (.xlsx)"}
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs (RBAC Aware: Koordinator BK punya kontrol penuh + Keamanan & Audit) */}
        <div className="flex overflow-x-auto gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs">
          {[
            { id: "siswa" as const, label: "Siswa & Pendampingan", icon: ClipboardList, koordinatorOnly: false },
            { id: "soal" as const, label: "Bank Soal RIASEC", icon: BookOpen, koordinatorOnly: true },
            { id: "jurusan" as const, label: "Eksplorasi Jurusan", icon: Compass, koordinatorOnly: true },
            { id: "kampus" as const, label: "Direktori Kampus", icon: School, koordinatorOnly: true },
            { id: "edukasi" as const, label: "Pusat Edukasi", icon: Sparkles, koordinatorOnly: true },
            { id: "keamanan" as const, label: "Keamanan & Audit", icon: ShieldCheck, koordinatorOnly: true },
          ]
            .filter((tab) => !tab.koordinatorOnly || currentUser?.role === "koordinator_bk")
            .map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <IconComp className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: PEMANTAUAN & PENDAMPINGAN SISWA ================= */}
        {activeTab === "siswa" && (
          <div className="space-y-6">
            {/* 4 Metric Cards */}
            {metrics && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Total Siswa Mengisi
                  </span>
                  <p className="text-3xl font-black text-slate-900">{metrics.totalStudents}</p>
                  <p className="text-[11px] text-slate-500">Terdaftar di sistem pemetaan</p>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    Sesi Tes Terselesaikan
                  </span>
                  <p className="text-3xl font-black text-indigo-600">{metrics.totalMapped}</p>
                  <p className="text-[11px] text-slate-500">Telah memiliki profil RIASEC</p>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                    Ajuan / Terjadwal BK
                  </span>
                  <p className="text-3xl font-black text-amber-600">{metrics.pendingCounseling}</p>
                  <p className="text-[11px] text-slate-500">Menunggu & terjadwal bimbingan</p>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                    Sudah Didampingi BK
                  </span>
                  <p className="text-3xl font-black text-emerald-600">{metrics.completedCounseling}</p>
                  <p className="text-[11px] text-slate-500">Sesi pendampingan selesai</p>
                </div>
              </div>
            )}

            {/* Filter & Search Bar */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
              <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama atau NISN siswa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-20 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cari
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                    Status BK:
                  </span>
                  <select
                    value={selectedCounseling}
                    onChange={(e) => setSelectedCounseling(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Semua Status</option>
                    <option value="MENGAJUKAN">Ajukan Pendampingan</option>
                    <option value="TERJADWAL">Terjadwal Konseling</option>
                    <option value="SELESAI">Sudah Didampingi</option>
                    <option value="BELUM_AJUKAN">Eksplorasi Mandiri</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                    Kelas:
                  </span>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Semua Kelas</option>
                    {classes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Data Table (Dilengkapi Kolom Kontak: No Telepon & Email) */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">
                  Rekapitulasi Peminatan & Kontak Siswa
                </h3>
                <span className="text-xs text-slate-500">
                  Menampilkan {sessions.length} data siswa
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4 w-10 text-center">No</th>
                      <th className="py-3.5 px-4">Siswa</th>
                      <th className="py-3.5 px-4">Kontak (Telepon & Gmail)</th>
                      <th className="py-3.5 px-4">Kelas</th>
                      <th className="py-3.5 px-4 text-center">RIASEC</th>
                      <th className="py-3.5 px-4">Pilihan Utama (#1)</th>
                      <th className="py-3.5 px-4 text-center">Status Pendampingan</th>
                      <th className="py-3.5 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {loading ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                          Memuat data pengisian siswa...
                        </td>
                      </tr>
                    ) : sessions.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          Belum ada data siswa yang sesuai dengan filter.
                        </td>
                      </tr>
                    ) : (
                      sessions.map((item, index) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                            {index + 1}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900">{item.name}</p>
                            <p className="text-[11px] text-slate-400">NISN: {item.nisn}</p>
                          </td>
                          <td className="py-3.5 px-4 space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                              <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              {item.phone && item.phone !== "-" ? (
                                <a
                                  href={formatWaLink(item.phone)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:text-emerald-700 hover:underline"
                                  title="Chat via WhatsApp"
                                >
                                  {item.phone}
                                </a>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              {item.email && item.email !== "-" ? (
                                <a
                                  href={`mailto:${item.email}`}
                                  className="hover:text-indigo-700 hover:underline truncate max-w-[190px]"
                                  title={item.email}
                                >
                                  {item.email}
                                </a>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                            {item.className}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px]">
                              {item.dominantRiasec}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900">{item.primaryRecommendation}</p>
                            <p className="text-[11px] text-indigo-600 font-bold">
                              {item.primaryScore}% kecocokan minat
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border inline-block ${getStatusBadgeStyle(
                                item.counselingStatus
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => openDetailModal(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-[11px] transition"
                                title="Lihat Data Diri & Kelola Pendampingan"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Kelola
                              </button>
                              <Link
                                href={`/hasil/${item.id}`}
                                target="_blank"
                                className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[10px] font-bold"
                              >
                                Laporan
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: KELOLA BANK SOAL RIASEC ================= */}
        {activeTab === "soal" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Bank Soal Instrumen RIASEC ({questions.length} Butir)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambah, ubah, atau hapus pernyataan kuesioner minat siswa. Perubahan otomatis
                  tampil saat siswa mengisi tes.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddQuestionModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Tambah Pernyataan Soal
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilterCategory("SEMUA")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  filterCategory === "SEMUA"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                Semua ({questions.length})
              </button>
              {RIASEC_OPTIONS.map((opt) => {
                const count = questions.filter((q) => q.category === opt.key).length;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilterCategory(opt.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                      filterCategory === opt.key
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
              {questionsLoading ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  Memuat daftar pernyataan kuesioner...
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  Belum ada soal pada kategori ini.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredQuestions.map((q) => {
                    const meta = RIASEC_OPTIONS.find((r) => r.key === q.category);
                    return (
                      <div
                        key={q.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                      >
                        <div className="flex items-start gap-3.5 flex-1">
                          <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                            {q.orderNumber}
                          </span>
                          <div className="space-y-1.5">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                                meta?.badge || "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {meta?.label || q.category}
                            </span>
                            <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
                              {q.text}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => openEditQuestionModal(q)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: KELOLA EKSPLORASI JURUSAN ================= */}
        {activeTab === "jurusan" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Kelola Eksplorasi Jurusan ({majors.length} Program Studi)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kelola daftar program studi kuliah, bobot RIASEC, prospek karier, serta hubungkan ke kampus penyelenggara.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddMajorModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Tambah Program Studi
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {majorsLoading ? (
                <div className="col-span-2 py-12 text-center text-slate-400 text-sm bg-white rounded-3xl border border-slate-200">
                  Memuat daftar program studi...
                </div>
              ) : (
                majors.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[11px]">
                            {m.code}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                            {m.degree} · {m.category}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold text-[11px]">
                            RIASEC: {m.riasecPrimary}
                            {m.riasecSecondary ? `-${m.riasecSecondary}` : ""}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-base font-black text-slate-900">{m.name}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {m.description}
                      </p>

                      {m.campuses.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {m.campuses.map((c) => (
                            <span
                              key={c.id}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100"
                            >
                              {c.shortName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditMajorModal(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMajor(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 4: KELOLA DIREKTORI KAMPUS ================= */}
        {activeTab === "kampus" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Kelola Direktori Kampus ({campuses.length} Perguruan Tinggi)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambah atau perbarui daftar PTN/PTS, status akreditasi, jalur masuk, dan website resmi penerimaan mahasiswa baru.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddCampusModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Tambah Kampus
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {campusesLoading ? (
                <div className="col-span-3 py-12 text-center text-slate-400 text-sm bg-white rounded-3xl border border-slate-200">
                  Memuat direktori kampus...
                </div>
              ) : (
                campuses.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                          {c.type}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                          Akreditasi {c.accreditation}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-black text-slate-900 text-base leading-snug">
                          {c.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {c.shortName} · {c.city}, {c.province}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {c.admissionPaths.map((p, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                          >
                            {p}
                          </span>
                        ))}
                      </div>

                      <a
                        href={c.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline pt-1"
                      >
                        {c.websiteUrl}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCampusModal(c)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCampus(c)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 5: KELOLA PUSAT EDUKASI ================= */}
        {activeTab === "edukasi" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Kelola Pusat Edukasi & Info Beasiswa ({eduItems.length} Konten)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan informasi beasiswa KIP-K, tips persiapan SNBP/UTBK, serta klarifikasi Mitos vs Fakta untuk siswa.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddEduModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Tambah Informasi Edukasi
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
              {eduLoading ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  Memuat konten pusat edukasi...
                </div>
              ) : eduItems.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  Belum ada informasi edukasi yang ditambahkan.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {eduItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.type === "MITOS_FAKTA"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : item.type === "INFO_BEASISWA"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            }`}
                          >
                            {item.type === "MITOS_FAKTA"
                              ? "Mitos vs Fakta"
                              : item.type === "INFO_BEASISWA"
                              ? "Info Beasiswa"
                              : "Tips Seleksi"}
                          </span>
                          {item.subtitle && (
                            <span className="text-[11px] font-medium text-slate-400">
                              {item.subtitle}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => openEditEduModal(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEdu(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 6: KEAMANAN & AUDIT TRAIL (KOORDINATOR BK) ================= */}
        {activeTab === "keamanan" && currentUser?.role === "koordinator_bk" && (
          <SecurityAuditPanel />
        )}

        {/* ================= MODAL KELOLA PENDAMPINGAN & DATA DIRI LENGKAP SISWA ================= */}
        {detailModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Data Diri Siswa & Pendampingan BK
                  </span>
                  <h3 className="text-xl font-black text-slate-900">{detailModalItem.name}</h3>
                </div>
                <button
                  onClick={() => setDetailModalItem(null)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Panel Data Diri Lengkap Siswa & Tombol Kontak Cepat */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Identitas & Kontak Siswa</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      NISN / Kelas
                    </span>
                    <p className="font-semibold text-slate-900">
                      {detailModalItem.nisn} · {detailModalItem.className}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Asal Sekolah & Tahun Ajaran
                    </span>
                    <p className="font-semibold text-slate-900">
                      {detailModalItem.school} ({detailModalItem.academicYear})
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Nomor Telepon / WhatsApp
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-semibold text-slate-900">
                        {detailModalItem.phone}
                      </span>
                      {detailModalItem.phone && detailModalItem.phone !== "-" && (
                        <a
                          href={formatWaLink(detailModalItem.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-bold text-[10px]"
                        >
                          Chat WA ↗
                        </a>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Email / Gmail
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-semibold text-slate-900 truncate max-w-[180px]">
                        {detailModalItem.email}
                      </span>
                      {detailModalItem.email && detailModalItem.email !== "-" && (
                        <a
                          href={`mailto:${detailModalItem.email}`}
                          className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 hover:bg-indigo-200 font-bold text-[10px] shrink-0"
                        >
                          Kirim Email ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ringkasan Hasil RIASEC & Top 3 (100% Split) */}
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between">
                  <span className="font-bold text-indigo-900">Profil Dominan RIASEC</span>
                  <span className="text-sm font-black text-indigo-700">
                    {detailModalItem.dominantRiasec}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/30">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">
                      Pilihan #1
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {detailModalItem.primaryRecommendation}
                    </p>
                    <p className="font-black text-indigo-600 text-sm mt-1">
                      {detailModalItem.primaryScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      Alternatif #2
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {detailModalItem.secondaryRecommendation}
                    </p>
                    <p className="font-black text-slate-700 text-sm mt-1">
                      {detailModalItem.secondaryScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      Alternatif #3
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {detailModalItem.tertiaryRecommendation}
                    </p>
                    <p className="font-black text-slate-700 text-sm mt-1">
                      {detailModalItem.tertiaryScore}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Pengajuan Siswa */}
              {detailModalItem.counselingTopic && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1.5 text-xs">
                  <span className="font-bold text-amber-900 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                    Pengajuan Pendampingan dari Siswa
                  </span>
                  <p className="text-slate-800">
                    <strong>Topik:</strong> {detailModalItem.counselingTopic}
                  </p>
                  {detailModalItem.counselingPreferredTime && (
                    <p className="text-slate-700">
                      <strong>Preferensi Waktu:</strong> {detailModalItem.counselingPreferredTime}
                    </p>
                  )}
                  {detailModalItem.counselingRequestNote && (
                    <p className="text-slate-600 italic">
                      &ldquo;{detailModalItem.counselingRequestNote}&rdquo;
                    </p>
                  )}
                </div>
              )}

              {/* Form Tindak Lanjut Guru BK */}
              <form
                onSubmit={handleSaveCounseling}
                className="space-y-4 pt-3 border-t border-slate-100"
              >
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Tindak Lanjut & Catatan Guru BK
                </h4>

                {counselingFeedback && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {counselingFeedback}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Status Pendampingan
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                      <option value="BELUM_AJUKAN">Eksplorasi Mandiri</option>
                      <option value="MENGAJUKAN">Ajukan Pendampingan</option>
                      <option value="TERJADWAL">Terjadwal Konseling</option>
                      <option value="SELESAI">Sudah Didampingi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jadwal Pertemuan BK
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Senin, 8 Des • 10.00 WIB"
                      value={editSchedule}
                      onChange={(e) => setEditSchedule(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Catatan / Arahan Konseling (Tampil di halaman hasil siswa)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tulis kesimpulan bimbingan, saran prodi/kampus, atau strategi SNBP/UTBK..."
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={savingCounseling}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                  >
                    {savingCounseling ? "Menyimpan..." : "Simpan Status Pendampingan"}
                  </button>
                  <Link
                    href={`/hasil/${detailModalItem.id}`}
                    target="_blank"
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100"
                  >
                    Buka Laporan Siswa
                  </Link>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= MODAL TAMBAH / EDIT SOAL RIASEC ================= */}
        {questionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900">
                  {editingQuestion
                    ? `Edit Pernyataan #${editingQuestion.orderNumber}`
                    : "Tambah Pernyataan Soal Baru"}
                </h3>
                <button
                  onClick={() => setQuestionModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {qError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {qError}
                </div>
              )}

              <form onSubmit={handleSaveQuestion} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Dimensi Holland RIASEC *
                    </label>
                    <select
                      value={qCategory}
                      onChange={(e) => setQCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {RIASEC_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Urut
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={qOrder}
                      onChange={(e) => setQOrder(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Isi Pernyataan Kuesioner *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Contoh: Saya senang merancang sistem kendali otomatis atau merangkai perangkat IoT..."
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setQuestionModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={qSaving}
                    className="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition disabled:opacity-50"
                  >
                    {qSaving ? "Menyimpan..." : "Simpan Pernyataan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= MODAL TAMBAH / EDIT PROGRAM STUDI ================= */}
        {majorModalOpen && (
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
                    Alasan Kecocokan (Mengapa cocok?)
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
                      Mata Kuliah Inti (pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      placeholder="Algoritma, Basis Data, Jaringan..."
                      value={mCoreSubjects}
                      onChange={(e) => setMCoreSubjects(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Prospek Karier (pisahkan dengan koma)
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

                {campuses.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kampus Penyelenggara
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {campuses.map((c) => {
                        const checked = mCampusIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleMajorCampus(c.id)}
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

        {/* ================= MODAL TAMBAH / EDIT KAMPUS ================= */}
        {campusModalOpen && (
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

        {/* ================= MODAL TAMBAH / EDIT PUSAT EDUKASI ================= */}
        {eduModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900">
                  {editingEdu ? "Edit Informasi Edukasi" : "Tambah Informasi Edukasi Baru"}
                </h3>
                <button
                  onClick={() => setEduModalOpen(false)}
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

              <form onSubmit={handleSaveEdu} className="space-y-4">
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
                    onClick={() => setEduModalOpen(false)}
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
