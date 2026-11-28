import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { Library } from '@/models/Library';
import { Cataloging } from '@/models/Cataloging';
import { BookSummary } from '@/models/BookSummary';
import { Patron, IPatronDocument } from '@/models/Patron';

export type TopReadingStudentsMode = 'calendar_year' | 'period';

export interface TopReadingStudentDTO {
  rank: number;
  patronId: string;
  patronBarcode: string;
  fullName: string;
  classGrade: string;
  schoolName: string;
  borrowingPoints: number;
  summaryPoints: number;
  totalPoints: number;
  booksReturnedCount: number;
  uniqueBooksCount: number;
  summariesApprovedCount: number;
}

export interface GetTopReadingStudentsOptions {
  mode?: TopReadingStudentsMode;
  year?: number;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}

export interface TopReadingStudentsResult {
  mode: TopReadingStudentsMode;
  year: number;
  fromDate: string;
  toDate: string;
  availableYears: number[];
  totalStudentsWithPoints: number;
  students: TopReadingStudentDTO[];
}

interface RawReturnEvent {
  patronId?: string;
  patronBarcode: string;
  bookKey: string;
  issueMs: number | null;
  points: number;
}

interface RawSummaryEvent {
  patronId?: string;
  patronBarcode: string;
  bookKey: string;
  points: number;
}

export function resolveCalendarYearBounds(year: number): { fromDate: Date; toDate: Date } {
  const fromDate = new Date(year, 0, 1, 0, 0, 0, 0);
  const toDate = new Date(year, 11, 31, 23, 59, 59, 999);
  return { fromDate, toDate };
}

