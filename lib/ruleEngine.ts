export interface AnswerInput {
  questionId: number;
  category: string; // R, I, A, S, E, C
  score: number; // 1 to 5
}

export interface RiasecScores {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface MajorRuleData {
  id: number;
  code: string;
  name: string;
  category: string;
  riasecPrimary: string;
  riasecSecondary: string | null;
  description: string;
}

export interface RecommendationResult {
  majorId: number;
  majorCode: string;
  majorName: string;
  category: string;
  matchScore: number;
  rank: number;
  badgeLabel: string;
  matchReason: string;
}

export function calculateRiasecScores(answers: AnswerInput[]): RiasecScores {
  const totals: Record<string, { sum: number; count: number }> = {
    R: { sum: 0, count: 0 },
    I: { sum: 0, count: 0 },
    A: { sum: 0, count: 0 },
    S: { sum: 0, count: 0 },
    E: { sum: 0, count: 0 },
    C: { sum: 0, count: 0 },
  };

  answers.forEach((ans) => {
    const cat = ans.category.toUpperCase();
    if (totals[cat]) {
      totals[cat].sum += ans.score;
      totals[cat].count += 1;
    }
  });

  const scores: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const cat of ["R", "I", "A", "S", "E", "C"] as (keyof RiasecScores)[]) {
    const { sum, count } = totals[cat];
    if (count > 0) {
      // Score ranges 1 to 5; normalize to 0 - 100%
      // 1 -> 20%, 5 -> 100%
      const avg = sum / count;
      scores[cat] = Math.round((avg / 5) * 100);
    } else {
      scores[cat] = 50;
    }
  }

  return scores;
}

export function getDominantTraits(scores: RiasecScores): {
  code: string;
  summary: string;
  strengths: string[];
  careerTendencies: string[];
} {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const top3 = sorted.slice(0, 3).map(([key]) => key);
  const code = top3.join("");

  const traitNames: Record<string, string> = {
    R: "Realistik (Praktis & Keteknikan)",
    I: "Investigatif (Analitis & Logika)",
    A: "Artistik (Kreativitas & Desain)",
    S: "Sosial (Kolaboratif & Pembimbing)",
    E: "Enterprising (Kepemimpinan & Bisnis)",
    C: "Konvensional (Terstruktur & Detail)",
  };

  const traitStrengths: Record<string, string[]> = {
    R: ["Keahlian teknis & praktis langsung", "Pemahaman cara kerja sistem mekanik & perkakas"],
    I: ["Penalaran logis & pemecahan masalah kompleks", "Daya analisis data & berpikir kritis"],
    A: ["Daya imajinasi & kepekaan estetika visual", "Kemampuan ekspresi ide out-of-the-box"],
    S: ["Kemampuan komunikasi interpersonal", "Empati tinggi & kenyamanan bekerja dengan orang"],
    E: ["Inisiatif tinggi & jiwa kepemimpinan", "Kemampuan negosiasi & orientasi target prestasi"],
    C: ["Ketelitian tinggi terhadap detail angka & data", "Kerapian dalam kepatuhan prosedur & sistem"],
  };

  const careerTendenciesMap: Record<string, string[]> = {
    R: ["Bidang rekayasa industri, elektronika, manufaktur, dan jaringan fisik."],
    I: ["Bidang teknologi informasi, riset algoritma, sains data, dan pengembangan software."],
    A: ["Bidang desain visual, industri kreatif media, UI/UX, dan periklanan digital."],
    S: ["Bidang pendidikan, layanan konsultasi, komunikasi korporat, dan SDM."],
    E: ["Bidang manajemen bisnis, pemasaran strategis, kewirausahaan, dan kepemimpinan proyek."],
    C: ["Bidang akuntansi, tata kelola keuangan, administrasi basis data, dan kepatuhan sistem."],
  };

  const strengths = top3.flatMap((k) => traitStrengths[k] || []);
  const careerTendencies = top3.flatMap((k) => careerTendenciesMap[k] || []);

  const summary = `Profil dominanmu mencerminkan kecenderungan kuat pada dimensi ${traitNames[top3[0]]} dan ${traitNames[top3[1]]}. Kamu memiliki potensi optimal pada bidang yang menuntut kombinasi keterampilan berpikir logis dan penerapan praktis yang nyata.`;

  return { code, summary, strengths, careerTendencies };
}

