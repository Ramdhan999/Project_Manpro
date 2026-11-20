"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, UserCheck, Shield } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedInBK, setIsLoggedInBK] = useState(false);

  useEffect(() => {
    // Check if BK session exists
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setIsLoggedInBK(true);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Tes Minat", href: "/#mulai" },
    { name: "Eksplorasi Jurusan", href: "/jurusan" },
    { name: "Direktori Kampus", href: "/kampus" },
    { name: "Pusat Edukasi", href: "/edukasi" },
  ];

  const isBKArea = pathname.startsWith("/guru-bk");

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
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

          {/* Desktop Navigation */}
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

          {/* Action Button: Guru BK */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedInBK ? (
              <Link
                href="/guru-bk"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition"
              >
                <Shield className="w-4 h-4" />
                Dasbor Guru BK
              </Link>
            ) : (
              <Link
                href="/login-bk"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition"
              >
                <UserCheck className="w-4 h-4 text-slate-600" />
                Masuk Guru BK
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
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
                <UserCheck className="w-4 h-4" />
                Masuk Guru BK
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
