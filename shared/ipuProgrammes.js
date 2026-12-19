/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const IPU_PROGRAMMES = {
  "016": { short: "B.Arch", name: "Bachelor of Architecture" },
  "017": { short: "BBA", name: "Bachelor of Business Administration" },
  "018": { short: "BBA (B&I)", name: "Bachelor of Business Administration (Banking & Insurance)" },
  "019": { short: "BBA (CAM)", name: "Bachelor of Business Administration (Computer Aided Management)" },
  "020": { short: "BCA", name: "Bachelor of Computer Applications" },
  "021": { short: "B.Ed", name: "Bachelor of Education" },
  "024": { short: "BA-JMC", name: "Bachelor of Arts (Journalism & Mass Communication)" },
  "027": { short: "B.Tech CSE", name: "Bachelor of Technology (Computer Science & Engineering)" },
  "028": { short: "B.Tech ECE", name: "Bachelor of Technology (Electronics & Communication Engineering)" },
  "031": { short: "B.Tech IT", name: "Bachelor of Technology (Information Technology)" },
  "034": { short: "B.Tech CE", name: "Bachelor of Technology (Civil Engineering)" },
  "035": { short: "BBA-LLB", name: "Integrated BBA LL.B. (Hons)" },
  "036": { short: "B.Tech MAE", name: "Bachelor of Technology (Mechanical & Automation Engineering)" },
  "037": { short: "B.Tech ICE", name: "Bachelor of Technology (Instrumentation & Control Engineering)" },
  "038": { short: "BA-LLB", name: "Integrated BA LL.B. (Hons)" },
  "039": { short: "MBA", name: "Master of Business Administration" },
  "040": { short: "MBA (FM)", name: "Master of Business Administration (Financial Management)" },
  "044": { short: "MCA", name: "Master of Computer Applications" },
  "048": { short: "B.Tech Chem", name: "Bachelor of Technology (Chemical Engineering)" },
  "049": { short: "B.Tech EEE", name: "Bachelor of Technology (Electrical & Electronics Engineering)" },
  "050": { short: "B.Tech EE", name: "Bachelor of Technology (Electrical Engineering)" },
  "053": { short: "BHMCT", name: "Bachelor of Hotel Management & Catering Technology" },
  "059": { short: "M.Tech CSE", name: "Master of Technology (Computer Science & Engineering)" },
  "061": { short: "B.Pharm", name: "Bachelor of Pharmacy" },
  "064": { short: "BPT", name: "Bachelor of Physiotherapy" },
  "065": { short: "BOT", name: "Bachelor of Occupational Therapy" },
  "066": { short: "BPO", name: "Bachelor in Prosthetics & Orthotics" },
  "067": { short: "BASLP", name: "Bachelor of Audiology & Speech Language Pathology" },
  "072": { short: "B.Tech AI & DS", name: "Bachelor of Technology (Artificial Intelligence & Data Science)" },
  "073": { short: "B.Tech AI & ML", name: "Bachelor of Technology (Artificial Intelligence & Machine Learning)" },
  "077": { short: "M.Tech ECE", name: "Master of Technology (Electronics & Communication Engineering)" },
  "101": { short: "MBA", name: "Master of Business Administration" },
  "105": { short: "MCA", name: "Master of Computer Applications" },
  "111": { short: "B.Tech ME", name: "Bachelor of Technology (Mechanical Engineering)" },
  "112": { short: "LL.M", name: "Master of Laws (LL.M)" },
  "114": { short: "BCA", name: "Bachelor of Computer Applications" },
  "116": { short: "B.Tech AI & ML", name: "Bachelor of Technology (Artificial Intelligence & Machine Learning)" },
  "117": { short: "B.Tech IIoT", name: "Bachelor of Technology (Industrial Internet of Things)" },
  "118": { short: "B.Tech Automation", name: "Bachelor of Technology (Automation & Robotics)" },
  "119": { short: "B.Tech AI & DS", name: "Bachelor of Technology (Artificial Intelligence & Data Science)" },
  "121": { short: "LL.B", name: "Integrated Bachelor of Laws" },
  "125": { short: "BBA", name: "Bachelor of Business Administration" },
  "127": { short: "B.Tech CST", name: "Bachelor of Technology (Computer Science & Technology)" },
  "128": { short: "B.Tech ITE", name: "Bachelor of Technology (Information Technology & Engineering)" },
  "131": { short: "B.Tech", name: "Bachelor of Technology" },
  "133": { short: "B.Pharm", name: "Bachelor of Pharmacy" },
  "134": { short: "B.Sc Nursing", name: "Bachelor of Science (Hons) Nursing" },
  "141": { short: "B.Des", name: "Bachelor of Design" },
  "146": { short: "B.Com (H)", name: "Bachelor of Commerce (Honours)" },
  "154": { short: "BPT", name: "Bachelor of Physiotherapy" },
  "164": { short: "BDS", name: "Bachelor of Dental Surgery" },
  "184": { short: "BA Eng (H)", name: "Bachelor of Arts (English Honours)" },
  "217": { short: "BA Eco (H)", name: "Bachelor of Arts (Economics Honours)" },
  "501": { short: "B.Voc", name: "Bachelor of Vocation" },
  "888": { short: "B.Com (H)", name: "Bachelor of Commerce (Honours)" },
};

