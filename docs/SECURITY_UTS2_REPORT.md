# Laporan Arsitektur Keamanan, STRIDE Threat Modeling & Panduan Pentest UTS 2

**Mata Kuliah:** IFB-401 Manajemen Proyek (UTS 2 Semester Ganjil 2026/2027)  
**Dosen:** Asep Nana Hermana, ST., MT.  
**Aplikasi:** `arah.` — Sistem Pakar Peminatan Program Studi Siswa SMKN 4 Padalarang  

---

## 1. Aktor Sistem & Trust Boundaries (Data Flow Diagram)

Seluruh aktor yang terlibat pada aplikasi `arah.`:

1. **Tamu / Pengunjung Anonim (`guest`)**: Mengakses halaman beranda, katalog jurusan, direktori kampus, dan pusat edukasi terpublikasi (`isPublished = true`).
2. **Siswa (`siswa`)**: Mengisi data diri, mengerjakan 30 pernyataan kuesioner RIASEC, menerima hasil pemetaan (`sessionId`), serta mengajukan jadwal pendampingan BK.
3. **Guru BK (`guru_bk`)**: Mengakses Dasbor BK terbatas sesuai atribut sekolah dan tingkat kelas binaan (`assignedGrades = "XII"`), melihat data & kontak siswa, mengelola jadwal/catatan konseling, serta mengekspor rekap Excel (`.xlsx`).
4. **Koordinator BK (`koordinator_bk`)**: Memiliki hak penuh di tingkat sekolah (`assignedGrades = "X,XI,XII"`), mengelola Bank Soal RIASEC, Jurusan, Direktori Kampus, Pusat Edukasi, serta memantau **Log Audit Trail & Integritas Keamanan**.
5. **Identity Provider / OIDC Server (`arah. SSO SMKN 4` / `Google OAuth 2.0`)**: Menerbitkan Authorization Code + PKCE (`S256`) dan menandatangani ID Token (`RS256`) serta Access Token melalui JWKS.

```mermaid
flowchart LR
  subgraph Untrusted["Zona Publik / Internet (Untrusted)"]
    Guest["Tamu / Penyerang Red Team"]
    Siswa["Siswa (Browser)"]
  end

  subgraph Edge["Trust Boundary 1: Edge Middleware & HTTP Security Headers"]
    MW["middleware.ts + next.config.mjs\n(CSP, X-Frame-Options: DENY, Rate Limit, Same-Origin)"]
  end

  subgraph App["Zona Aplikasi Server (Next.js App Router)"]
    PublicAPI["Public APIs (/api/questions, /api/majors, /api/campuses)"]
    AssessAPI["Assessment & Anti-IDOR API\n(/api/assessment/*)"]
    OIDC["OAuth 2.0 + OIDC Provider & Client\n(/api/oidc/*, /api/auth/oidc/*)"]
    BKAPI["Protected BK API (/api/bk/*)\nRBAC + ABAC Policy Engine"]
  end

  subgraph Data["Trust Boundary 2: Storage & Cryptography"]
    Crypto["AES-256-GCM PII Encryptor\n+ bcryptjs + RSA-2048 JWKS"]
    DB[("MySQL arah_db\n(Prisma Parameterized ORM)\nStudent PII terenkripsi + AuditLog Hash-Chain")]
  end

  Guest --> MW
  Siswa --> MW
  MW --> PublicAPI
  MW --> AssessAPI
  MW --> OIDC
  MW --> BKAPI
  AssessAPI --> Crypto
  BKAPI --> Crypto
  OIDC --> DB
  Crypto --> DB
```

---

## 2. Threat Modeling (STRIDE) — Semua Aktor

