/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const GGSIPU_OFFICIAL_CREDITS = {
  // ===== BCA (NEP-2020 / Revised Scheme Sem 1-6) =====
  // Semester 1
  BCA101T: 4, // Programming for Problem Solving Using C
  BCA103T: 4, // Fundamental of Information Technology
  BCA105T: 4, // Web Technologies
  BCA107T: 4, // Mathematical Foundation for Computer Science
  BCA109T: 4, // Discrete Mathematics (Alt/Older Scheme)
  BCA131T: 2, // Technical Communication / Ability Enhancement
  BCA141T: 3, // Writing Skills
  BCA143T: 3, // Communication / SEC
  BCA171T: 2, // Bridge / Ability Enhancement
  BCA181T: 2, // Bridge Course in Mathematics
  BCA191T: 2, // Understanding India
  BCA101P: 2, // Programming for Problem Solving Using C Lab
  BCA103P: 2, // Fundamental of Information Technology Lab
  BCA105P: 1, // Web Technologies Lab
  BCA107P: 1,

  // Semester 2
  BCA102T: 4, // Database Management System (DBMS)
  BCA104T: 4, // Object Oriented Programming Using Java
  BCA106T: 4, // Data Structures and Algorithms
  BCA108T: 4, // Software Engineering
  BCA110T: 4, // Statistical Methods / Core Alt
  BCA132T: 2, // Ability Enhancement Course
  BCA142T: 3, // Soft Skills
  BCA144T: 3, // Skill Enhancement Course
  BCA192T: 2, // Environment Studies
  BCA194T: 2, // Value Added Course
  BCA102P: 1, // DBMS Lab
  BCA104P: 2, // Object Oriented Programming Using Java Lab
  BCA106P: 1, // Data Structures and Algorithms Lab
  BCA108P: 1, // Software Engineering Lab

  // Semester 3
  BCA201T: 4, // Python Programming
  BCA203T: 4, // Dynamic Web Designing
  BCA205T: 4, // Computer Organization and Architecture
  BCA207T: 4, // Discrete Mathematics
  BCA209T: 4, // Computer Networks / Core Alt
  BCA221T: 3, // Principles of Management and Organizational Behavior
  BCA223T: 3, // Management / Elective AEC
  BCA225T: 3, // Management / Elective AEC
  BCA231T: 2, // Critical Thinking / VAC
  BCA241T: 3, // Skill Enhancement Course
  BCA261: 4,  // Vocational Course
  BCA261T: 4,
  BCA263: 4,  // Vocational Elective
  BCA263T: 4,
  BCA291T: 2, // Human Values and Ethics
  BCA201P: 2, // Python Programming Lab
  BCA203P: 1, // Dynamic Web Designing Lab
  BCA205P: 1, // Computer Organization and Architecture Lab
  BCA207P: 1,

  // Semester 4
  BCA202T: 4, // Operating Systems
  BCA204T: 4, // Software Testing
  BCA206T: 4, // Java / Core Elective
  BCA208T: 4, // Core Elective
  BCA210T: 4, // Core Elective
  BCA212T: 4, // Introduction to Data Science
  BCA214T: 4, // Artificial Intelligence / Core Elective
  BCA216T: 4, // Cloud Computing / Core Elective
  BCA218T: 4, // Machine Learning / Core Elective
  BCA220T: 4, // Cyber Security / Core Elective
  BCA222T: 3, // Digital Marketing
  BCA224T: 3, // E-Commerce / Management Elective
  BCA226T: 3, // Entrepreneurship / Management Elective
  BCA232: 2,  // Introduction to Logic and Critical Thinking
  BCA232T: 2,
  BCA234: 2,  // Health and Wellness, Yoga Education and Sports and Fitness
  BCA234T: 2,
  BCA236: 2,  // Open / VAC Elective
  BCA236T: 2,
  BCA262: 4,  // Vocational Course
  BCA262T: 4,
  BCA292T: 2, // Value Added Course
  BCA202P: 1, // Operating Systems Lab
  BCA204P: 1, // Software Testing Lab
  BCA206P: 1,
  BCA208P: 1,
  BCA212P: 2, // Data Science Lab
  BCA214P: 2,
  BCA216P: 2,
  BCA218P: 2,
  BCA220P: 2,

  // Semester 5 & 6 BCA (NEP-2020 & CBCS)
  BCA301T: 4,
  BCA303T: 4,
  BCA305T: 4,
  BCA307T: 4,
  BCA309T: 4,
  BCA311T: 4,
  BCA313T: 4,
  BCA315T: 4,
  BCA317T: 4,
  BCA319T: 4,
  BCA321T: 3,
  BCA323T: 3,
  BCA331T: 2,
  BCA301P: 2,
  BCA303P: 1,
  BCA305P: 1,
  BCA307P: 1,
  BCA309P: 1,
  BCA311P: 1,
  BCA313P: 1,
  BCA315P: 1,
  BCA351: 4,  // Summer Training / Minor Project
  BCA353: 4,
  BCA361: 4,  // Vocational / Internship
  BCA302T: 4,
  BCA304T: 4,
  BCA306T: 4,
  BCA308T: 4,
  BCA310T: 4,
  BCA312T: 4,
  BCA314T: 4,
  BCA316T: 4,
  BCA318T: 4,
  BCA302P: 1,
  BCA304P: 1,
  BCA306P: 1,
  BCA352: 8,  // Major Project
  BCA354: 4,
  BCA362: 4,

  // Older BCA CBCS Scheme (2021-2023)
  BCA101: 4,
  BCA103: 4,
  BCA105: 4,
  BCA107: 4,
  BCA109: 4,
  BCA131: 2, // Technical Communication
  BCA171: 2, // C Programming Lab
  BCA173: 2, // Web Tech Lab
  BCA175: 2, // FIT Lab
  BCA181: 2, // Bridge Course
  BCA102: 4,
  BCA104: 4,
  BCA106: 4,
  BCA108: 4,
  BCA110: 4,
  BCA172: 2,
  BCA174: 2,
  BCA176: 1,
  BCA201: 4,
  BCA203: 4,
  BCA205: 4,
  BCA207: 4,
  BCA271: 2,
  BCA273: 1,
  BCA275: 1,
  BCA202: 4,
  BCA204: 4,
  BCA206: 4,
  BCA208: 4,
  BCA272: 1,
  BCA274: 1,
  BCA276: 2,
  BCA301: 4,
  BCA303: 4,
  BCA305: 4,
  BCA307: 4,
  BCA309: 4,
  BCA311: 4,
  BCA313: 4,
  BCA315: 4,
  BCA371: 2,
  BCA373: 1,
  BCA375: 1,
  BCA302: 4,
  BCA304: 4,
  BCA306: 4,
  BCA308: 4,
  BCA310: 4,
  BCA312: 4,
  BCA372: 1,
  BCA374: 1,
  BCA376: 2,

  // ===== B.Tech (2021+ Common Scheme & Core) =====
  BS101: 3, // Applied Chemistry
  BS102: 3, // Applied Chemistry
  BS103: 3, // Applied Chemistry / Physics
  BS104: 3, // Applied Physics II
  BS105: 3, // Applied Physics I
  BS106: 3, // Applied Physics II
  BS107: 3, // Applied Physics II
  BS109: 3, // Environmental Studies
  BS110: 3, // Environmental Studies
  BS111: 4, // Applied Mathematics I
  BS112: 4, // Applied Mathematics II
  BS151: 1, // Physics I Lab
  BS152: 1, // Physics II Lab
  BS153: 1, // Chemistry Lab
  BS154: 1,
  BS155: 1, // Applied Chemistry Lab
  BS156: 1,
  BS157: 1, // Environmental Studies Lab
  BS158: 1,
  ES101: 3, // Programming in C
  ES102: 3, // Programming in C
  ES107: 3, // Electrical Science
  ES108: 3, // Electrical Science
  ES113: 3, // Engineering Mechanics
  ES114: 3, // Engineering Mechanics / Manufacturing
  ES119: 3, // Engineering Mechanics / Manufacturing Process
  ES120: 3,
  ES151: 1, // Programming in C Lab
  ES152: 1,
  ES153: 1, // Electrical Science Lab
  ES154: 1,
  ES157: 1,
  ES158: 1,
  ES159: 1, // Engineering Mechanics Lab
  ES160: 1,
  ES163: 2, // Workshop Practice / Engineering Graphics
  ES164: 2, // Engineering Graphics-I / Workshop
  ES166: 2, // Engineering Graphics-II
  HS113: 3, // Communication Skills
  HS114: 3, // Communication Skills
  HS115: 2, // Indian Constitution
  HS116: 1, // Human Values and Professional Ethics
  HS151: 1, // Communication Skills Lab
  HS152: 1,
  BS201: 4, // Probability, Statistics & Linear Programming
  BS202: 4,
  ES201: 4, // Computational Methods
  ES202: 4,
  ES251: 1, // Computational Methods Lab
  ES252: 1,
  HS201: 3, // Economics for Engineers
  HS202: 3,
  HS301: 3, // Economics for Engineers / Engineering Management
  HS302: 3,
  HS303: 3,
  HS304: 3,
  HS305: 2, // Technical Writing
  HS306: 2,
  // CSE / IT Core (CIC / CS / IT)
  CIC205: 4, // Discrete Mathematics
  CIC206: 4, // Theory of Computation
  CIC209: 4, // Data Structures
  CIC210: 4, // Computer Networks
  CIC211: 4, // Digital Logic & Computer Design
  CIC212: 4, // Operating Systems
  CIC213: 4, // Object Oriented Programming Using C++
  CIC214: 4, // Java Programming / DBMS
  CIC255: 1, // Data Structures Lab
  CIC256: 1, // Computer Networks Lab
  CIC257: 1, // Digital Logic Lab
  CIC258: 1, // Operating Systems Lab
  CIC259: 1, // OOPS Lab
  CIC260: 1, // DBMS Lab
  CIC303: 4, // Compiler Design
  CIC305: 4, // Operating Systems / Web Tech
  CIC307: 4, // Computer Networks
  CIC309: 4, // Software Engineering
  CIC311: 4, // Design & Analysis of Algorithms
  CIC313: 4, // Machine Learning / AI
  CIC351: 1,
  CIC353: 1,
  CIC355: 1,
  CIC357: 1,
  CIC359: 1,
  // Legacy B.Tech Common / CSE / ECE (ETCS / ETEC / ETIT)
  ETMA101: 4,
  ETMA102: 4,
  ETMA201: 4,
  ETMA202: 4,
  ETPH103: 3,
  ETPH104: 3,
  ETCH113: 3,
  ETEN114: 3,
  ETCS108: 3,
  ETEE107: 3,
  ETME105: 3,
  ETEC106: 3,
  ETHS109: 3,
  ETHS301: 2,
  ETHS302: 2,
  ETHS401: 3,
  ETHS402: 3,

  // ===== BBA / BBA(B&I) / BBA(CAM) =====
  BBA101: 4,
  BBA103: 4,
  BBA105: 4,
  BBA107: 4,
  BBA109: 4,
  BBA111: 2,
  BBA113: 2,
  BBA102: 4,
  BBA104: 4,
  BBA106: 4,
  BBA108: 4,
  BBA110: 4,
  BBA112: 2,
  BBA114: 2,
  BBA201: 4,
  BBA203: 4,
  BBA205: 4,
  BBA207: 4,
  BBA209: 4,
  BBA211: 2,
  BBA213: 2,
  BBA202: 4,
  BBA204: 4,
  BBA206: 4,
  BBA208: 4,
  BBA210: 4,
  BBA212: 2,
  BBA214: 2,
  BBA301: 4,
  BBA303: 4,
  BBA305: 4,
  BBA307: 4,
  BBA309: 4,
  BBA311: 4, // Summer Training Report
  BBA302: 4,
  BBA304: 4,
  BBA306: 4,
  BBA308: 4,
  BBA310: 4,
  BBA312: 2,
  BBA316: 6, // Project Report & Viva-Voce

  // ===== B.Com (H) =====
  BCOM101: 4,
  BCOM103: 4,
  BCOM105: 4,
  BCOM107: 4,
  BCOM109: 4,
  BCOM111: 2,
  BCOM102: 4,
  BCOM104: 4,
  BCOM106: 4,
  BCOM108: 4,
  BCOM110: 2,
  BCOM112: 2,
  BCOM201: 4,
  BCOM203: 4,
  BCOM205: 4,
  BCOM207: 4,
  BCOM209: 4,
  BCOM211: 2,
  BCOM202: 4,
  BCOM204: 4,
  BCOM206: 4,
  BCOM208: 4,
  BCOM210: 4,
  BCOM212: 2,
  BCOM214: 2,
  BCOM301: 4,
  BCOM303: 4,
  BCOM305: 4,
  BCOM307: 4,
  BCOM309: 4,
  BCOM311: 4, // Summer Training
  BCOM302: 4,
  BCOM304: 4,
  BCOM306: 4,
  BCOM308: 4,
  BCOM310: 4,
  BCOM312: 6, // Research Project

  // ===== BA-LLB / BBA-LLB =====
  LLB101: 5,
  LLB103: 5,
  LLB105: 5,
  BALLB107: 5,
  BALLB109: 5,
  LLB102: 5,
  LLB104: 5,
  LLB106: 5,
  BALLB108: 5,
  BALLB110: 5,
  LLB151: 2,
  LLB152: 2,
  LLB201: 5,
  LLB203: 5,
  LLB205: 5,
  LLB207: 5,
  LLB202: 5,
  LLB204: 5,
  LLB206: 5,
  LLB208: 5,
  LLB301: 5,
  LLB303: 5,
  LLB305: 5,
  LLB307: 5,
  LLB302: 5,
  LLB304: 5,
  LLB306: 5,
  LLB308: 5,

  // ===== MCA (2-Year Revised Scheme) =====
  MCA101: 4,
  MCA103: 4,
  MCA105: 4,
  MCA107: 4,
  MCA109: 4,
  MCA151: 2,
  MCA153: 2,
  MCA155: 2,
  MCA102: 4,
  MCA104: 4,
  MCA106: 4,
  MCA108: 4,
  MCA110: 4,
  MCA152: 2,
  MCA154: 2,
  MCA156: 2,
  MCA201: 4,
  MCA203: 4,
  MCA205: 4,
  MCA207: 4,
  MCA251: 2,
  MCA253: 2,
  MCA261: 4,  // Minor Project
  MCA252: 12, // Major Project / Dissertation

  // ===== MBA =====
  MS101: 4,
  MS103: 4,
  MS105: 4,
  MS107: 4,
  MS109: 4,
  MS111: 4,
  MS113: 3,
  MS115: 2,
  MS102: 4,
  MS104: 4,
  MS106: 4,
  MS108: 4,
  MS110: 4,
  MS112: 4,
  MS114: 3,
  MS116: 2,
  MS151: 1,
  MS152: 1,
  MS201: 6, // Summer Training Report
  MS252: 6, // Project Dissertation
};