const STOP_WORDS = new Set([
  "of",
  "in",
  "and",
  "the",
  "for",
  "with",
  "to",
  "honours",
  "hons",
  "integrated",
  "general",
  "shift",
  "morning",
  "evening",
]);

function deriveBTechShort(name) {
  const lower = name.toLowerCase();
  if (/artificial\s+intelligence.*data\s+science|\bai\s*&?\s*ds\b/.test(lower)) return "B.Tech AI & DS";
  if (/artificial\s+intelligence.*machine\s+learning|\bai\s*&?\s*ml\b/.test(lower)) return "B.Tech AI & ML";
  if (/industrial\s+internet\s+of\s+things|\biiot\b/.test(lower)) return "B.Tech IIoT";
  if (/automation\s*&?\s*robotics/.test(lower)) return "B.Tech A&R";
  if (/computer\s+science\s*&?\s*technology|\bcst\b/.test(lower)) return "B.Tech CST";
  if (/computer\s+science|\bcse\b/.test(lower)) return "B.Tech CSE";
  if (/information\s+technology|\bite?\b/.test(lower)) return "B.Tech IT";
  if (/electronics\s*(?:&|and)\s*communication|\bece\b/.test(lower)) return "B.Tech ECE";
  if (/electrical\s*(?:&|and)\s*electronics|\beee\b/.test(lower)) return "B.Tech EEE";
  if (/electrical\s+engineering|\bee\b/.test(lower)) return "B.Tech EE";
  if (/mechanical\s*(?:&|and)\s*automation|\bmae\b/.test(lower)) return "B.Tech MAE";
  if (/mechanical\s+engineering|\bme\b/.test(lower)) return "B.Tech ME";
  if (/civil\s+engineering|\bce\b/.test(lower)) return "B.Tech CE";
  if (/instrumentation\s*(?:&|and)\s*control|\bice\b/.test(lower)) return "B.Tech ICE";
  if (/chemical\s+engineering/.test(lower)) return "B.Tech Chem";
  if (/biotech/.test(lower)) return "B.Tech Biotech";
  const paren = name.match(/\(([^)]+)\)/);
  if (paren?.[1]) {
    const branch = paren[1].trim();
    if (branch.length <= 12) return `B.Tech ${branch}`;
    const words = branch
      .split(/[\s&,/]+/)
      .filter((w) => w && !STOP_WORDS.has(w.toLowerCase()));
    if (words.length >= 2) {
      return `B.Tech ${words.map((w) => w[0].toUpperCase()).join("").slice(0, 6)}`;
    }
  }
  return "B.Tech";
}