| Kategori STRIDE | Ancaman & Skenario Serangan | Aktor Terkait | Kontrol & Mitigasi Terimplementasi di `arah.` | Lokasi Kode |
|---|---|---|---|---|
| **S — Spoofing** | Penyerang memalsukan identitas Guru BK via brute force login, token palsu `alg:none`, atau CSRF login OAuth. | Tamu / Red Team, Guru BK, Koordinator BK | Rate limiting login (maks. 5 kali gagal / 5 menit -> `429`), verifikasi password `bcrypt.compare`, verifikasi JWT `RS256`/`HS256` eksplisit, validasi `state` & `nonce` pada OAuth 2.0/OIDC, verifikasi `PKCE S256`, serta `isActive` check ke DB. | `lib/auth.ts`, `lib/oidc.ts`, `app/api/auth/login/route.ts`, `lib/rateLimit.ts` |
| **T — Tampering** | Memanipulasi skor kuesioner/kategori RIASEC lewat request JSON, mengubah data lewat XSS URL `javascript:`, Formula Injection pada ekspor Excel, atau memodifikasi log audit DB. | Siswa, Red Team, Admin | Backend mengabaikan `category` dari client & memetakan kategori asli dari DB; validasi integer skor `1..5`; validasi URL kampus wajib `http://`/`https://`; sanitasi sel Excel (`=`, `+`, `-`, `@`); `AuditLog` berantai **SHA-256 Hash-Chain** (`prevHash -> entryHash`). | `app/api/assessment/submit/route.ts`, `lib/crypto.ts`, `lib/audit.ts`, `app/api/bk/export/route.ts` |
| **R — Repudiation** | Guru BK atau Koordinator BK mengubah catatan konseling / menghapus soal lalu menyangkal pernah melakukannya, atau penyerang menyangkal percobaan akses ilegal. | Guru BK, Koordinator BK, Siswa | Setiap aksi penting (`LOGIN_SUCCESS`, `LOGIN_FAILED`, `OIDC_TOKEN_ISSUED`, `RBAC_DENIED`, `ABAC_DENIED`, `IDOR_BLOCKED`, `COUNSELING_UPDATE`, `EXPORT_EXCEL`, `CRUD_*`) dicatat beserta IP, User-Agent, timestamp, dan hash berantai yang tidak dapat diubah tanpa memutus rantai verifikasi. | `lib/audit.ts`, `app/api/bk/audit/route.ts`, `components/SecurityAuditPanel.tsx` |
| **I — Information Disclosure** | **IDOR** pada `/api/assessment/[sessionId]` untuk mengintip hasil/HP/email siswa lain, kebocoran database plaintext PII, atau kebocoran stack trace server. | Tamu / Red Team, Siswa | Cookie kepemilikan sesi siswa terenkripsi (`arah_student_session`) memblokir akses lintas siswa dengan `403`; **AES-256-GCM at-rest** mengenkripsi No. HP, Email, Catatan Konseling & Catatan Pengajuan; error 500 dimasking tanpa stack trace. | `lib/studentSession.ts`, `lib/accessControl.ts`, `lib/crypto.ts`, `app/api/assessment/[sessionId]/route.ts` |
| **D — Denial of Service** | Spam pengiriman kuesioner massal, flood login brute force, atau spam endpoint token OIDC. | Tamu / Bot / Red Team | Sliding/fixed window rate limiter pada `/api/auth/login`, `/api/oidc/authorize`, `/api/oidc/token`, `/api/assessment/submit`, dan `/api/assessment/[sessionId]/counseling` dengan status `429 Too Many Requests` + log `ALERT`. | `lib/rateLimit.ts` |
| **E — Elevation of Privilege** | Akun `guru_bk` mencoba memanggil API Koordinator (`/api/bk/questions`, `/api/bk/audit`) atau mengakses siswa dari kelas/sekolah di luar cakupan tugasnya, atau siswa mengakses `/guru-bk`. | Siswa, Guru BK | **RBAC** membatasi CRUD katalog & Audit Trail hanya untuk `koordinator_bk`; **ABAC** mengecek `isActive`, `school`, dan `assignedGrades`; `middleware.ts` mengunci `/guru-bk`; tombol `Mulai tes minat` otomatis menutup sesi BK aktif. | `lib/accessControl.ts`, `middleware.ts`, `app/page.tsx` |

---

## 3. Detail Implementasi 4 Elemen Keamanan Wajib

### 3.1 RBAC (Role-Based Access Control) & ABAC (Attribute-Based Access Control)
Diimplementasikan secara terpusat pada `lib/accessControl.ts`:
* **RBAC (`RBAC_MATRIX`)**:
  * `guest`: hanya `assessment:submit`.
  * `siswa`: `assessment:submit`, `assessment:read_own`, `counseling:request`.
  * `guru_bk`: `assessment:read_own`, `bk:dashboard:view`, `bk:counseling:manage`, `bk:export`, `bk:catalog:read`.
  * `koordinator_bk`: seluruh hak `guru_bk` + `bk:questions:write`, `bk:majors:write`, `bk:campuses:write`, `bk:edukasi:write`, `bk:audit:read`.
