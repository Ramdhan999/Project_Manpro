"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, LogIn, Shield, User } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedInBK, setIsLoggedInBK] = useState(false);
  const [studentName, setStudentName] = useState<string>("");
  const [studentClass, setStudentClass] = useState<string>("");

  const isHomePage = pathname === "/";
  const isKuesionerPage = pathname.startsWith("/kuesioner");
  const isHasilPage = pathname.startsWith("/hasil");

  useEffect(() => {
    // Check if BK session exists
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setIsLoggedInBK(Boolean(data.authenticated));
      })
      .catch(() => setIsLoggedInBK(false));

    const loadStudent = () => {
      try {
        const saved = localStorage.getItem("arah_student_data");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.name) setStudentName(parsed.name);
          if (parsed.className) setStudentClass(parsed.className);
        }
      } catch {}
    };

    loadStudent();
    const handleStudentUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<{ name?: string; className?: string }>;
      if (customEvent.detail?.name) setStudentName(customEvent.detail.name);
      if (customEvent.detail?.className) setStudentClass(customEvent.detail.className);
    };

    window.addEventListener("arah_student_updated", handleStudentUpdated);
    return () => window.removeEventListener("arah_student_updated", handleStudentUpdated);
  }, [pathname]);

  const getInitials = (nameStr: string) => {
    if (!nameStr) return "S";
    const parts = nameStr.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const landingNavLinks = [
    { name: "Cara kerja", href: "/#cara-kerja" },
    { name: "Manfaat", href: "/#manfaat" },
  ];

  const hasilNavLinks = [
    { name: "Perjalanan saya", href: "#ringkasan" },
    { name: "Panduan memilih prodi", href: "#panduan-seleksi" },
  ];

  const appNavLinks = [
    { name: "Beranda", href: "/" },
    { name: "Eksplorasi Jurusan", href: "/jurusan" },
    { name: "Direktori Kampus", href: "/kampus" },
    { name: "Pusat Edukasi", href: "/edukasi" },
  ];

  // Pada halaman kuesioner, kosongkan link navigasi agar fokus mengerjakan asesmen
  const navLinks = isKuesionerPage
    ? []
    : isHasilPage
    ? hasilNavLinks
    : isHomePage
    ? landingNavLinks
    : appNavLinks;

  const showStudentProfile = isKuesionerPage || (isHasilPage && !isLoggedInBK);

  return (
    <header className="no-print sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:bg-indigo-700 transition">
              <Compass className="w-5 h-5 transition-transform group-hover:rotate-45" />
            </div>
            <div className="flex items-baseline">
              <span className="text-2xl font-black tracking-tight text-slate-900">arah</span>
              <span className="text-2xl font-black text-indigo-600">.</span>
            </div>
          </Link>

          {/* Desktop Navigation (Disembunyikan saat di kuesioner) */}
          {!isKuesionerPage && (
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? "text-indigo-600 bg-indigo-50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Action Button: Pada Kuesioner/Hasil Siswa tampilkan Profil Siswa tanpa background ungu, selain itu Login BK */}
          <div className="flex items-center gap-3">
            {showStudentProfile ? (
              <div className="flex items-center gap-2.5 sm:gap-3 py-1">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center font-bold text-xs sm:text-sm tracking-tight shrink-0">
                  {getInitials(studentName)}
                </div>
                <div className="text-left">
                  <p className="text-sm sm:text-base font-bold text-[#0F172A] leading-tight truncate max-w-[130px] sm:max-w-[200px]">
                    {studentName || "Nama Siswa"}
                  </p>
                  <p className="text-xs text-slate-500 font-normal leading-tight mt-0.5">
                    Siswa · {studentClass || "SMKN 4 Padalarang"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                {isLoggedInBK ? (
                  <Link
                    href="/guru-bk"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition"
                  >
                    <Shield className="w-4 h-4" />
                    Dasbor Guru BK
                  </Link>
                ) : (
                  <Link
                    href="/login-bk"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-200 shadow-sm transition"
                  >
                    <LogIn className="w-4 h-4 text-indigo-600" />
                    Login BK
                  </Link>
                )}
              </div>
            )}

            {/* Mobile Menu Button (hanya muncul di luar kuesioner) */}
            {!isKuesionerPage && (
              <div className="flex md:hidden items-center">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer (Hanya di luar kuesioner) */}
      {!isKuesionerPage && mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
            >
              {link.name}
            </Link>
          ))}
          {(!isHasilPage || isLoggedInBK) && (
            <div className="pt-2 border-t border-slate-100">
              {isLoggedInBK ? (
                <Link
                  href="/guru-bk"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-white bg-indigo-600"
                >
                  <Shield className="w-4 h-4" />
                  Dasbor Guru BK
                </Link>
              ) : (
                <Link
                  href="/login-bk"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-slate-700 bg-slate-100 border border-slate-200"
                >
                  <LogIn className="w-4 h-4" />
                  Login BK
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
