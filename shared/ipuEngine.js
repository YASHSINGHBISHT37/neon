function getGGSIPUGrade(totalMarks) {
  const clamped = Math.max(0, Math.min(100, Math.round(totalMarks)));
  if (clamped >= 90) return { grade: "O", points: 10, passed: true, label: "Outstanding" };
  if (clamped >= 75) return { grade: "A+", points: 9, passed: true, label: "Excellent" };
  if (clamped >= 65) return { grade: "A", points: 8, passed: true, label: "Very Good" };
  if (clamped >= 55) return { grade: "B+", points: 7, passed: true, label: "Good" };
  if (clamped >= 50) return { grade: "B", points: 6, passed: true, label: "Above Average" };
  if (clamped >= 45) return { grade: "C", points: 5, passed: true, label: "Average" };
  if (clamped >= 40) return { grade: "P", points: 4, passed: true, label: "Pass" };
  return { grade: "F", points: 0, passed: false, label: "Reappear" };
}

function computeSemesterSummary(record) {
  let totalMarks = 0;
  let maxMarks = 0;
  let weightedMarksSum = 0;
  let weightedPointsSum = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let backlogs = 0;

  for (const subject of record.subjects) {
    const subjectTotal = subject.internal + subject.external;
    const gradeInfo = getGGSIPUGrade(subjectTotal);
    totalMarks += subjectTotal;
    maxMarks += 100;
    weightedMarksSum += subjectTotal * subject.credits;
    weightedPointsSum += gradeInfo.points * subject.credits;
    totalCredits += subject.credits;
    if (gradeInfo.passed) {
      earnedCredits += subject.credits;
    } else {
      backlogs += 1;
    }
  }

  const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  const creditWeightedPercentage = totalCredits > 0 ? weightedMarksSum / totalCredits : 0;
  const sgpa = totalCredits > 0 ? weightedPointsSum / totalCredits : 0;

  return {
    semester: record.semester,
    examSession: record.examSession,
    totalMarks,
    maxMarks,
    percentage,
    creditWeightedPercentage,
    sgpa,
    totalCredits,
    earnedCredits,
    backlogs,
    subjectsCount: record.subjects.length,
  };
}

export function computeStudentMetrics(student) {
  const semesterSummaries = student.semesters
    .slice()
    .sort((a, b) => a.semester - b.semester)
    .map(computeSemesterSummary);

  let totalMarks = 0;
  let maxMarks = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let backlogs = 0;
  let weightedPointsSum = 0;
  let weightedMarksSum = 0;

  for (const sem of student.semesters) {
    for (const subject of sem.subjects) {
      const subjectTotal = subject.internal + subject.external;
      const gradeInfo = getGGSIPUGrade(subjectTotal);
      totalMarks += subjectTotal;
      maxMarks += 100;
      totalCredits += subject.credits;
      weightedPointsSum += gradeInfo.points * subject.credits;
      weightedMarksSum += subjectTotal * subject.credits;
      if (gradeInfo.passed) {
        earnedCredits += subject.credits;
      } else {
        backlogs += 1;
      }
    }
  }

  const cgpa = totalCredits > 0 ? weightedPointsSum / totalCredits : 0;
  const ipuPercentage = cgpa * 10;
  const aggregatePercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  const creditWeightedPercentage = totalCredits > 0 ? weightedMarksSum / totalCredits : 0;

  return {
    cgpa,
    ipuPercentage,
    aggregatePercentage,
    creditWeightedPercentage,
    totalMarks,
    maxMarks,
    totalCredits,
    earnedCredits,
    backlogs,
    completedSemesters: semesterSummaries.length,
    semesterSummaries,
  };
}