* **ABAC (`evaluateABAC` & `authorizeAssessmentAccess`)**:
  * **ABAC-01**: `actor.isActive === true` (diverifikasi langsung ke MySQL pada `getCurrentUserBK`).
  * **ABAC-02**: `actor.school === resource.school` (isolasi tenant sekolah `SMKN 4 Padalarang`).
  * **ABAC-03**: `role === "koordinator_bk" || actor.assignedGrades.includes(grade(student.className))` (`guru_bk` tingkat `XII` ditolak `403` jika mencoba membuka/mengubah siswa kelas `X`/`XI`).
  * **ABAC-04**: `arah_student_session.ownedSessionIds.includes(sessionId)` (Anti-IDOR).
  * **ABAC-05**: Materi Edukasi hanya tampil untuk publik bila `isPublished === true`.

### 3.2 OAuth 2.0 & OpenID Connect (OIDC)
* **Built-in OIDC Provider & Client (`SMKN 4 Padalarang SSO`)** + **Dukungan Google OAuth 2.0**:
  * **Discovery**: `/.well-known/openid-configuration` dan `/api/oidc/.well-known/openid-configuration`
  * **Public JWKS (RSA-2048 `RS256`)**: `/api/oidc/jwks`
  * **Authorization Endpoint**: `/sso/authorize` -> `POST /api/oidc/authorize` (validasi ketat `client_id`, `redirect_uri` whitelist anti-Open Redirect, `response_type=code`, `scope` mengandung `openid`, `state`, `nonce`, dan **PKCE `S256`**).
  * **Token Endpoint**: `POST /api/oidc/token` (verifikasi `code_verifier` PKCE via `timingSafeEqual`, kode bersifat *single-use* 90 detik dengan deteksi **Code Replay**, menerbitkan `id_token` + `access_token` bertanda tangan `RS256`).
  * **UserInfo Endpoint**: `GET /api/oidc/userinfo` (Bearer Access Token).
  * **Client Callback**: `/api/auth/oidc/login` -> `/api/auth/oidc/callback` (verifikasi cookie transaksi terenkripsi `state` & `nonce` serta signature `id_token` via JWKS).

### 3.3 Encryption & Audit Trail
* **Encryption**:
  * **At-Rest (Database)**: AES-256-GCM (`enc:v1:<iv>:<authTag>:<ciphertext>`) dengan IV 96-bit acak pada `Student.phone`, `Student.email`, `AssessmentSession.counselingNotes`, dan `AssessmentSession.counselingRequestNote` (`lib/crypto.ts`).
  * **Password**: `bcryptjs` salt rounds 10.
  * **In-Transit Tokens**: OIDC `RS256` (RSA-2048) & Session Cookie `HS256` (`HttpOnly`, `SameSite=Lax`, `Secure` di production).
* **Audit Trail (`AuditLog` Hash-Chain)**:
  * Setiap entri mencatat `actorEmail`, `actorRole`, `action`, `resourceType`, `resourceId`, `status` (`SUCCESS`/`DENIED`/`ALERT`), `ipAddress`, `userAgent`, `prevHash`, dan `entryHash` (`SHA-256`).
  * Fungsi `verifyAuditChain()` mengaudit integritas rantai dari baris pertama (`GENESIS_ARAH_SMKN4_2026`) hingga entri terakhir, ditampilkan langsung pada tab **Keamanan & Audit** di `/guru-bk`.

---

## 4. Risk Register (SubCPMK-5)

| ID Risiko | Deskripsi Risiko | Dampak | Kemungkinan | Kontrol / Mitigasi | Residual Risk | Status |
|---|---|---|---|---|---|---|
| `RSK-01` | Brute force kata sandi pada portal Guru BK | Tinggi | Sedang | Rate Limit 5x/5 menit (`429`) + OIDC PKCE + Audit Alert | Rendah | Mitigated |
| `RSK-02` | Kebocoran PII siswa (No. WA, Email, Catatan Konseling) jika DB terekspos | Tinggi | Rendah | Enkripsi AES-256-GCM at-rest di aplikasi sebelum simpan ke MySQL | Rendah | Mitigated |
| `RSK-03` | IDOR pada URL hasil tes `/hasil/[sessionId]` | Tinggi | Sedang | Cookie kepemilikan sesi siswa bertanda tangan + validasi `authorizeAssessmentAccess` (`403`) | Rendah | Mitigated |
| `RSK-04` | Privilege escalation dari `guru_bk` ke fitur admin `koordinator_bk` | Tinggi | Sedang | Enforcement `authorizeBKRequest` RBAC + ABAC di setiap route `/api/bk/*` | Rendah | Mitigated |
| `RSK-05` | Open Redirect / CSRF / Replay Code pada alur OAuth 2.0 / OIDC | Tinggi | Sedang | Strict `redirect_uri` whitelist, signed `state` + `nonce`, PKCE `S256`, single-use code (`used=true`) | Rendah | Mitigated |
| `RSK-06` | Stored XSS via URL website kampus & Excel Formula Injection saat ekspor | Sedang | Rendah | Whitelist skema `http(s)://`, CSP headers, sanitasi prefiks `= + - @` ExcelJS | Sangat Rendah | Mitigated |