export function deriveProgrammeShort(progName, programmeCode) {
  const raw = String(progName || "").replace(/\s+/g, " ").trim();
  const code = String(programmeCode || "").replace(/\D/g, "");
  const codeMeta = IPU_PROGRAMMES[code];

  if (!raw || /^ggsipu(?:\s+undergraduate)?\s+programme$/i.test(raw)) {
    return codeMeta?.short ?? (code && code !== "000" ? `Prog ${code}` : "GGSIPU");
  }

  const lower = raw.toLowerCase();

  if (/b\.?\s*tech|bachelor\s+of\s+technology/.test(lower)) {
    return deriveBTechShort(raw);
  }
  if (/m\.?\s*tech|master\s+of\s+technology/.test(lower)) {
    const btechLike = deriveBTechShort(raw.replace(/m\.?\s*tech|master\s+of\s+technology/i, "B.Tech"));
    return btechLike === "B.Tech" ? "M.Tech" : btechLike.replace(/^B\.Tech/, "M.Tech");
  }
  if (/b\.?\s*c\.?\s*a\b|bachelor\s+of\s+computer\s+applications/.test(lower)) return "BCA";
  if (/m\.?\s*c\.?\s*a\b|master\s+of\s+computer\s+applications/.test(lower)) return "MCA";
  if (/bba\s*[-–]?\s*ll\.?\s*b/.test(lower)) return "BBA-LLB";
  if (/ba\s*[-–]?\s*ll\.?\s*b/.test(lower)) return "BA-LLB";
  if (/\bll\.?\s*m\b|master\s+of\s+laws/.test(lower)) return "LL.M";
  if (/\bll\.?\s*b\b|bachelor\s+of\s+laws/.test(lower)) return "LL.B";
  if (/b\.?\s*b\.?\s*a\b|bachelor\s+of\s+business\s+administration/.test(lower)) {
    if (/banking|insurance|\bb\s*&\s*i\b/.test(lower)) return "BBA (B&I)";
    if (/computer\s+aided|\bcam\b/.test(lower)) return "BBA (CAM)";
    if (/tour|travel|\bttm\b/.test(lower)) return "BBA (TTM)";
    return "BBA";
  }
  if (/m\.?\s*b\.?\s*a\b|master\s+of\s+business\s+administration/.test(lower)) {
    if (/financial\s+management|\bfm\b/.test(lower)) return "MBA (FM)";
    if (/international\s+business|\bib\b/.test(lower)) return "MBA (IB)";
    if (/analytics/.test(lower)) return "MBA (Analytics)";
    return "MBA";
  }
  if (/b\.?\s*com|bachelor\s+of\s+commerce/.test(lower)) return "B.Com (H)";
  if (/journalism|mass\s+comm|bjmc|ba\s*\(?\s*jmc/.test(lower)) return "BA-JMC";
  if (/economics/.test(lower) && /b\.?\s*a\b|bachelor\s+of\s+arts/.test(lower)) return "BA Eco (H)";
  if (/english/.test(lower) && /b\.?\s*a\b|bachelor\s+of\s+arts/.test(lower)) return "BA Eng (H)";
  if (/b\.?\s*arch|bachelor\s+of\s+architecture/.test(lower)) return "B.Arch";
  if (/b\.?\s*pharm|bachelor\s+of\s+pharmacy/.test(lower)) return "B.Pharm";
  if (/b\.?\s*ed\b|bachelor\s+of\s+education/.test(lower)) return "B.Ed";
  if (/m\.?\s*ed\b|master\s+of\s+education/.test(lower)) return "M.Ed";
  if (/physiotherapy|\bbpt\b/.test(lower)) return "BPT";
  if (/occupational\s+therapy|\bbot\b/.test(lower)) return "BOT";
  if (/prosthetics|\bbpo\b/.test(lower)) return "BPO";
  if (/audiology|speech\s+language|\bbaslp\b/.test(lower)) return "BASLP";
  if (/dental|\bbds\b/.test(lower)) return "BDS";
  if (/mbbs|bachelor\s+of\s+medicine/.test(lower)) return "MBBS";
  if (/hotel\s+management|\bbhmct\b/.test(lower)) return "BHMCT";
  if (/bachelor\s+of\s+design|\bb\.?\s*des\b/.test(lower)) return "B.Des";
  if (/bachelor\s+of\s+vocation|\bb\.?\s*voc\b/.test(lower)) return "B.Voc";
  if (/nursing/.test(lower)) return "B.Sc Nursing";
  if (/b\.?\s*sc\b|bachelor\s+of\s+science/.test(lower)) return "B.Sc";
  if (/m\.?\s*sc\b|master\s+of\s+science/.test(lower)) return "M.Sc";
  if (/b\.?\s*a\b|bachelor\s+of\s+arts/.test(lower)) return "BA";
  if (/m\.?\s*a\b|master\s+of\s+arts/.test(lower)) return "MA";

  if (codeMeta?.short) return codeMeta.short;
  if (raw.length <= 18) return raw;

  const words = raw
    .replace(/\([^)]*\)/g, " ")
    .split(/[\s&,/.-]+/)
    .filter((w) => w && !STOP_WORDS.has(w.toLowerCase()));
  if (words.length >= 2) {
    return words.map((w) => w[0].toUpperCase()).join("").slice(0, 8);
  }
  return raw.slice(0, 18);
}

export function isMessyProgrammeShort(short) {
  const clean = String(short || "").trim();
  if (!clean) return true;
  if (/^(?:bachelor|master|integrated|diploma)\s+of\b/i.test(clean)) return true;
  if (/^(?:prog\s*\d+|ggsipu.*)$/i.test(clean)) return true;
  if (clean.length > 20) return true;
  return false;
}

export function extractProgrammeCode(programmeCode, enrollmentNo) {
  const direct = String(programmeCode || "").replace(/\D/g, "");
  if (direct.length === 3 && direct !== "000") return direct;
  const enrDigits = String(enrollmentNo || "").replace(/\D/g, "");
  if (enrDigits.length >= 9) {
    const sliced = enrDigits.slice(6, 9);
    if (sliced !== "000") return sliced;
  }
  return direct || "000";
}

export function resolveProgrammeInfo({
  programmeCode,
  enrollmentNo,
  programmeShort,
  programmeName,
}) {
  const code = extractProgrammeCode(programmeCode, enrollmentNo);
  const codeMeta = IPU_PROGRAMMES[code];
  const cleanName = String(programmeName || "").trim();
  const cleanShort = String(programmeShort || "").trim();

  let short = "";
  if (cleanName && !/^ggsipu(?:\s+undergraduate)?\s+programme$/i.test(cleanName)) {
    short = deriveProgrammeShort(cleanName, code);
  } else if (cleanShort && !isMessyProgrammeShort(cleanShort)) {
    short = cleanShort;
  } else if (codeMeta?.short) {
    short = codeMeta.short;
  } else if (cleanShort) {
    short = deriveProgrammeShort(cleanShort, code);
  } else {
    short = code && code !== "000" ? `Prog ${code}` : "GGSIPU";
  }

  const name =
    cleanName && !/^ggsipu(?:\s+undergraduate)?\s+programme$/i.test(cleanName)
      ? cleanName
      : codeMeta?.name || cleanShort || short;

  return {
    code,
    short,
    name,
  };
}
