import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { encryptPII, isEncryptedValue } from "../lib/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding arah database...");

  // 1. Akun Guru BK (Pre-seeded, aman tanpa registrasi luar)
  const hashedPasswordNenda = await bcrypt.hash("GuruBK2026!", 10);
  const hashedPasswordTimBK = await bcrypt.hash("SMKN4Hebat!", 10);

  await prisma.userBK.upsert({
    where: { email: "nenda@smkn4padalarang.sch.id" },
    update: {
      role: "koordinator_bk",
      school: "SMKN 4 Padalarang",
      assignedGrades: "X,XI,XII",
      isActive: true,
    },
    create: {
      name: "Ibu Nenda, S.Pd.",
      email: "nenda@smkn4padalarang.sch.id",
      password: hashedPasswordNenda,
      role: "koordinator_bk",
      school: "SMKN 4 Padalarang",
      assignedGrades: "X,XI,XII",
      isActive: true,
    },
  });

  await prisma.userBK.upsert({
    where: { email: "bk@smkn4padalarang.sch.id" },
    update: {
      role: "guru_bk",
      school: "SMKN 4 Padalarang",
      assignedGrades: "XII",
      isActive: true,
    },
    create: {
      name: "Tim Konseling BK SMKN 4",
      email: "bk@smkn4padalarang.sch.id",
      password: hashedPasswordTimBK,
      role: "guru_bk",
      school: "SMKN 4 Padalarang",
      assignedGrades: "XII",
      isActive: true,
    },
  });

  // 2. Bank Soal RIASEC SMKN 4 Padalarang (30 butir instrumen, 5 butir per dimensi)
  const questionsData = [
    // R - REALISTIC (Praktis, Mesin, Perkakas, Fisik, Lapangan)
    {
      category: "R",
      orderNumber: 1,
      text: "Saya senang merakit, membongkar, atau memperbaiki perangkat keras komputer, mesin, atau komponen elektronik.",
    },
    {
      category: "R",
      orderNumber: 2,
      text: "Saya lebih suka kegiatan praktik langsung di bengkel/laboratorium daripada berlama-lama duduk membaca teori abstrak.",
    },
    {
      category: "R",
      orderNumber: 3,
      text: "Saya tertarik mempelajari cara kerja jaringan kabel fiber optik, kelistrikan, atau sistem mekanik motor/mobil.",
    },
    {
      category: "R",
      orderNumber: 4,
      text: "Saya menyukai pekerjaan luar ruangan (outdoor) atau lingkungan industri yang menuntut keterampilan teknis fisik.",
    },
    {
      category: "R",
      orderNumber: 5,
      text: "Saya terampil mengoperasikan perkakas kerja teknik, alat ukur presisi, atau peralatan bengkel untuk memproduksi benda nyata.",
    },

    // I - INVESTIGATIVE (Analitis, Logika, Pemecahan Masalah, Sains, Riset)
    {
      category: "I",
      orderNumber: 6,
      text: "Saya menikmati mencari pola logis, memecahkan masalah matematika, atau menemukan akar penyebab kode error (debugging).",
    },
    {
      category: "I",
      orderNumber: 7,
      text: "Saya penasaran memahami bagaimana suatu perangkat lunak, algoritma, atau kecerdasan buatan (AI) dapat bekerja.",
    },
    {
      category: "I",
      orderNumber: 8,
      text: "Saya suka menganalisis data, grafik statistik, atau melakukan eksperimen untuk membuktikan suatu hipotesis.",
    },
    {
      category: "I",
      orderNumber: 9,
      text: "Saya lebih tertantang menyelesaikan persoalan rumit yang membutuhkan pemikiran kritis dan konsentrasi mendalam.",
    },
    {
      category: "I",
      orderNumber: 10,
      text: "Saya gemar mencari tahu fakta ilmiah, membaca perkembangan riset teknologi mutakhir, dan menyelidiki fenomena baru.",
    },

    // A - ARTISTIC (Kreatif, Desain Visual, Estetika, Ekspresi Bebas)
    {
      category: "A",
      orderNumber: 11,
      text: "Saya senang membuat sketsa visual, ilustrasi digital, desain logo, atau layout antarmuka aplikasi (UI/UX).",
    },
    {
      category: "A",
      orderNumber: 12,
      text: "Saya memiliki kepekaan terhadap pemilihan warna, tipografi, komposisi audio visual, atau sinematografi video.",
    },
    {
      category: "A",
      orderNumber: 13,
      text: "Saya lebih menyukai tugas yang memberi kebebasan berkreasi dan inovasi orisinal dibanding tugas yang kaku dengan aturan baku.",
    },
    {
      category: "A",
      orderNumber: 14,
      text: "Saya tertarik pada bidang multimedia, animasi 2D/3D, fotografi, atau pembuatan konten kreatif.",
    },
    {
      category: "A",
      orderNumber: 15,
      text: "Saya senang mengekspresikan gagasan dan imajinasi ke dalam bentuk karya seni, visual grafis, atau tulisan yang unik.",
    },

    // S - SOCIAL (Membimbing, Komunikasi, Pelayanan, Mengajar, Empati)
    {
      category: "S",
      orderNumber: 16,
      text: "Saya merasa puas ketika bisa membantu teman memahami pelajaran yang sulit atau memberikan solusi masalah pribadi.",
    },
    {
      category: "S",
      orderNumber: 17,
      text: "Saya menikmati kerja kelompok, berdiskusi aktif, dan menjadi jembatan komunikasi antar anggota tim.",
    },
    {
      category: "S",
      orderNumber: 18,
      text: "Saya peduli dengan isu-isu sosial kemasyarakatan dan terdorong untuk memberikan dampak positif bagi orang lain.",
    },
    {
      category: "S",
      orderNumber: 19,
      text: "Saya tertarik pada profesi yang banyak berinteraksi dengan manusia, seperti pendidik, konselor, fasilitator, atau pelayanan masyarakat.",
    },
    {
      category: "S",
      orderNumber: 20,
      text: "Saya peka terhadap perasaan orang lain dan senang mendengarkan cerita mereka untuk membantu menyelesaikan persoalan bersama.",
    },

    // E - ENTERPRISING (Kepemimpinan, Bisnis, Negosiasi, Mempengaruhi, Inisiatif)
    {
      category: "E",
      orderNumber: 21,
      text: "Saya percaya diri berbicara di depan umum, mempresentasikan ide proyek, atau memimpin jalannya suatu organisasi/kegiatan.",
    },
    {
      category: "E",
      orderNumber: 22,
      text: "Saya tertarik pada dunia wirausaha (startup), strategi pemasaran digital, dan cara menghasilkan keuntungan bisnis.",
    },
    {
      category: "E",
      orderNumber: 23,
      text: "Saya senang meyakinkan orang lain terhadap gagasan saya dan mampu bernegosiasi untuk mencapai kesepakatan.",
    },
    {
      category: "E",
      orderNumber: 24,
      text: "Saya berani mengambil risiko yang terukur demi mencapai target prestasi atau keberhasilan tim yang lebih tinggi.",
    },
    {
      category: "E",
      orderNumber: 25,
      text: "Saya senang mengorganisasi kegiatan, mendelegasikan tugas ke rekan tim, dan memotivasi mereka untuk mencapai target besar.",
    },

    // C - CONVENTIONAL (Terstruktur, Ketelitian, Tata Kelola Data, Arsip, Regulasi)
    {
      category: "C",
      orderNumber: 26,
      text: "Saya menyukai pekerjaan yang teratur, memiliki prosedur operasional standar (SOP) jelas, dan rapi secara dokumentasi.",
    },
    {
      category: "C",
      orderNumber: 27,
      text: "Saya teliti dalam mengelola catatan keuangan, pembukuan jurnal akuntansi, atau tabel data Microsoft Excel.",
    },
    {
      category: "C",
      orderNumber: 28,
      text: "Saya cermat memeriksa detail informasi agar terhindar dari kekeliruan administrasi atau kepatuhan peraturan.",
    },
    {
      category: "C",
      orderNumber: 29,
      text: "Saya nyaman bekerja dengan basis data terstruktur, pengarsipan berkas digital, dan sistem manajemen inventaris.",
    },
    {
      category: "C",
      orderNumber: 30,
      text: "Saya terbiasa menyusun jadwal kegiatan secara tertib, mematuhi instruksi tertulis, dan menyelesaikan tugas secara sistematis.",
    },
  ];

  for (const q of questionsData) {
    const existing = await prisma.question.findFirst({
      where: { orderNumber: q.orderNumber },
    });
    if (existing) {
      await prisma.question.update({
        where: { id: existing.id },
        data: { text: q.text, category: q.category },
      });
    } else {
      await prisma.question.create({ data: q });
    }
  }

  // 3. Data Kampus (PTN & PTS Jawa Barat & Nasional)
  const campusData = [
    {
      name: "Institut Teknologi Nasional Bandung",
      shortName: "ITENAS Bandung",
      type: "PTS",
      city: "Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.itenas.ac.id",
      admissionPaths: JSON.stringify([
        "Jalur PMDK (Rapor)",
        "Jalur USM",
        "Beasiswa Yayasan Pendidikan Dayang Sumbi",
        "KIP-Kuliah PTS",
      ]),
    },
    {
      name: "Institut Teknologi Bandung",
      shortName: "ITB",
      type: "PTN-BH",
      city: "Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.itb.ac.id",
      admissionPaths: JSON.stringify(["SNBP", "UTBK-SNBT", "Seleksi Mandiri ITB"]),
    },
    {
      name: "Universitas Padjadjaran",
      shortName: "UNPAD",
      type: "PTN-BH",
      city: "Sumedang / Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.unpad.ac.id",
      admissionPaths: JSON.stringify(["SNBP", "UTBK-SNBT", "SMUP Unpad"]),
    },
    {
      name: "Telkom University",
      shortName: "Tel-U",
      type: "PTS",
      city: "Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://telkomuniversity.ac.id",
      admissionPaths: JSON.stringify([
        "Jalur Prestasi Akademik (JPA)",
        "Jalur Vokasi",
        "Beasiswa Aperti BUMN",
        "KIP-Kuliah PTS",
      ]),
    },
    {
      name: "Politeknik Negeri Bandung",
      shortName: "POLBAN",
      type: "PTN",
      city: "Bandung Barat",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.polban.ac.id",
      admissionPaths: JSON.stringify(["SNBP Vokasi", "UTBK-SNBT Vokasi", "SMB Politeknik"]),
    },
    {
      name: "Universitas Pendidikan Indonesia",
      shortName: "UPI",
      type: "PTN-BH",
      city: "Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.upi.edu",
      admissionPaths: JSON.stringify(["SNBP", "UTBK-SNBT", "SM UPI"]),
    },
    {
      name: "Universitas Indonesia",
      shortName: "UI",
      type: "PTN-BH",
      city: "Depok",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.ui.ac.id",
      admissionPaths: JSON.stringify(["SNBP", "UTBK-SNBT", "SIMAK UI"]),
    },
    {
      name: "Universitas Komputer Indonesia",
      shortName: "UNIKOM",
      type: "PTS",
      city: "Bandung",
      province: "Jawa Barat",
      accreditation: "Unggul",
      websiteUrl: "https://www.unikom.ac.id",
      admissionPaths: JSON.stringify(["USM Reguler", "Jalur Rapor", "Beasiswa Prestasi"]),
    },
  ];

  const createdCampuses: Record<string, number> = {};
  for (const c of campusData) {
    let cp = await prisma.campus.findFirst({ where: { shortName: c.shortName } });
    if (!cp) {
      cp = await prisma.campus.create({ data: c });
    }
    createdCampuses[c.shortName] = cp.id;
  }

  // 4. Data Master Program Studi (Jurusan) & Matriks RIASEC
  const majorData = [
    {
      code: "IF",
      name: "Teknik Informatika / Ilmu Komputer",
      degree: "S1",
      category: "Saintek",
      riasecPrimary: "I",
      riasecSecondary: "R",
      description:
        "Fokus pada rekayasa perangkat lunak, algoritma pemrograman, kecerdasan buatan (AI), arsitektur komputasi awan, dan keamanan siber.",
      matchReasons:
        "Cocok untuk individu yang memiliki kemampuan logika kuat, senang memecahkan teka-teki kode, dan menyukai eksplorasi teknologi mutakhir.",
      coreSubjects: JSON.stringify([
        "Algoritma & Struktur Data",
        "Pemrograman Berorientasi Objek",
        "Kecerdasan Buatan & Machine Learning",
        "Rekayasa Perangkat Lunak",
        "Jaringan Komputer & Keamanan Siber",
        "Basis Data Lanjut",
      ]),
      careerProspects: JSON.stringify([
        "Software Engineer / Developer",
        "AI / Machine Learning Specialist",
        "Cloud Architect",
        "Cyber Security Analyst",
        "DevOps Engineer",
      ]),
      passingGradeTip:
        "Ketat pada SNBP dan UTBK. Persiapkan portofolio coding atau piagam lomba jika mendaftar SNBP.",
      campusShortNames: ["ITB", "ITENAS Bandung", "Tel-U", "UNPAD", "POLBAN", "UI"],
    },
    {
      code: "SI",
      name: "Sistem Informasi",
      degree: "S1",
      category: "Saintek",
      riasecPrimary: "I",
      riasecSecondary: "E",
      description:
        "Menggabungkan ilmu teknologi komputer dengan tata kelola manajemen bisnis, perancangan sistem informasi perusahaan, dan analitik data.",
      matchReasons:
        "Sangat pas bagi yang suka teknologi namun juga senang berinteraksi, memimpin proyek, dan memikirkan strategi nilai bisnis.",
      coreSubjects: JSON.stringify([
        "Manajemen Proses Bisnis",
        "Analisis & Perancangan Sistem",
        "Data Analytics & Business Intelligence",
        "Manajemen Proyek TI",
        "E-Commerce & Digital Enterprise",
        "Tata Kelola TI (IT Governance)",
      ]),
      careerProspects: JSON.stringify([
        "Product Manager",
        "Business Analyst",
        "IT Consultant",
        "Data Analyst",
        "Enterprise System Specialist",
      ]),
      passingGradeTip:
        "Peluang besar bagi siswa SMK jurusan RPL dan Bisnis Manajemen yang ingin menjembatani teknologi dan bisnis.",
      campusShortNames: ["ITENAS Bandung", "Tel-U", "UI", "UNIKOM", "POLBAN"],
    },
    {
      code: "DKV",
      name: "Desain Komunikasi Visual (DKV)",
      degree: "S1",
      category: "Soshum",
      riasecPrimary: "A",
      riasecSecondary: "E",
      description:
        "Studi mengenai penyampaian pesan komunikasi melalui media visual seperti ilustrasi, tipografi, fotografi, branding, dan animasi multimedia interaktif.",
      matchReasons:
        "Sangat ideal bagi talenta yang kreatif, ekspresif, peka terhadap estetika gambar, dan menyukai dunia visual storytelling.",
      coreSubjects: JSON.stringify([
        "Desain Grafis & Tipografi",
        "UI/UX Design Mobile & Web",
        "Animasi & Motion Graphics",
        "Branding & Identitas Visual",
        "Fotografi & Videografi Kreatif",
        "Creative Advertising",
      ]),
      careerProspects: JSON.stringify([
        "UI/UX Designer",
        "Creative Director",
        "Motion Graphic Designer",
        "Brand Specialist",
        "Illustrator / Concept Artist",
      ]),
      passingGradeTip:
        "Wajib mengunggah portofolio gambar dan karya kreatif pada SNBP maupun UTBK-SNBT.",
      campusShortNames: ["ITB", "ITENAS Bandung", "Tel-U", "UPI", "UNIKOM"],
    },
    {
      code: "TE",
      name: "Teknik Elektro & Mekatronika",
      degree: "S1",
      category: "Saintek",
      riasecPrimary: "R",
      riasecSecondary: "I",
      description:
        "Mempelajari sistem kelistrikan, elektronika mikrokontroler, robotika, Internet of Things (IoT), otomatisasi industri, dan telekomunikasi sinyal.",
      matchReasons:
        "Cocok untuk individu yang suka merakit rangkaian fisik, menyolder perangkat, dan menggabungkan sensor dengan kontrol program.",
      coreSubjects: JSON.stringify([
        "Rangkaian Listrik & Elektronika",
        "Mikrokontroler & Sistem Tertanam (Embedded)",
        "Robotika & Otomasi Pabrik",
        "Internet of Things (IoT)",
        "Sistem Kontrol Tenaga Listrik",
      ]),
      careerProspects: JSON.stringify([
        "Robotics Engineer",
        "IoT Hardware Engineer",
        "Automation Engineer",
        "Electrical Maintenance Engineer",
        "Telecommunications Specialist",
      ]),
      passingGradeTip:
        "Linier kuat dengan siswa SMK jurusan Teknik Ketenagalistrikan, Elektronika, dan TKJ.",
      campusShortNames: ["ITB", "ITENAS Bandung", "Tel-U", "POLBAN", "UPI"],
    },
    {
      code: "TM",
      name: "Teknik Mesin & Otomotif",
      degree: "S1",
      category: "Saintek",
      riasecPrimary: "R",
      riasecSecondary: "I",
      description:
        "Mendalami prinsip mekanika, termodinamika, perancangan komponen kendaraan, material manufaktur, dan sistem konversi energi terbarukan.",
      matchReasons:
        "Sangat tepat untuk pecinta mesin, konstruksi mekanik, desain CAD 3D, dan pemeliharaan alat berat/kendaraan.",
      coreSubjects: JSON.stringify([
        "Kinematika & Dinamika Teknik",
        "Desain Teknik Mesin & CAD/CAM",
        "Teknologi Motor Bakar & Kendaraan Listrik",
        "Proses Manufaktur & Metalurgi",
        "Termodinamika & Fluida",
      ]),
      careerProspects: JSON.stringify([
        "Mechanical Design Engineer",
        "Automotive Development Specialist",
        "Plant Maintenance Engineer",
        "Quality Control Manager",
        "Manufacturing Specialist",
      ]),
      passingGradeTip:
        "Sangat cocok untuk siswa SMK Teknik Pemesinan dan Teknik Kendaraan Ringan/Otomotif.",
      campusShortNames: ["ITB", "ITENAS Bandung", "POLBAN", "UPI"],
    },
    {
      code: "AK",
      name: "Akuntansi Perpajakan & Keuangan",
      degree: "S1",
      category: "Soshum",
      riasecPrimary: "C",
      riasecSecondary: "E",
      description:
        "Mempelajari pencatatan sistematis transaksi keuangan, audit laporan, perencanaan perpajakan, dan tata kelola regulasi perbankan modern.",
      matchReasons:
        "Ideal untuk orang yang cermat, teliti memeriksa angka, teratur, dan menyukai kepatuhan aturan standar akuntansi.",
      coreSubjects: JSON.stringify([
        "Akuntansi Keuangan Menengah",
        "Perpajakan Digital & Regulasi",
        "Auditing & Investigasi Forensik",
        "Sistem Informasi Akuntansi (SIA)",
        "Analisis Laporan Keuangan",
      ]),
      careerProspects: JSON.stringify([
        "Auditor Publik (KAP)",
        "Financial Analyst",
        "Tax Consultant",
        "Corporate Accountant",
        "Risk Compliance Officer",
      ]),
      passingGradeTip:
        "Linier kuat untuk siswa SMK Akuntansi dan Keuangan Lembaga.",
      campusShortNames: ["UNPAD", "UPI", "POLBAN", "Tel-U"],
    },
    {
      code: "MAN",
      name: "Manajemen Bisnis & Pemasaran Digital",
      degree: "S1",
      category: "Soshum",
      riasecPrimary: "E",
      riasecSecondary: "S",
      description:
        "Studi mengenai pengelolaan operasional organisasi bisnis, manajemen sumber daya manusia, kepemimpinan tim, dan strategi pemasaran era digital.",
      matchReasons:
        "Sangat cocok bagi komunikator ulung, berjiwa pemimpin, kreatif dalam strategi jualan, dan ambisius membangun relasi.",
      coreSubjects: JSON.stringify([
        "Manajemen Strategik & Pemasaran",
        "Digital Marketing & Growth Hacking",
        "Manajemen Sumber Daya Manusia",
        "Kewirausahaan & Model Bisnis Baru",
        "Komunikasi Bisnis & Negosiasi",
      ]),
      careerProspects: JSON.stringify([
        "Digital Marketing Manager",
        "Human Resource Specialist (HR)",
        "Business Development Executive",
        "Operations Specialist",
        "Entrepreneur / Founder",
      ]),
      passingGradeTip:
        "Pilihan favorit jalur Soshum dengan daya tampung luas di berbagai PTN dan PTS.",
      campusShortNames: ["UNPAD", "ITENAS Bandung", "Tel-U", "UPI"],
    },
    {
      code: "STAT",
      name: "Sains Data & Statistika Terapan",
      degree: "S1",
      category: "Saintek",
      riasecPrimary: "I",
      riasecSecondary: "C",
      description:
        "Mempelajari teori probabilitas, pemodelan matematika, komputasi big data, dan teknik visualisasi data untuk pengambilan keputusan strategis.",
      matchReasons:
        "Cocok untuk individu yang teliti, gemar matematika terapan, dan menyukai eksplorasi kumpulan data besar.",
      coreSubjects: JSON.stringify([
        "Statistika Komputasi",
        "Machine Learning untuk Big Data",
        "Pemodelan Probabilitas Terapan",
        "Visualisasi & Interpretasi Data",
        "Eksplorasi Data Mining",
      ]),
      careerProspects: JSON.stringify([
        "Data Scientist",
        "Data Engineer",
        "Quantitative Analyst",
        "Market Research Analyst",
        "Actuarial Analyst",
      ]),
      passingGradeTip:
        "Bidang dengan lonjakan kebutuhan karir industri tertinggi di era AI.",
      campusShortNames: ["ITB", "UNPAD", "Tel-U", "UI"],
    },
  ];

  for (const m of majorData) {
    const { campusShortNames, ...majorFields } = m;
    let createdMajor = await prisma.major.findUnique({
      where: { code: m.code },
    });
    if (!createdMajor) {
      createdMajor = await prisma.major.create({ data: majorFields });
    }

    // Sambungkan ke kampus
    for (const cName of campusShortNames) {
      const cId = createdCampuses[cName];
      if (cId) {
        await prisma.majorOnCampus.upsert({
          where: {
            majorId_campusId: {
              majorId: createdMajor.id,
              campusId: cId,
            },
          },
          update: {},
          create: {
            majorId: createdMajor.id,
            campusId: cId,
            accreditationProdi: "A / Unggul",
            notes: "Program studi terakreditasi unggul dengan fasilitas modern.",
          },
        });
      }
    }
  }

  // 5. Sample Data Siswa & Hasil Tes (agar dasbor Guru BK langsung hidup)
  const sampleStudents = [
    {
      nisn: "0068192001",
      name: "Nabila Putri Pratama",
      school: "SMKN 4 Padalarang",
      className: "XII RPL 1",
      phone: "081234567801",
      scores: { R: 75, I: 92, A: 68, S: 55, E: 60, C: 84 },
      dominant: "IRC",
      topMajors: ["IF", "SI", "STAT"],
    },
    {
      nisn: "0068192002",
      name: "Rizky Ramadhan",
      school: "SMKN 4 Padalarang",
      className: "XII TKJ 2",
      phone: "081234567802",
      scores: { R: 90, I: 85, A: 45, S: 50, E: 65, C: 78 },
      dominant: "RIC",
      topMajors: ["TE", "IF", "TM"],
    },
    {
      nisn: "0068192003",
      name: "Siti Alawiyah",
      school: "SMKN 4 Padalarang",
      className: "XII DKV 1",
      phone: "081234567803",
      scores: { R: 50, I: 60, A: 95, S: 70, E: 80, C: 45 },
      dominant: "AES",
      topMajors: ["DKV", "SI", "MAN"],
    },
    {
      nisn: "0068192004",
      name: "Dimas Saputra",
      school: "SMKN 4 Padalarang",
      className: "XII Otomotif 1",
      phone: "081234567804",
      scores: { R: 95, I: 78, A: 40, S: 45, E: 55, C: 65 },
      dominant: "RIC",
      topMajors: ["TM", "TE", "IF"],
    },
    {
      nisn: "0068192005",
      name: "Nadya Safitri",
      school: "SMKN 4 Padalarang",
      className: "XII Akuntansi 2",
      phone: "081234567805",
      scores: { R: 40, I: 75, A: 50, S: 65, E: 82, C: 94 },
      dominant: "CEI",
      topMajors: ["AK", "MAN", "SI"],
    },
  ];

  for (const s of sampleStudents) {
    let student = await prisma.student.findUnique({ where: { nisn: s.nisn } });
    if (!student) {
      student = await prisma.student.create({
        data: {
          nisn: s.nisn,
          name: s.name,
          school: s.school,
          className: s.className,
          phone: s.phone,
        },
      });

      const session = await prisma.assessmentSession.create({
        data: {
          studentId: student.id,
          scoreR: s.scores.R,
          scoreI: s.scores.I,
          scoreA: s.scores.A,
          scoreS: s.scores.S,
          scoreE: s.scores.E,
          scoreC: s.scores.C,
          dominantRiasec: s.dominant,
          summaryTraits:
            "Memiliki profil penalaran logis yang kuat dan daya analisis sistematis.",
        },
      });

      let rank = 1;
      const labels = ["Pilihan Utama", "Alternatif Dekat", "Alternatif Berbobot"];
      for (const mCode of s.topMajors) {
        const major = await prisma.major.findUnique({ where: { code: mCode } });
        if (major) {
          const matchScore = rank === 1 ? 92.0 : rank === 2 ? 88.0 : 84.0;
          await prisma.assessmentResult.create({
            data: {
              sessionId: session.id,
              majorId: major.id,
              rank: rank,
              matchScore: matchScore,
              badgeLabel: labels[rank - 1] || "Alternatif Pilihan",
            },
          });
          rank++;
        }
      }
    }
  }

  // 6. Data Edukasi Awal (Mitos vs Fakta & Info Seleksi)
  const existingEduCount = await prisma.educationItem.count();
  if (existingEduCount === 0) {
    await prisma.educationItem.createMany({
      data: [
        {
          type: "MITOS_FAKTA",
          title: "Siswa SMK kalah saing dengan SMA saat mendaftar PTN.",
          subtitle: "Fakta Seleksi Nasional",
          content:
            "Sejak transformasi seleksi nasional, materi UTBK menguji penalaran umum (TPS) bukan tes mata pelajaran SMA murni. Di jalur SNBP vokasi dan SNBT, siswa SMK memiliki hak setara.",
        },
        {
          type: "MITOS_FAKTA",
          title: "Kuliah di Perguruan Tinggi Swasta (PTS) selalu sangat mahal.",
          subtitle: "Fakta Biaya & Beasiswa",
          content:
            "Banyak kampus swasta berkualitas (seperti ITENAS Bandung, Tel-U) menyediakan beasiswa prestasi rapor, beasiswa hafidz, beasiswa atlet, dan kuota KIP Kuliah PTS penuh 100%.",
        },
        {
          type: "MITOS_FAKTA",
          title: "Anak SMK hanya bisa memilih jurusan teknik.",
          subtitle: "Fakta Lintas Minat",
          content:
            "Siswa SMK bebas memilih jurusan apapun sesuai bakat sejatinya, baik rumpun Saintek (Informatika, Elektro) maupun Soshum (Manajemen, DKV, Akuntansi).",
        },
        {
          type: "INFO_BEASISWA",
          title: "KIP Kuliah Merdeka 2026 (PTN & PTS Terakreditasi)",
          subtitle: "Bantuan Pendidikan Pemerintah",
          content:
            "Membebaskan biaya pendaftaran seleksi, uang kuliah (UKT/SPP) hingga lulus, serta memberikan bantuan biaya hidup bulanan bagi siswa kelas XII yang memenuhi syarat ekonomi & akademik.",
        },
      ],
    });
  }

  // Enkripsi AES-256-GCM at-rest untuk PII siswa & catatan konseling yang masih plaintext
  const allStudents = await prisma.student.findMany();
  for (const st of allStudents) {
    const needEmail = st.email && !isEncryptedValue(st.email);
    const needPhone = st.phone && !isEncryptedValue(st.phone);
    if (needEmail || needPhone) {
      await prisma.student.update({
        where: { id: st.id },
        data: {
          ...(needEmail ? { email: encryptPII(st.email) } : {}),
          ...(needPhone ? { phone: encryptPII(st.phone) } : {}),
        },
      });
    }
  }

  const allSessions = await prisma.assessmentSession.findMany();
  for (const sess of allSessions) {
    const needNotes = sess.counselingNotes && !isEncryptedValue(sess.counselingNotes);
    const needReq = sess.counselingRequestNote && !isEncryptedValue(sess.counselingRequestNote);
    if (needNotes || needReq) {
      await prisma.assessmentSession.update({
        where: { id: sess.id },
        data: {
          ...(needNotes ? { counselingNotes: encryptPII(sess.counselingNotes) } : {}),
          ...(needReq ? { counselingRequestNote: encryptPII(sess.counselingRequestNote) } : {}),
        },
      });
    }
  }

  console.log("Seeding arah database & migrasi enkripsi PII selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