export function computeRecommendations(
  scores: RiasecScores,
  majors: MajorRuleData[],
  studentClassName: string
): RecommendationResult[] {
  const normalizedClass = studentClassName.toUpperCase();

  interface RawCandidate {
    major: MajorRuleData;
    primaryCat: keyof RiasecScores;
    secondaryCat: keyof RiasecScores;
    primaryScore: number;
    secondaryScore: number;
    linearityBonus: number;
    finalScore: number;
  }

  const candidates: RawCandidate[] = majors.map((major) => {
    const primaryCat = major.riasecPrimary.toUpperCase() as keyof RiasecScores;
    const secondaryCat = (major.riasecSecondary?.toUpperCase() || primaryCat) as keyof RiasecScores;

    const primaryScore = scores[primaryCat] ?? 0;
    const secondaryScore = scores[secondaryCat] ?? 0;

    // Rumus murni & transparan: 85% dimensi utama + 15% dimensi pendukung
    const baseMatch = primaryScore * 0.85 + secondaryScore * 0.15;

    // Bonus linieritas jurusan SMK (jika sesuai konsentrasi keahlian siswa)
    let linearityBonus = 0;
    if (normalizedClass.includes("RPL") || normalizedClass.includes("REKAYASA PERANGKAT LUNAK")) {
      if (major.code === "IF") linearityBonus += 5;
      else if (major.code === "SI") linearityBonus += 3;
      else if (major.code === "STAT") linearityBonus += 2;
    } else if (normalizedClass.includes("TKJ") || normalizedClass.includes("JARINGAN")) {
      if (major.code === "TE") linearityBonus += 5;
      else if (major.code === "IF") linearityBonus += 3;
      else if (major.code === "SI") linearityBonus += 2;
    } else if (normalizedClass.includes("DKV") || normalizedClass.includes("DESAIN") || normalizedClass.includes("MULTIMEDIA")) {
      if (major.code === "DKV") linearityBonus += 5;
      else if (major.code === "SI") linearityBonus += 2;
    } else if (normalizedClass.includes("OTO") || normalizedClass.includes("TKR") || normalizedClass.includes("TBSM")) {
      if (major.code === "TM") linearityBonus += 5;
      else if (major.code === "TE") linearityBonus += 2;
    } else if (normalizedClass.includes("MESIN") || normalizedClass.includes("TPM")) {
      if (major.code === "TM") linearityBonus += 5;
      else if (major.code === "TE") linearityBonus += 2;
    } else if (normalizedClass.includes("AK") || normalizedClass.includes("AKUNTANSI")) {
      if (major.code === "AK") linearityBonus += 5;
      else if (major.code === "MAN") linearityBonus += 3;
    } else if (normalizedClass.includes("BDP") || normalizedClass.includes("BISNIS") || normalizedClass.includes("PEMASARAN")) {
      if (major.code === "MAN") linearityBonus += 5;
      else if (major.code === "SI") linearityBonus += 3;
      else if (major.code === "AK") linearityBonus += 2;
    }

    // Nilai murni apa adanya (0 - 100%) tanpa rekayasa paksa naik/turun
    const finalScore = Math.min(100, Math.max(0, Math.round(baseMatch + linearityBonus)));

    return {
      major,
      primaryCat,
      secondaryCat,
      primaryScore,
      secondaryScore,
      linearityBonus,
      finalScore,
    };
  });

  // Urutkan berdasarkan nilai murni tertinggi
  candidates.sort((a, b) => b.finalScore - a.finalScore);

  const labels = [
    "Pilihan Utama",
    "Alternatif Dekat",
    "Alternatif Berbobot",
    "Alternatif Pendukung",
    "Alternatif Pilihan",
  ];

  return candidates.map((c, index) => {
    const matchScore = c.finalScore;

    let reason = `Skor kecocokan ${matchScore}% dihitung dari dimensi utama ${c.primaryCat} (${c.primaryScore}% × 85%) dan pendukung ${c.secondaryCat} (${c.secondaryScore}% × 15%).`;
    if (c.linearityBonus > 0) {
      reason += ` Ditambah keselarasan kejuruan ${studentClassName} (+${c.linearityBonus}%).`;
    }

    return {
      majorId: c.major.id,
      majorCode: c.major.code,
      majorName: c.major.name,
      category: c.major.category,
      matchScore,
      rank: index + 1,
      badgeLabel: labels[index] || "Alternatif Pilihan",
      matchReason: reason,
    };
  });
}
