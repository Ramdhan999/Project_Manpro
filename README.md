# Aplikasi "arah." (Sistem Rekomendasi Jurusan Berbasis Aturan Minat Siswa)
*Tagline: "Masa depanmu, dimulai dari arah yang tepat."*

Proyek Informatika Terapan (IFTER IFB-499) Program Studi Informatika, Fakultas Teknologi Industri (FTI), Institut Teknologi Nasional (ITENAS) Bandung bekerja sama dengan Unit Bimbingan dan Konseling (BK) SMKN 4 Padalarang.

---

## 🌟 Modul & Fitur Utama

1. **Beranda & Kenalan Siswa (`/`)**
   - *Landing page mobile-first* responsif sesuai desain Figma.
   - Modal input identitas ringkas (Nama, NISN, Kelas/Konsentrasi Keahlian SMK, No. WhatsApp).
2. **Kuesioner Minat Holland RIASEC (`/kuesioner`)**
   - 30 butir pertanyaan asesmen minat bakat terstandar vokasi SMK (5 butir per dimensi Holland RIASEC).
   - Skala Likert 5 poin interaktif, indikator progres *realtime*, navigasi lompat nomor soal, dan penyimpanan sesi lokal (*auto-save*).
3. **Mesin Rekomendasi (*Rule-Based Engine*) & Laporan PDF (`/hasil/[sessionId]`)**
   - Kalkulasi kecocokan (*Match Score %*) dan pemeringkatan Top 3–5 Jurusan (Pilihan Utama, Alternatif Dekat, Alternatif Berbobot).
   - Profil dominan RIASEC, keunggulan karakter, dan peluang karir.
   - Rekomendasi kampus terakreditasi di Jawa Barat (ITENAS Bandung, ITB, UNPAD, Telkom University, POLBAN, UPI, dll.).
   - Tombol **Cetak / Unduh Hasil PDF** langsung siap cetak/simpan.
4. **Eksplorasi Jurusan (`/jurusan`)**
   - Direktori program studi lengkap dengan pencarian kata kunci dan filter rumpun (Saintek/Soshum).
   - Fitur **"Bandingkan sebelum memutuskan"** untuk mengomparasi 2 jurusan berdampingan secara interaktif.
5. **Direktori Perguruan Tinggi (`/kampus`)**
   - Katalog Perguruan Tinggi Negeri (PTN) dan Swasta (PTS) lengkap dengan akreditasi institusi, lokasi, jalur masuk, dan link portal PMB resmi.
6. **Pusat Edukasi Seleksi Masuk (`/edukasi`)**
   - Panduan komprehensif mekanisme SNBP, UTBK-SNBT, Jalur Mandiri & Beasiswa PTS, tabel komparasi dua jalur, serta klarifikasi mitos vs fakta kuliah anak SMK.
7. **Portal & Dasbor Guru BK (`/login-bk` & `/guru-bk`)**
   - Autentikasi aman tanpa pendaftaran publik (mencegah akses luar).
   - Metrik statistik: Total siswa mengisi, terpetakan, potensi siap SNBP, dan siswa butuh pendampingan khusus.
   - Tabel pemantauan pengisian *real-time* dengan pencarian nama/NISN dan filter per kelas.
   - **Fitur Ekspor 1-Klik ke format Microsoft Excel (`.xlsx`)** yang diformat rapi dengan header resmi sekolah.

---

## 🔐 Akun Resmi Guru BK SMKN 4 Padalarang

Akun resmi sudah di-*seed* ke dalam basis data MySQL:

| Nama Pengguna | Email | Kata Sandi | Peran |
| :--- | :--- | :--- | :--- |
| **Ibu Nenda, S.Pd.** | `nenda@smkn4padalarang.sch.id` | `GuruBK2026!` | Koordinator BK |
| **Tim BK SMKN 4** | `bk@smkn4padalarang.sch.id` | `SMKN4Hebat!` | Guru BK |

*(Tersedia tombol pintas "Klik Isi" di halaman `/login-bk` untuk kemudahan pengujian demo).*

---

## 🚀 Panduan Menjalankan di VS Code

### Prasyarat:
1. Pastikan **Laragon** atau **XAMPP** sudah berjalan dengan service **MySQL** aktif pada port `3306`.
2. Buka folder `apk` di **VS Code**.

### Perintah:
Server pengembangan saat ini **sudah aktif berjalan di background**:
* URL Aplikasi: **`http://localhost:3000`**

Jika sewaktu-waktu ingin menjalankan ulang secara manual dari terminal VS Code:
```bash
# 1. Masuk ke folder apk (jika belum)
cd apk

# 2. Sinkronisasi database MySQL (jika diperlukan)
npx prisma db push
npx prisma db seed

# 3. Jalankan server dev Next.js
npm run dev
```

Buka peramban di `http://localhost:3000`.

---

## 🛠️ Tech Stack

* **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React Icons.
* **Backend:** Next.js Route Handlers (REST API), Rule-Based Engine RIASEC.
* **Database & ORM:** MySQL 8.0 (Laragon/XAMPP), Prisma ORM.
* **Security & Auth:** Jose (Encrypted JWT HttpOnly Cookie), BcryptJS Password Hashing.
* **Export Reporting:** ExcelJS (`.xlsx`) & Native Print CSS Engine (PDF).
