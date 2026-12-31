export const SESSION_KEY = 'yyy_active_session_v2'

export const AVATAR_OPTIONS = [
  { id: 0, label: 'Rosy', gender: 'boy', src: '/profile/pixel-0.svg' },
  { id: 1, label: 'Smirk', gender: 'boy', src: '/profile/pixel-1.svg' },
  { id: 2, label: 'Specs', gender: 'boy', src: '/profile/pixel-2.svg' },
  { id: 3, label: 'Sunny', gender: 'boy', src: '/profile/pixel-3.svg' },
  { id: 4, label: 'Cap', gender: 'boy', src: '/profile/pixel-4.svg' },
  { id: 5, label: 'Beard', gender: 'boy', src: '/profile/pixel-5.svg' },
  { id: 6, label: 'Freckles', gender: 'girl', src: '/profile/pixel-6.svg' },
  { id: 7, label: 'Clippy', gender: 'girl', src: '/profile/pixel-7.svg' },
  { id: 8, label: 'Ribbons', gender: 'girl', src: '/profile/pixel-8.svg' },
  { id: 9, label: 'Curly', gender: 'girl', src: '/profile/pixel-9.svg' },
  { id: 10, label: 'Blossom', gender: 'girl', src: '/profile/pixel-10.svg' },
  { id: 11, label: 'Beats', gender: 'boy', src: '/profile/pixel-11.svg' },
  { id: 12, label: 'Beanie', gender: 'boy', src: '/profile/pixel-12.svg' },
  { id: 13, label: 'Curls', gender: 'boy', src: '/profile/pixel-13.svg' },
  { id: 14, label: 'Ponytail', gender: 'girl', src: '/profile/pixel-14.svg' },
  { id: 15, label: 'Glasses', gender: 'girl', src: '/profile/pixel-15.svg' },
  { id: 16, label: 'Braids', gender: 'girl', src: '/profile/pixel-16.svg' },
]

export function getAvatarById(avatarId) {
  const num = Number(avatarId)
  if (Number.isFinite(num) && num >= 0 && num < AVATAR_OPTIONS.length) {
    return AVATAR_OPTIONS[Math.round(num)]
  }
  return AVATAR_OPTIONS[0]
}