const GGSIPU_DYNAMIC_CREDITS = Object.create(null);

function normalizePaperCode(rawCode) {
  return String(rawCode ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function registerDynamicCredits(creditMap) {
  if (!creditMap || typeof creditMap !== "object") return 0;
  let added = 0;
  for (const [rawCode, rawVal] of Object.entries(creditMap)) {
    const code = normalizePaperCode(rawCode);
    const val = typeof rawVal === "object" && rawVal !== null ? rawVal.credits : rawVal;
    const credits = Number(val);
    if (code && Number.isFinite(credits) && credits >= 1 && credits <= 12) {
      GGSIPU_DYNAMIC_CREDITS[code] = Math.round(credits);
      added += 1;
    }
  }
  return added;
}

function getDynamicCreditsMap() {
  return { ...GGSIPU_DYNAMIC_CREDITS };
}

function classifyGgsipuSubjectType(paperCode, subjectName) {
  const normCode = normalizePaperCode(paperCode);
  const name = String(subjectName ?? "");
  if (/[0-9]P$/.test(normCode)) return "Practical";
  if (/[0-9]T$/.test(normCode)) return "Theory";
  if (
    /[0-9][57]\d$/.test(normCode) ||
    /\b(lab|laboratory|practical|workshop|viva|training|project|seminar|studio|moot\s*court|internship|dissertation)\b/i.test(
      name
    )
  ) {
    return "Practical";
  }
  return "Theory";
}

function lookupStaticOrDynamicCredit(normCode) {
  if (!normCode) return null;
  if (GGSIPU_DYNAMIC_CREDITS[normCode] !== undefined) {
    return GGSIPU_DYNAMIC_CREDITS[normCode];
  }
  if (GGSIPU_OFFICIAL_CREDITS[normCode] !== undefined) {
    return GGSIPU_OFFICIAL_CREDITS[normCode];
  }
  if (normCode.endsWith("T")) {
    const base = normCode.slice(0, -1);
    if (GGSIPU_DYNAMIC_CREDITS[base] !== undefined) {
      return GGSIPU_DYNAMIC_CREDITS[base];
    }
    if (GGSIPU_OFFICIAL_CREDITS[base] !== undefined) {
      return GGSIPU_OFFICIAL_CREDITS[base];
    }
  }
  if (normCode.startsWith("BJMC")) {
    const alias = `BA${normCode}`;
    if (GGSIPU_DYNAMIC_CREDITS[alias] !== undefined) {
      return GGSIPU_DYNAMIC_CREDITS[alias];
    }
    if (GGSIPU_OFFICIAL_CREDITS[alias] !== undefined) {
      return GGSIPU_OFFICIAL_CREDITS[alias];
    }
  }
  return null;
}

function resolveGgsipuSubjectCreditInfo(paperCode, subjectName, explicitCredit) {
  if (
    typeof explicitCredit === "number" &&
    Number.isFinite(explicitCredit) &&
    explicitCredit >= 1 &&
    explicitCredit <= 12
  ) {
    return { credits: Math.round(explicitCredit), source: "portal" };
  }

  const normCode = normalizePaperCode(paperCode);
  const matchedCredit = lookupStaticOrDynamicCredit(normCode);
  if (matchedCredit !== null) {
    return { credits: matchedCredit, source: "official" };
  }

  const lowerName = String(subjectName ?? "").toLowerCase();
  const isPractical =
    classifyGgsipuSubjectType(paperCode, subjectName) === "Practical";

  const isBtechLike = /^(BS|ES|HS|CIC|ECC|EEC|MEC|CEC|AIDS|AIML|IIOT|CS|IT|EC|EE|ME|CE|ET[A-Z]{2})\d/.test(
    normCode
  );
  const isMcaLike = /^MCA\d/.test(normCode);
  const isLawLike = /^(LLB|BLB|BALLB|BBALLB)\d/.test(normCode);
  const isJournalismLike = /^(BAJMC|BJMC)\d/.test(normCode);
  const isManagementLike = /^(BBA|BBI|BCAM|BCOM|MS|MBA)\d/.test(normCode);

  if (/\b(major project|dissertation|thesis)\b/i.test(lowerName)) {
    return { credits: isMcaLike ? 12 : 8, source: "estimated" };
  }
  if (
    /\b(vocational course|summer training|industrial training|minor project|internship)\b/i.test(
      lowerName
    )
  ) {
    if (/summer training/i.test(lowerName) && isBtechLike) {
      return { credits: 1, source: "estimated" };
    }
    return { credits: 4, source: "estimated" };
  }
  if (
    /\b(understanding india|environment(?:al)? studies|human values|ethics|health\s*(?:&|and)\s*wellness|yoga|logic\s*(?:&|and)\s*critical thinking|critical thinking|indian knowledge|nss|ncc|mooc|nues|indian constitution)\b/i.test(
      lowerName
    )
  ) {
    return { credits: 2, source: "estimated" };
  }
  if (
    /\b(writing skills|soft skills|communication skills|principles of management|organizational behavior|digital marketing|entrepreneurship|personality development)\b/i.test(
      lowerName
    )
  ) {
    return { credits: 3, source: "estimated" };
  }

  if (isPractical) {
    if (isMcaLike || isJournalismLike) {
      return { credits: 2, source: "estimated" };
    }
    if (isBtechLike) {
      if (/\b(workshop|engineering graphics|design lab)\b/i.test(lowerName)) {
        return { credits: 2, source: "estimated" };
      }
      return { credits: 1, source: "estimated" };
    }
    if (isLawLike) {
      return { credits: 2, source: "estimated" };
    }
    if (
      /\b(using c|information technology|using java|python|data science)\b/i.test(
        lowerName
      )
    ) {
      return { credits: 2, source: "estimated" };
    }
    return { credits: 1, source: "estimated" };
  }

  if (/^BCA\d[42]\dT?$/.test(normCode)) {
    return { credits: 3, source: "estimated" };
  }
  if (/^BCA\d[93]\dT?$/.test(normCode)) {
    return { credits: 2, source: "estimated" };
  }

  if (isBtechLike) {
    if (/^(BS10|ES10|HS|ETHS|ETPH|ETCH|ETEN)/.test(normCode)) {
      return { credits: 3, source: "estimated" };
    }
    return { credits: 4, source: "estimated" };
  }
  if (isLawLike) {
    return { credits: /(?:LLB)\d0[1-9]$/.test(normCode) ? 5 : 4, source: "estimated" };
  }
  if (isManagementLike) {
    if (/^(BBA|BCOM)\d(1[0-9]|9\d)$/.test(normCode)) {
      return { credits: 2, source: "estimated" };
    }
    return { credits: 4, source: "estimated" };
  }

  return { credits: 4, source: "estimated" };
}

function resolveGgsipuSubjectCredits(paperCode, subjectName, explicitCredit) {
  return resolveGgsipuSubjectCreditInfo(paperCode, subjectName, explicitCredit)
    .credits;
}

export {
  GGSIPU_OFFICIAL_CREDITS,
  classifyGgsipuSubjectType,
  getDynamicCreditsMap,
  normalizePaperCode,
  registerDynamicCredits,
  resolveGgsipuSubjectCreditInfo,
  resolveGgsipuSubjectCredits
};
