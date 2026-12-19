/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const IPU_COLLEGES = {
  "104": { short: "BPIT", name: "Bhagwan Parshuram Institute of Technology" },
  "115": { short: "BVCOE", name: "Bharati Vidyapeeth's College of Engineering" },
  "125": { short: "DIAS", name: "Delhi Institute of Advanced Studies" },
  "132": { short: "GTBIT", name: "Guru Tegh Bahadur Institute of Technology" },
  "133": { short: "HMRITM", name: "HMR Institute of Technology & Management" },
  "137": { short: "IITM", name: "Institute of Information Technology & Management" },
  "140": { short: "JIMS Rohini", name: "Jagan Institute of Management Studies, Rohini" },
  "141": { short: "JIMS Kalkaji", name: "Jagannath International Management School, Kalkaji" },
  "142": { short: "JIMS VK", name: "Jagannath International Management School, Vasant Kunj" },
  "148": { short: "MAIT", name: "Maharaja Agrasen Institute of Technology" },
  "149": { short: "MSI", name: "Maharaja Surajmal Institute" },
  "150": { short: "MSIT", name: "Maharaja Surajmal Institute of Technology" },
  "151": { short: "MAIMS", name: "Maharaja Agrasen Institute of Management Studies" },
  "156": { short: "VIPS", name: "Vivekananda Institute of Professional Studies" },
  "159": { short: "RDIAS", name: "Rukmini Devi Institute of Advanced Studies" },
  "164": { short: "USICT", name: "University School of Information, Communication & Technology" },
  "170": { short: "TIAS", name: "Tecnia Institute of Advanced Studies" },
  "177": { short: "VIPS-TC", name: "Vivekananda Institute of Professional Studies - Technical Campus" },
  "180": { short: "DTC", name: "Delhi Technical Campus" },
  "206": { short: "TIPS", name: "Trinity Institute of Professional Studies" },
  "208": { short: "ADGIPS", name: "Dr. Akhilesh Das Gupta Institute of Professional Studies" },
  "211": { short: "IITM", name: "Institute of Information Technology & Management" },
  "212": { short: "MSI", name: "Maharaja Surajmal Institute" },
  "213": { short: "TIAS", name: "Tecnia Institute of Advanced Studies" },
  "214": { short: "JIMS VK", name: "Jagannath International Management School, Vasant Kunj" },
  "240": { short: "TIPS", name: "Trinity Institute of Professional Studies" },
  "242": { short: "CPJ", name: "Chanderprabhu Jain College of Higher Studies & School of Law" },
  "244": { short: "IITM", name: "Institute of Innovation in Technology & Management" },
  "255": { short: "JIMS GN", name: "JIMS Engineering Management Technical Campus, Greater Noida" },
  "272": { short: "GNIT", name: "Greater Noida Institute of Technology" },
  "298": { short: "VIPS", name: "Vivekananda Institute of Professional Studies" },
  "504": { short: "JIMS Rohini", name: "Jagan Institute of Management Studies, Rohini" },
  "514": { short: "FIMT", name: "Fairfield Institute of Management & Technology" },
  "611": { short: "MAIMS", name: "Maharaja Agrasen Institute of Management Studies" },
  "768": { short: "GTB4CEC", name: "Guru Tegh Bahadur 4th Centenary Engineering College" },
  "901": { short: "FIMT", name: "Fairfield Institute of Management & Technology" },
  "903": { short: "IITM", name: "Institute of Innovation in Technology & Management" },
  "962": { short: "ADGIPS", name: "Dr. Akhilesh Das Gupta Institute of Professional Studies" },
  "963": { short: "MSIT", name: "Maharaja Surajmal Institute of Technology" },
  "964": { short: "MAIT", name: "Maharaja Agrasen Institute of Technology" },
  "965": { short: "BPIT", name: "Bhagwan Parshuram Institute of Technology" },
};

const STOP_WORDS = new Set([
  "of",
  "and",
  "the",
  "for",
  "in",
  "at",
  "to",
  "on",
  "by",
  "with",
  "dr",
  "shri",
  "smt",
  "sri",
  "late",
  "shift",
  "i",
  "ii",
  "1st",
  "2nd",
  "morning",
  "evening",
]);