export function getGGSIPUGradeFromMarks(total) {
  const score = Number(total) || 0
  if (score >= 90) return { grade: 'O', gradePoint: 10 }
  if (score >= 75) return { grade: 'A+', gradePoint: 9 }
  if (score >= 65) return { grade: 'A', gradePoint: 8 }
  if (score >= 55) return { grade: 'B+', gradePoint: 7 }
  if (score >= 50) return { grade: 'B', gradePoint: 6 }
  if (score >= 45) return { grade: 'C', gradePoint: 5 }
  if (score >= 40) return { grade: 'P', gradePoint: 4 }
  return { grade: 'F', gradePoint: 0 }
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function cloudEntryToStudentObject(entry) {
  if (!entry) return null
  const rawSemesters = Array.isArray(entry.semesters) ? entry.semesters : []
  const semesters = rawSemesters.map((sem, idx) => ({
    semester: Number(sem?.semester) || idx + 1,
    examSession: sem?.examSession || 'GGSIPU Exam',
    subjects: (Array.isArray(sem?.subjects) ? sem.subjects : []).map((sub) => {
      const internal = Number(sub?.internal ?? 0)
      const external = Number(sub?.external ?? 0)
      const total = Math.min(100, internal + external)
      const gradeInfo = getGGSIPUGradeFromMarks(total)
      return {
        code: sub?.paperCode || sub?.code || 'SUB',
        name: sub?.subjectName || sub?.name || 'Subject',
        type: sub?.type || 'Theory',
        credits: Number(sub?.credits ?? 4),
        internal,
        external,
        total,
        grade: sub?.grade || gradeInfo.grade,
        gradePoint: Number.isFinite(Number(sub?.gradePoint))
          ? Number(sub.gradePoint)
          : gradeInfo.gradePoint,
      }
    }),
  }))

  return {
    enrollmentNo: entry.enrollmentNo || '',
    name: entry.displayName || 'GGSIPU Student',
    program: entry.programName || 'GGSIPU Programme',
    programCode: entry.programCode || '—',
    institute: entry.instituteName || entry.instituteShort || 'Affiliated GGSIPU Institute',
    instituteShort: entry.instituteShort || 'GGSIPU',
    instituteCode: entry.instituteCode || '—',
    yearOfAdmission: parseInt(String(entry.batch || '2024').slice(0, 4), 10) || 2024,
    cgpa: Number(entry.cgpa || 0),
    latestSgpa: Number(entry.latestSgpa || entry.cgpa || 0),
    percentage: Number(entry.percentage || 0),
    totalCredits: Number(entry.totalCredits || 0),
    avatarId: typeof entry.avatarId === 'number' ? entry.avatarId : 0,
    semesters,
    semesterSummariesFromCloud: Array.isArray(entry.semesterSummaries)
      ? entry.semesterSummaries
      : [],
    isCloudRecord: true,
  }
}

export function cloudEntryToLeaderboardRow(entry, currentEnrollmentNo = '') {
  const avatar = getAvatarById(entry?.avatarId)
  const semScores = {}
  const semSummaries = Array.isArray(entry?.semesterSummaries) ? entry.semesterSummaries : []
  for (const s of semSummaries) {
    if (s?.semester != null) {
      semScores[Number(s.semester)] = Number(Number(s.sgpa || 0).toFixed(2))
    }
  }
  const semesters = Array.isArray(entry?.semesters) ? entry.semesters : []
  if (Object.keys(semScores).length === 0 && semesters.length > 0) {
    for (const sem of semesters) {
      const converted = cloudEntryToStudentObject({ ...entry, semesters: [sem] })
      const stats = computeSemesterStats(converted?.semesters?.[0]?.subjects || [])
      semScores[Number(sem.semester)] = Number(stats.sgpa.toFixed(2))
    }
  }

  const allSubs = semesters.flatMap((sem) => sem?.subjects || [])
  const obtainedMarks = allSubs.reduce(
    (sum, s) => sum + Number(s?.internal ?? 0) + Number(s?.external ?? 0),
    0,
  )
  const maxMarks = allSubs.length * 100
  const pctNum = Number(entry?.percentage ?? 0)
  const cgpaNum = Number(entry?.cgpa ?? 0)
  const latestSgpaNum = Number(entry?.latestSgpa ?? cgpaNum)

  return {
    enrollmentNo: entry.enrollmentNo,
    name: entry.displayName || 'GGSIPU Student',
    college: entry.instituteShort || entry.instituteCode || 'GGSIPU',
    collegeName: entry.instituteName || entry.instituteShort || 'GGSIPU',
    collegeCode: entry.instituteCode || '—',
    program: entry.programName || entry.programCode || 'GGSIPU',
    programCode: entry.programCode || '—',
    year: parseInt(String(entry.batch || '2024').slice(0, 4), 10) || 2024,
    avatarId: avatar.id,
    image: avatar.src,
    cgpa: Number(cgpaNum.toFixed(2)),
    latestSgpa: Number(latestSgpaNum.toFixed(2)),
    percentageNum: Number(pctNum.toFixed(2)),
    percentage: `${pctNum.toFixed(2)}%`,
    totalCredits: Number(entry.totalCredits || 0),
    marks: maxMarks > 0 ? `${obtainedMarks} / ${maxMarks}` : `${entry.totalCredits || 0} credits`,
    semScores,
    isCurrentUser: Boolean(currentEnrollmentNo && entry.enrollmentNo === currentEnrollmentNo),
    rawEntry: entry,
  }
}

export function getActiveStudent() {
  const session = getSavedSession()
  if (session?.student && Array.isArray(session.student.semesters) && session.student.semesters.length > 0) {
    return session.student
  }
  return null
}

export function isPracticalSubject(subject) {
  const type = String(subject?.type || '').toLowerCase()
  const code = String(subject?.code || subject?.paperCode || '').toUpperCase()
  const name = String(subject?.name || subject?.subjectName || '').toUpperCase()
  return (
    type.includes('practical') ||
    type.includes('lab') ||
    /P$/.test(code) ||
    name.includes('LAB') ||
    name.includes('PRACTICAL') ||
    name.includes('VIVA')
  )
}

export function isReappearSubject(subject) {
  const grade = String(subject?.grade || '').toUpperCase()
  return grade === 'F' || grade === 'AB' || Number(subject?.total ?? 0) < 40
}

export function computeSemesterStats(subjects = []) {
  const list = Array.isArray(subjects) ? subjects : []
  const totalSubjects = list.length
  const totalCredits = list.reduce((sum, s) => sum + Number(s.credits || 0), 0)
  const weightedPoints = list.reduce(
    (sum, s) => sum + Number(s.gradePoint ?? 0) * Number(s.credits || 0),
    0,
  )
  const totalMarks = list.reduce((sum, s) => sum + Number(s.total || 0), 0)
  const maxMarks = totalSubjects * 100
  const sgpa = totalCredits > 0 ? weightedPoints / totalCredits : 0
  const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0
  const passedCount = list.filter((s) => !isReappearSubject(s)).length
  const failedCount = totalSubjects - passedCount
  const passRate = totalSubjects > 0 ? (passedCount / totalSubjects) * 100 : 0
  const totals = list.map((s) => Number(s.total || 0))
  const avgMarks = totalSubjects > 0 ? totalMarks / totalSubjects : 0
  const highestMarks = totals.length > 0 ? Math.max(...totals) : 0
  const lowestMarks = totals.length > 0 ? Math.min(...totals) : 0

  const gradeCounts = {}
  for (const s of list) {
    const g = s.grade || '—'
    gradeCounts[g] = (gradeCounts[g] || 0) + 1
  }

  let mostCommonGrade = '—'
  let mostCommonCount = 0
  for (const [g, count] of Object.entries(gradeCounts)) {
    if (count > mostCommonCount) {
      mostCommonGrade = g
      mostCommonCount = count
    }
  }

  const theorySubjects = list.filter((s) => !isPracticalSubject(s))
  const practicalSubjects = list.filter((s) => isPracticalSubject(s))
  const theoryAvg =
    theorySubjects.length > 0
      ? theorySubjects.reduce((sum, s) => sum + Number(s.total || 0), 0) / theorySubjects.length
      : 0
  const practicalAvg =
    practicalSubjects.length > 0
      ? practicalSubjects.reduce((sum, s) => sum + Number(s.total || 0), 0) / practicalSubjects.length
      : 0

  return {
    totalSubjects,
    totalCredits,
    totalMarks,
    maxMarks,
    sgpa,
    percentage,
    passedCount,
    failedCount,
    passRate,
    avgMarks,
    highestMarks,
    lowestMarks,
    gradeCounts,
    mostCommonGrade,
    mostCommonCount,
    theoryAvg,
    practicalAvg,
  }
}

export function computeOverallStats(student) {
  const semesters = student?.semesters || []
  const allSubjects = semesters.flatMap((sem) =>
    (sem.subjects || []).map((s) => ({ ...s, semester: sem.semester })),
  )
  const semesterSummaries = semesters.map((sem) => ({
    semester: sem.semester,
    label: `Sem ${sem.semester}`,
    ...computeSemesterStats(sem.subjects || []),
  }))
  const overall = computeSemesterStats(allSubjects)
  const cgpa = Number.isFinite(Number(student?.cgpa)) && Number(student?.cgpa) > 0
    ? Number(student.cgpa)
    : overall.sgpa

  return {
    allSubjects,
    semesterSummaries,
    ...overall,
    cgpa,
  }
}

export function classifyProgramStream(code = '', name = '') {
  const c = String(code).toUpperCase()
  const n = String(name).toUpperCase()
  if (/BTECH|MTECH|BARCH|MARCH|BT|MT/.test(c) || /ENGINEERING|TECHNOLOGY|ARCHITECTURE/.test(n)) {
    return 'Engineering'
  }
  if (/BCA|MCA|BSC-IT|MSC-IT|COMPUT|AI|DATA/.test(c) || /COMPUTER|INFORMATICS|DATA SCIENCE/.test(n)) {
    return 'Computing'
  }
  if (/BBA|MBA|BCOM|MCOM|BMS|PGDM|FIN|LOG/.test(c) || /BUSINESS|MANAGEMENT|COMMERCE|FINANCE|ADMINISTRATION/.test(n)) {
    return 'Management'
  }
  if (/LLB|LLM|LAW/.test(c) || /LAW|LEGAL/.test(n)) {
    return 'Law'
  }
  if (/JMC|MEDIA|FILM|DESIGN|BJMC|MJMC/.test(c) || /JOURNALISM|MASS COMM|MEDIA|ENGLISH|ARTS|HINDI|ECONOMICS/.test(n)) {
    return 'Arts & Media'
  }
  if (/MBBS|BDS|BPT|MPT|BPHARMA|MPHARMA|BSC-N|NURS|AYU|HOM|MED|MS|MD|MCH|DM|BPO|BOT|BASLP|BAMS|BHMS/.test(c) || /MEDIC|SURG|NURS|PHARM|DENTAL|THERAP|HEALTH|BIOTECH|SCIENCE/.test(n)) {
    return 'Medical & Sciences'
  }
  if (/BED|MED|DED|ITEP|BFA|MFA|EDU|BDES|MDES/.test(c) || /EDUCATION|TEACHER|DESIGN|FINE ARTS|COUNSELLING/.test(n)) {
    return 'Design & Education'
  }
  return 'Arts & Media'
}