export async function getTopReadingStudents(
  options: GetTopReadingStudentsOptions = {}
): Promise<TopReadingStudentsResult> {
  await connectDB();

  const now = new Date();
  const currentYear = now.getFullYear();
  const mode: TopReadingStudentsMode = options.mode === 'period' ? 'period' : 'calendar_year';
  const year = options.year && Number.isInteger(options.year) ? options.year : currentYear;
  const limit = Math.max(1, Math.min(50, options.limit || 10));

  let fromDate: Date;
  let toDate: Date;

  if (mode === 'calendar_year') {
    const bounds = resolveCalendarYearBounds(year);
    fromDate = bounds.fromDate;
    toDate = bounds.toDate;
  } else {
    toDate = options.endDate && !isNaN(options.endDate.getTime()) ? options.endDate : now;
    fromDate =
      options.startDate && !isNaN(options.startDate.getTime())
        ? options.startDate
        : new Date(toDate.getFullYear(), toDate.getMonth() - 1, toDate.getDate());
  }

  // Fetch returned loans, historical Cataloging returns, approved summaries, and earliest year bounds in parallel
  const [libraryReturns, catalogHistoryDocs, approvedSummaries, earliestLoan, earliestSummary] =
    await Promise.all([
      Library.find({
        status: 'returned',
        returnDate: { $gte: fromDate, $lte: toDate },
      })
        .select('patronId patronBarcode bookId bookBarcode bookTitle issueDate dueDate returnDate pointsAwarded')
        .lean(),
      Cataloging.find({
        'patronsCheckedOutHistory.returnedAt': { $gte: fromDate, $lte: toDate },
      })
        .select('_id barcode title patronsCheckedOutHistory.checkedOutBy patronsCheckedOutHistory.barcode patronsCheckedOutHistory.checkedOutAt patronsCheckedOutHistory.dueDate patronsCheckedOutHistory.returnedAt')
        .lean(),
      BookSummary.find({
        status: 'approved',
        $or: [
          { reviewDate: { $gte: fromDate, $lte: toDate } },
          { reviewDate: { $exists: false }, reviewedAt: { $gte: fromDate, $lte: toDate } },
          { reviewDate: null, reviewedAt: { $gte: fromDate, $lte: toDate } },
          {
            reviewDate: { $exists: false },
            reviewedAt: { $exists: false },
            submissionDate: { $gte: fromDate, $lte: toDate },
          },
          { reviewDate: null, reviewedAt: null, submissionDate: { $gte: fromDate, $lte: toDate } },
        ],
      })
        .select('patronId patronBarcode bookId bookBarcode bookTitle points pointsAwarded reviewDate reviewedAt submissionDate')
        .lean(),
      Library.findOne({ status: 'returned', returnDate: { $ne: null } })
        .sort({ returnDate: 1 })
        .select('returnDate')
        .lean(),
      BookSummary.findOne({ status: 'approved' })
        .sort({ submissionDate: 1 })
        .select('submissionDate reviewDate reviewedAt')
        .lean(),
    ]);

  // Build available years list (from earliest recorded year up to currentYear)
  let minYear = currentYear - 2;
  const candidateYears: number[] = [currentYear, currentYear - 1, year];
  if (earliestLoan?.returnDate) {
    candidateYears.push(new Date(earliestLoan.returnDate).getFullYear());
  }
  const earliestSumDate =
    earliestSummary?.reviewDate || earliestSummary?.reviewedAt || earliestSummary?.submissionDate;
  if (earliestSumDate) {
    candidateYears.push(new Date(earliestSumDate).getFullYear());
  }
  const validCandidateYears = candidateYears.filter((y) => y >= 2020 && y <= currentYear + 1);
  if (validCandidateYears.length > 0) {
    minYear = Math.min(...validCandidateYears);
  }
  const maxYear = Math.max(currentYear, year);
  const availableYears: number[] = [];
  for (let y = maxYear; y >= minYear; y--) {
    availableYears.push(y);
  }

  // 1. Collect Library return events and track keys for deduplication against Cataloging history
  const returnEvents: RawReturnEvent[] = [];
  const dedupKeys: Array<{ bookBarcode: string; issueMs: number | null }> = [];

  for (const loan of libraryReturns) {
    const returnDate = loan.returnDate ? new Date(loan.returnDate) : null;
    if (!returnDate || returnDate < fromDate || returnDate > toDate) continue;

    const dueDate = loan.dueDate ? new Date(loan.dueDate) : null;
    const issueMs = loan.issueDate ? new Date(loan.issueDate).getTime() : null;
    const bookBarcode = (loan.bookBarcode || '').trim();
    const bookKey =
      loan.bookId?.toString() || bookBarcode || (loan.bookTitle || '').trim().toLowerCase();

    const pts =
      typeof loan.pointsAwarded === 'number'
        ? Math.max(0, loan.pointsAwarded)
        : dueDate && returnDate <= dueDate
          ? 3
          : 0;

    returnEvents.push({
      patronId: loan.patronId?.toString(),
      patronBarcode: (loan.patronBarcode || '').trim(),
      bookKey,
      issueMs,
      points: pts,
    });

    if (bookBarcode && issueMs !== null) {
      dedupKeys.push({ bookBarcode, issueMs });
    }
  }

  // 2. Append non-duplicate Cataloging history return events
  for (const cat of catalogHistoryDocs) {
    const catId = cat._id.toString();
    const catBarcode = (cat.barcode || '').trim();
    const bookKey = catId || catBarcode;

    for (const hist of cat.patronsCheckedOutHistory || []) {
      const returnDate = hist.returnedAt ? new Date(hist.returnedAt) : null;
      if (!returnDate || returnDate < fromDate || returnDate > toDate) continue;

      const issueMs = hist.checkedOutAt ? new Date(hist.checkedOutAt).getTime() : null;
      const isDuplicate =
        issueMs !== null &&
        dedupKeys.some(
          (k) => k.bookBarcode === catBarcode && k.issueMs !== null && Math.abs(k.issueMs - issueMs) < 60000
        );
      if (isDuplicate) continue;

      const dueDate = hist.dueDate ? new Date(hist.dueDate) : null;
      const pts = dueDate && returnDate <= dueDate ? 3 : 0;

      returnEvents.push({
        patronId: hist.checkedOutBy?.toString(),
        patronBarcode: (hist.barcode || '').trim(),
        bookKey,
        issueMs,
        points: pts,
      });
    }
  }

  // 3. Collect approved BookSummary events strictly within window
  const summaryEvents: RawSummaryEvent[] = [];
  for (const sum of approvedSummaries) {
    const effectiveDateRaw = sum.reviewDate || sum.reviewedAt || sum.submissionDate;
    const effectiveDate = effectiveDateRaw ? new Date(effectiveDateRaw) : null;
    if (!effectiveDate || effectiveDate < fromDate || effectiveDate > toDate) continue;

    const pts = Math.max(0, sum.pointsAwarded ?? sum.points ?? 0);
    const bookKey =
      sum.bookId?.toString() ||
      (sum.bookBarcode || '').trim() ||
      (sum.bookTitle || '').trim().toLowerCase();

    summaryEvents.push({
      patronId: sum.patronId?.toString(),
      patronBarcode: (sum.patronBarcode || '').trim(),
      bookKey,
      points: pts,
    });
  }

  // 4. Batch-load Patrons referenced by returns or summaries (student-only filtering)
  const objectIdStrings = new Set<string>();
  const barcodes = new Set<string>();

  for (const ev of returnEvents) {
    if (ev.patronId && mongoose.Types.ObjectId.isValid(ev.patronId)) {
      objectIdStrings.add(ev.patronId);
    }
    if (ev.patronBarcode) {
      barcodes.add(ev.patronBarcode);
    }
  }
  for (const ev of summaryEvents) {
    if (ev.patronId && mongoose.Types.ObjectId.isValid(ev.patronId)) {
      objectIdStrings.add(ev.patronId);
    }
    if (ev.patronBarcode) {
      barcodes.add(ev.patronBarcode);
    }
  }

  if (objectIdStrings.size === 0 && barcodes.size === 0) {
    return {
      mode,
      year,
      fromDate: fromDate.toISOString(),
      toDate: toDate.toISOString(),
      availableYears,
      totalStudentsWithPoints: 0,
      students: [],
    };
  }

  const orConditions: Record<string, unknown>[] = [];
  if (objectIdStrings.size > 0) {
    orConditions.push({
      _id: { $in: Array.from(objectIdStrings).map((id) => new mongoose.Types.ObjectId(id)) },
    });
  }
  if (barcodes.size > 0) {
    orConditions.push({ barcode: { $in: Array.from(barcodes) } });
  }

  const patronDocs = await Patron.find({
    $or: orConditions,
    isDeleted: { $ne: true },
  })
    .select('_id firstname surname middlename barcode patronType studentSchoolInfo.schoolName studentSchoolInfo.currentClass')
    .lean<IPatronDocument[]>();

  const patronById = new Map<string, IPatronDocument>();
  const patronByBarcode = new Map<string, IPatronDocument>();

  for (const p of patronDocs) {
    if (p.patronType !== 'student') continue;
    patronById.set(p._id.toString(), p);
    if (p.barcode) {
      patronByBarcode.set(p.barcode.trim(), p);
    }
  }

  // 5. Aggregate borrowingPoints + summaryPoints per student
  interface StudentAccumulator {
    patron: IPatronDocument;
    borrowingPoints: number;
    summaryPoints: number;
    booksReturnedCount: number;
    uniqueBooks: Set<string>;
    summariesApprovedCount: number;
  }

  const studentAccMap = new Map<string, StudentAccumulator>();

  const getOrInitStudent = (patronId?: string, patronBarcode?: string): StudentAccumulator | null => {
    const matched =
      (patronId ? patronById.get(patronId) : undefined) ||
      (patronBarcode ? patronByBarcode.get(patronBarcode) : undefined);
    if (!matched) return null;

    const canonicalId = matched._id.toString();
    let acc = studentAccMap.get(canonicalId);
    if (!acc) {
      acc = {
        patron: matched,
        borrowingPoints: 0,
        summaryPoints: 0,
        booksReturnedCount: 0,
        uniqueBooks: new Set<string>(),
        summariesApprovedCount: 0,
      };
      studentAccMap.set(canonicalId, acc);
    }
    return acc;
  };

  for (const ev of returnEvents) {
    const acc = getOrInitStudent(ev.patronId, ev.patronBarcode);
    if (!acc) continue;
    acc.borrowingPoints += ev.points;
    acc.booksReturnedCount += 1;
    if (ev.bookKey) {
      acc.uniqueBooks.add(ev.bookKey);
    }
  }

  for (const ev of summaryEvents) {
    const acc = getOrInitStudent(ev.patronId, ev.patronBarcode);
    if (!acc) continue;
    acc.summaryPoints += ev.points;
    acc.summariesApprovedCount += 1;
    if (ev.bookKey) {
      acc.uniqueBooks.add(ev.bookKey);
    }
  }

  // 6. Filter positive total reading points, sort, assign ranks, slice Top N
  const rankedRaw = Array.from(studentAccMap.values())
    .map((acc) => {
      const totalPoints = acc.borrowingPoints + acc.summaryPoints;
      const fullName = [acc.patron.firstname, acc.patron.middlename, acc.patron.surname]
        .filter(Boolean)
        .join(' ')
        .trim();
      return {
        patronId: acc.patron._id.toString(),
        patronBarcode: acc.patron.barcode || '',
        fullName: fullName || 'Student',
        classGrade: acc.patron.studentSchoolInfo?.currentClass || '',
        schoolName: acc.patron.studentSchoolInfo?.schoolName || '',
        borrowingPoints: acc.borrowingPoints,
        summaryPoints: acc.summaryPoints,
        totalPoints,
        booksReturnedCount: acc.booksReturnedCount,
        uniqueBooksCount: acc.uniqueBooks.size,
        summariesApprovedCount: acc.summariesApprovedCount,
      };
    })
    .filter((s) => s.totalPoints > 0)
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.summaryPoints !== a.summaryPoints) return b.summaryPoints - a.summaryPoints;
      if (b.uniqueBooksCount !== a.uniqueBooksCount) return b.uniqueBooksCount - a.uniqueBooksCount;
      if (b.booksReturnedCount !== a.booksReturnedCount) {
        return b.booksReturnedCount - a.booksReturnedCount;
      }
      return a.fullName.localeCompare(b.fullName);
    });

  let currentRank = 1;
  const students: TopReadingStudentDTO[] = rankedRaw.slice(0, limit).map((item, idx) => {
    if (idx > 0 && item.totalPoints !== rankedRaw[idx - 1].totalPoints) {
      currentRank = idx + 1;
    }
    return {
      rank: currentRank,
      ...item,
    };
  });

  return {
    mode,
    year,
    fromDate: fromDate.toISOString(),
    toDate: toDate.toISOString(),
    availableYears,
    totalStudentsWithPoints: rankedRaw.length,
    students,
  };
}