---

## 5. Panduan Pentest (Red Team vs Blue Team) & Alur Video UTS 2

### Skenario A: Kita sebagai Blue Team (Membuktikan Pertahanan `arah.`)
Jalankan server (`npm run dev`), lalu demokan di video + jalankan skrip otomatis `npm run test:security`:
1. **Unauthenticated Bypass Test**: Akses `GET /guru-bk` (ter-redirect `307` ke `/login-bk`) dan `GET /api/bk/dashboard` / `GET /api/bk/audit` tanpa login (terblokir `401`).
2. **IDOR Attack Test**: Buka tab incognito / `curl` ke `/api/assessment/<sessionId_siswa_lain>` -> terblokir **`403 Proteksi Anti-IDOR`**, lalu tunjukkan di Dasbor Koordinator BK tab **Keamanan & Audit** muncul event `IDOR_BLOCKED (ALERT)`!
3. **Privilege Escalation Test (RBAC & ABAC)**: Login sebagai `bk@smkn4padalarang.sch.id` (`guru_bk`), coba tembak `POST /api/bk/questions` atau `GET /api/bk/audit` via `fetch`/Postman/curl -> terblokir **`403 RBAC_DENIED`**.
4. **OAuth 2.0 / OIDC Attack Test**:
   * Ubah parameter `redirect_uri=https://evil.com` -> terblokir `400 Open Redirect dicegah`.
   * Kirim `code_verifier` salah ke `/api/oidc/token` -> terblokir `400 Verifikasi PKCE gagal`.
   * Gunakan ulang `code` yang sama ke `/api/oidc/token` -> terblokir `400 Replay terdeteksi`.
5. **Encryption & Hash-Chain Proof**: Tunjukkan di database MySQL (`SELECT phone, email FROM Student`), kolom berisi `enc:v1:...` (tidak terbaca!), namun saat dibuka oleh Guru BK yang sah tampil normal, serta klik **Verifikasi Ulang Rantai Hash** pada tab **Keamanan & Audit** -> `VALID`.

### Skenario B: Kita sebagai Red Team (Checklist Uji Serang ke Aplikasi Tim Lawan)
Saat menguji aplikasi tim lawan secara etis dan terkontrol (DAST):
1. **Broken Access Control / IDOR**: Ambil ID/UUID hasil atau profil dari URL lawan, akses dari browser incognito tanpa cookie/session -> cek apakah data pribadi atau aksi mutasi bocor (`200` alih-alih `401/403`).
2. **Privilege Escalation (RBAC/ABAC)**: Login dengan akun role paling rendah di sistem lawan, lalu tembak endpoint API role tertinggi (`admin`/`koordinator`) atau ubah parameter ID resource milik departemen/kelas lain.
3. **OAuth 2.0 / OIDC Flaws**: Cek apakah `redirect_uri` menerima domain eksternal (Open Redirect), apakah `state` kosong masih diterima (Login CSRF), apakah endpoint token tidak mengecek PKCE `code_verifier`, atau apakah JWT masih menerima `alg: none`.
4. **Brute Force & Missing Rate Limit**: Kirim 10–15 request login salah berturut-turut ke endpoint login lawan -> amati apakah tetap `401` tanpa `429`.
5. **Security Headers, XSS & Formula Injection**: Periksa response headers (`X-Frame-Options`, `Content-Security-Policy`), uji input URL `javascript:alert(1)`, serta cek apakah data bernilai `=1+1` diekspor mentah ke Excel/CSV tanpa prefix sanitasi.
6. **Encryption & Audit Trail Verification**: Periksa apakah data sensitif tersimpan plaintext di DB dan apakah percobaan serangan yang kita lakukan tercatat dengan rapi (anti-repudiation) oleh aplikasi lawan.