function toTitleWord(word) {
  if (!word) return "";
  if (!/[aeiou]/i.test(word) && word.length <= 4) {
    return word.toUpperCase();
  }
  return word[0].toUpperCase() + word.slice(1).toLowerCase();
}

export function deriveCollegeShort(instName, collegeCode) {
  const cleaned = String(instName || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[,./\\&+-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned || /^affiliated ggsipu institute$/i.test(cleaned)) {
    return collegeCode && collegeCode !== "000" ? `IPU ${collegeCode}` : "GGSIPU";
  }

  const words = cleaned.split(" ").filter(Boolean);
  if (words.length === 1) {
    return words[0].length <= 6 ? words[0].toUpperCase() : toTitleWord(words[0]).slice(0, 16);
  }

  const isAllUpperInput = cleaned === cleaned.toUpperCase();
  const significant = words.filter((w) => !STOP_WORDS.has(w.toLowerCase()));

  if (significant.length >= 3) {
    const acronym = significant
      .slice(0, 6)
      .map((w) => {
        const isTrueAcronym =
          w.length <= 4 &&
          ((!isAllUpperInput && w === w.toUpperCase()) || !/[aeiou]/i.test(w));
        return isTrueAcronym ? w.toUpperCase() : w[0].toUpperCase();
      })
      .join("");
    if (acronym.length >= 2 && acronym.length <= 10) {
      return acronym;
    }
  }

  if (significant.length > 0) {
    return significant.slice(0, 2).map(toTitleWord).join(" ").slice(0, 20);
  }

  return collegeCode && collegeCode !== "000" ? `IPU ${collegeCode}` : "GGSIPU";
}

export function isBadCollegeShort(short) {
  const clean = String(short || "").trim();
  if (!clean || clean.length < 2) return true;
  if (clean.includes("&")) return true;
  if (
    /^(?:institute|college|school|university|department|faculty|centre|center)\s+(?:of|for|in|and)$/i.test(
      clean
    )
  ) {
    return true;
  }
  if (/\s+(?:of|for|in|and|the|at|to)$/i.test(clean)) return true;
  if (/^(?:ggsipu|affiliated.*|code\s*\d+|inst-\d+|ipu\s*\d+)$/i.test(clean)) {
    return true;
  }
  return false;
}

export function extractCollegeCode(collegeCode, enrollmentNo) {
  const direct = String(collegeCode || "").replace(/\D/g, "");
  if (direct.length === 3 && direct !== "000") return direct;
  const enrDigits = String(enrollmentNo || "").replace(/\D/g, "");
  if (enrDigits.length >= 6) {
    const sliced = enrDigits.slice(3, 6);
    if (sliced !== "000") return sliced;
  }
  return direct || "000";
}

export function formatCollegeWithCode(short, code) {
  const cleanShort = String(short || "GGSIPU").trim();
  const cleanCode = String(code || "").replace(/\D/g, "");
  if (!cleanCode || cleanCode === "000") return cleanShort;
  if (cleanShort.includes(cleanCode)) return cleanShort;
  return `${cleanShort} (${cleanCode})`;
}

export function resolveCollegeInfo({
  collegeCode,
  enrollmentNo,
  collegeShort,
  collegeName,
}) {
  const code = extractCollegeCode(collegeCode, enrollmentNo);
  const meta = IPU_COLLEGES[code];
  const cleanName = String(collegeName || "").trim();
  const cleanShort = String(collegeShort || "").trim();

  let short;
  if (meta?.short) {
    short = meta.short;
  } else if (cleanShort && !isBadCollegeShort(cleanShort)) {
    short = cleanShort;
  } else if (cleanName && !isBadCollegeShort(cleanName)) {
    short = deriveCollegeShort(cleanName, code);
  } else if (cleanName) {
    short = deriveCollegeShort(cleanName, code);
  } else {
    short = code && code !== "000" ? `IPU ${code}` : "GGSIPU";
  }

  const name =
    cleanName && !/^affiliated ggsipu institute$/i.test(cleanName) && cleanName !== cleanShort
      ? cleanName
      : meta?.name || cleanName || short;

  return {
    code,
    short,
    name,
    displayWithCode: formatCollegeWithCode(short, code),
  };
}
