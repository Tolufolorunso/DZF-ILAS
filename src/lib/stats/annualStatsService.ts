import { connectDB } from '@/lib/db';
import {
  Attendance,
  BookSummary,
  Cataloging,
  Certificate,
  Cohort,
  CohortGroup,
  Competition,
  Event,
  Hold,
  Inventory,
  Library,
  Patron,
  Requisition,
  Task,
  TranscommArticle,
  User,
} from '@/models';
import {
  getTopReadingStudents,
  resolveCalendarYearBounds,
  TopReadingStudentDTO,
} from '@/lib/circulations/topReadingStudents';

export type AnnualPeriodMode = 'year' | 'uptodate';

export interface PeriodDeltaMetric {
  current: number;
  previous: number;
  delta: number;
  deltaPercent: number | null;
}

export interface MonthlyBreakdownBucket {
  monthKey: string;
  label: string;
  newPatrons: number;
  booksAdded: number;
  checkouts: number;
  uniqueBooks: number;
  returns: number;
  attendanceCheckIns: number;
  cohortAttendanceMarks: number;
  summariesApproved: number;
  eventsHeld: number;
}

export interface WeeklyLiteracyClassRow {
  sessionKey: string;
  weekNumber: number | null;
  weekLabel: string;
  date: string;
  programName: string;
  source: 'cohort' | 'scanner';
  presentCount: number;
  absentCount: number;
  totalMarked: number;
  attendanceRate: number;
}

export interface AnnualStatsReportDTO {
  meta: {
    mode: AnnualPeriodMode;
    year: number;
    periodLabel: string;
    comparisonLabel: string;
    fromDate: string;
    toDate: string;
    asOfDate: string;
    isCurrentYear: boolean;
    availableYears: number[];
  };
  performance: {
    onTimeReturnRate: number;
    timelyWithGraceRate: number;
    delinquencyRate: number;
    avgLoanDurationDays: number;
    collectionTurnoverRate: number;
    summaryApprovalRate: number;
    patronEngagementRate: number;
    cohortRetentionRate: number;
    cohortCertificationRate: number;
    competitionVerificationRate: number;
    taskCompletionRate: number;
    requisitionFulfillmentRate: number;
  };
  comparisons: {
    previousPeriodLabel: string;
    deltas: {
      newPatrons: PeriodDeltaMetric;
      booksAdded: PeriodDeltaMetric;
      totalCheckouts: PeriodDeltaMetric;
      uniqueBooksBorrowed: PeriodDeltaMetric;
      totalCheckIns: PeriodDeltaMetric;
      summariesApproved: PeriodDeltaMetric;
      cohortEnrollments: PeriodDeltaMetric;
      certificatesIssued: PeriodDeltaMetric;
      eventsHeld: PeriodDeltaMetric;
    };
  };
  patrons: {
    newRegistrations: number;
    cumulativeTotalAtCutoff: number;
    activeTotalAtCutoff: number;
    inactiveTotalAtCutoff: number;
    byType: {
      student: number;
      teacher: number;
      staff: number;
      guest: number;
    };
    cumulativeByType: {
      student: number;
      teacher: number;
      staff: number;
      guest: number;
    };
    byGender: {
      male: number;
      female: number;
      unspecified: number;
    };
    topSchools: Array<{ name: string; countInPeriod: number; cumulativeCount: number }>;
    topClasses: Array<{ name: string; countInPeriod: number; cumulativeCount: number }>;
  };
  attendance: {
    totalCheckIns: number;
    uniquePatrons: number;
    totalPointsAwarded: number;
    avgCheckInsPerPatron: number;
    literacyCheckIns: number;
    libraryVisitCheckIns: number;
    cohortCheckIns: number;
    readingClubCheckIns: number;
    bookDiscussionCheckIns: number;
    workshopCheckIns: number;
    otherCheckIns: number;
    byClassType: Array<{
      classType: string;
      label: string;
      count: number;
      uniquePatrons: number;
      points: number;
    }>;
    topSessions: Array<{
      className: string;
      classType: string;
      count: number;
      uniquePatrons: number;
    }>;
    cohortSessionAttendance: {
      totalMarksInPeriod: number;
      presentMarksInPeriod: number;
      absentMarksInPeriod: number;
      cohortAttendanceRate: number;
    };
    literacySummary: {
      literacyScannerCheckIns: number;
      literacyUniqueStudents: number;
      cohortPresentMarks: number;
      cohortAbsentMarks: number;
      cohortAttendanceRate: number;
      combinedLiteracyAttendance: number;
      combinedUniqueLiteracyStudents: number;
      totalUniqueAttendingPatrons: number;
    };
    byStudentClassGrade: Array<{
      classGrade: string;
      uniqueStudents: number;
      literacyCheckIns: number;
      cohortPresentMarks: number;
      libraryVisits: number;
      otherSessions: number;
      totalAttended: number;
    }>;
    studentBreakdown: Array<{
      patronBarcode: string;
      fullName: string;
      patronType: string;
      classGrade: string;
      schoolName: string;
      literacyCheckIns: number;
      cohortPresentMarks: number;
      cohortAbsentMarks: number;
      cohortAttendanceRate: number;
      libraryVisits: number;
      otherAcademySessions: number;
      totalAttended: number;
      pointsAwarded: number;
      programs: string[];
    }>;
    weeklySummary: {
      totalSessions: number;
      totalPresentMarks: number;
      totalAbsentMarks: number;
      averagePresentPerSession: number;
      averageAttendanceRate: number;
      peakSession: {
        weekLabel: string;
        date: string;
        programName: string;
        presentCount: number;
      } | null;
    };
    weeklyClasses: WeeklyLiteracyClassRow[];
  };
  catalogAndInventory: {
    titlesAddedInPeriod: number;
    copiesAddedInPeriod: number;
    cumulativeTitles: number;
    cumulativeCopiesTotal: number;
    cumulativeCopiesAvailable: number;
    topDeweyCategories: Array<{ category: string; titles: number; copies: number }>;
    inventory: {
      itemsAddedInPeriod: number;
      totalItemsCumulative: number;
      totalUnitsCumulative: number;
      byStatus: Array<{ status: string; count: number; units: number }>;
      byCondition: Array<{ condition: string; count: number }>;
      byDepartment: Array<{ department: string; count: number; units: number }>;
    };
  };
  circulation: {
    totalCheckouts: number;
    uniqueBooksBorrowed: number;
    uniqueBorrowingPatrons: number;
    returnsProcessed: number;
    onTimeReturns: number;
    graceReturns: number;
    lateOrZeroPointReturns: number;
    currentlyBorrowed: number;
    overdueCount: number;
    lostCount: number;
    returnPointsAwarded: number;
    avgLoanDurationDays: number;
    holds: {
      placedInPeriod: number;
      waiting: number;
      ready: number;
      fulfilled: number;
      cancelled: number;
    };
    topBorrowedBooks: Array<{
      title: string;
      barcode: string;
      count: number;
      uniqueBorrowers: number;
    }>;
  };
  summaries: {
    submitted: number;
    approved: number;
    pending: number;
    rejected: number;
    approvalRate: number;
    totalPointsAwarded: number;
    avgRating: number;
  };
  topReadingStudents: TopReadingStudentDTO[];
  cohortsAndCertificates: {
    batchesCreatedInPeriod: number;
    totalBatchesCumulative: number;
    activeBatchesCumulative: number;
    enrollmentsInPeriod: number;
    cumulativeEnrolled: number;
    cumulativeActiveStudents: number;
    cumulativeRemovedStudents: number;
    cumulativeCertifiedStudents: number;
    laptopsAssignedCumulative: number;
    batchBreakdown: Array<{
      cohortType: string;
      displayName: string;
      enrolledInPeriod: number;
      totalStudents: number;
      activeStudents: number;
      removedStudents: number;
      certifiedStudents: number;
      uniqueStudentsPresent: number;
      presentMarks: number;
      absentMarks: number;
      totalMarks: number;
      attendanceRate: number;
    }>;
    certificatesIssuedInPeriod: number;
    certificatesCumulativeNonRevoked: number;
    certificatesByTemplate: Array<{ templateType: string; label: string; count: number }>;
  };
  competitions: {
    entriesInPeriod: number;
    uniqueParticipants: number;
    completedCount: number;
    gradedCount: number;
    teacherVerifiedCount: number;
    averageGrade: number;
    byCategory: Array<{ category: string; count: number; avgGrade: number }>;
    byType: Array<{ competitionType: string; count: number }>;
  };
  transcommAndEvents: {
    articlesPublishedInPeriod: number;
    articlesTotalCumulative: number;
    articlesTotalViewsCumulative: number;
    articlesByCategory: Array<{ category: string; count: number }>;
    articlesByDrnicer: Array<{ value: string; count: number }>;
    eventsInPeriod: number;
    eventsTotalCumulative: number;
    eventsByCategory: Array<{ category: string; count: number }>;
  };
  operations: {
    staffTotalCumulative: number;
    staffActiveCumulative: number;
    staffOnboardedInPeriod: number;
    tasksCreatedInPeriod: number;
    tasksCompletedInPeriod: number;
    tasksTodoNow: number;
    tasksInProgressNow: number;
    tasksHighPriorityCompletedInPeriod: number;
    requisitionsInPeriod: number;
    requisitionsFulfilledInPeriod: number;
    requisitionsPendingInPeriod: number;
    requisitionsRejectedInPeriod: number;
    requisitionsTotalCostInPeriod: number;
  };
  monthlyBreakdown: MonthlyBreakdownBucket[];
}

export interface GetAnnualStatsOptions {
  mode?: AnnualPeriodMode;
  year?: number;
}

interface UnifiedLoanRecord {
  bookKey: string;
  bookTitle: string;
  bookBarcode: string;
  patronKey: string;
  issueDate: Date;
  dueDate: Date | null;
  returnDate: Date | null;
  status: string;
  pointsAwarded: number | null;
}

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const CLASS_TYPE_LABELS: Record<string, string> = {
  literacy: 'Digital & Literacy Classes',
  library: 'Library Reading & Study Visits',
  cohort: 'Cohort Academy Sessions',
  reading_club: 'Reading & Discussion Club',
  book_discussion: 'Book Discussions',
  workshop: 'STEM / ICT Workshops',
  other: 'Other Facility Programs',
};

const CERTIFICATE_LABELS: Record<string, string> = {
  digital_literacy: 'Digital Literacy Academy',
  reading_competition: 'Reading Competition',
  library_merit: 'Library Merit Award',
  custom: 'Custom Institutional Award',
};

function roundOne(val: number): number {
  return Math.round(val * 10) / 10;
}

function roundTwo(val: number): number {
  return Math.round(val * 100) / 100;
}

function toRate(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return roundOne((numerator / denominator) * 100);
}

function normalizeClassGrade(raw: string): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const jssMatch = clean.match(/^j\.?\s*s\.?\s*s\.?\s*(\d)$/i);
  if (jssMatch) return `JSS ${jssMatch[1]}`;
  const ssMatch = clean.match(/^s\.?\s*s\.?\s*(\d)$/i);
  if (ssMatch) return `SS ${ssMatch[1]}`;
  const pryMatch = clean.match(/^(?:primary|pry|p)\s*(\d)$/i);
  if (pryMatch) return `Primary ${pryMatch[1]}`;
  return clean;
}

function buildDelta(current: number, previous: number): PeriodDeltaMetric {
  const delta = current - previous;
  const deltaPercent =
    previous > 0 ? roundOne((delta / previous) * 100) : current > 0 ? 100 : null;
  return { current, previous, delta, deltaPercent };
}

function formatMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

function formatUtcMonthKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

function buildMonthBuckets(mode: AnnualPeriodMode, year: number, now: Date): MonthlyBreakdownBucket[] {
  const buckets: MonthlyBreakdownBucket[] = [];
  if (mode === 'year') {
    for (let m = 0; m < 12; m++) {
      buckets.push({
        monthKey: `${year}-${String(m + 1).padStart(2, '0')}`,
        label: `${MONTH_SHORT_NAMES[m]} ${year}`,
        newPatrons: 0,
        booksAdded: 0,
        checkouts: 0,
        uniqueBooks: 0,
        returns: 0,
        attendanceCheckIns: 0,
        cohortAttendanceMarks: 0,
        summariesApproved: 0,
        eventsHeld: 0,
      });
    }
    return buckets;
  }

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    buckets.push({
      monthKey: `${y}-${String(m + 1).padStart(2, '0')}`,
      label: `${MONTH_SHORT_NAMES[m]} ${y}`,
      newPatrons: 0,
      booksAdded: 0,
      checkouts: 0,
      uniqueBooks: 0,
      returns: 0,
      attendanceCheckIns: 0,
      cohortAttendanceMarks: 0,
      summariesApproved: 0,
      eventsHeld: 0,
    });
  }
  return buckets;
}

async function discoverAvailableYears(currentYear: number, selectedYear: number): Promise<number[]> {
  const [
    earliestPatron,
    earliestCatalog,
    earliestLoan,
    earliestAttendance,
    earliestCohort,
    earliestEvent,
  ] = await Promise.all([
    Patron.findOne({ isDeleted: { $ne: true } }).sort({ registeredDate: 1, createdAt: 1 }).select('registeredDate createdAt').lean(),
    Cataloging.findOne({}).sort({ createdAt: 1 }).select('createdAt').lean(),
    Library.findOne({ bookBarcode: { $exists: true, $ne: '' } }).sort({ issueDate: 1, createdAt: 1 }).select('issueDate createdAt').lean(),
    Attendance.findOne({}).sort({ classDate: 1 }).select('classDate').lean(),
    Cohort.findOne({}).sort({ createdAt: 1 }).select('createdAt').lean(),
    Event.findOne({}).sort({ eventDate: 1 }).select('eventDate').lean(),
  ]);

  const candidates: number[] = [currentYear, selectedYear];
  const pushYear = (d?: Date | string | null) => {
    if (!d) return;
    const parsed = new Date(d);
    if (!isNaN(parsed.getTime())) {
      candidates.push(parsed.getFullYear());
    }
  };

  pushYear(earliestPatron?.registeredDate || earliestPatron?.createdAt);
  pushYear(earliestCatalog?.createdAt);
  pushYear(earliestLoan?.issueDate || earliestLoan?.createdAt);
  pushYear(earliestAttendance?.classDate);
  pushYear(earliestCohort?.createdAt);
  pushYear(earliestEvent?.eventDate);

  const valid = candidates.filter((y) => y >= 2020 && y <= currentYear + 1);
  const minYear = valid.length > 0 ? Math.min(...valid) : currentYear - 2;
  const maxYear = Math.max(currentYear, selectedYear);

  const years: number[] = [];
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y);
  }
  return years;
}

function buildUnifiedLoans(
  libraryLoans: Array<{
    patronId?: unknown;
    patronBarcode?: string;
    bookId?: unknown;
    bookBarcode?: string;
    bookTitle?: string;
    issueDate?: Date | null;
    createdAt?: Date | null;
    dueDate?: Date | null;
    returnDate?: Date | null;
    status?: string;
    pointsAwarded?: number;
  }>,
  catalogDocs: Array<{
    _id: unknown;
    barcode?: string;
    title?: { mainTitle?: string };
    patronsCheckedOutHistory?: Array<{
      checkedOutBy?: unknown;
      barcode?: string;
      checkedOutAt?: Date | null;
      dueDate?: Date | null;
      returnedAt?: Date | null;
      isReturned?: boolean;
      pointsAwarded?: number;
    }>;
  }>
): UnifiedLoanRecord[] {
  const unified: UnifiedLoanRecord[] = [];
  const dedupKeys: Array<{ bookBarcode: string; issueMs: number | null }> = [];

  for (const loan of libraryLoans) {
    const issueRaw = loan.issueDate || loan.createdAt;
    if (!issueRaw) continue;
    const issueDate = new Date(issueRaw);
    if (isNaN(issueDate.getTime())) continue;

    const bookBarcode = (loan.bookBarcode || '').trim();
    const bookKey =
      (loan.bookId ? String(loan.bookId) : '') ||
      bookBarcode ||
      (loan.bookTitle || '').trim().toLowerCase();
    const patronKey =
      (loan.patronId ? String(loan.patronId) : '') || (loan.patronBarcode || '').trim();

    unified.push({
      bookKey,
      bookTitle: (loan.bookTitle || 'Untitled Book').trim(),
      bookBarcode,
      patronKey,
      issueDate,
      dueDate: loan.dueDate ? new Date(loan.dueDate) : null,
      returnDate: loan.returnDate ? new Date(loan.returnDate) : null,
      status: loan.status || 'borrowed',
      pointsAwarded: typeof loan.pointsAwarded === 'number' ? loan.pointsAwarded : null,
    });

    if (bookBarcode) {
      dedupKeys.push({ bookBarcode, issueMs: issueDate.getTime() });
    }
  }

  for (const cat of catalogDocs) {
    const catId = String(cat._id);
    const catBarcode = (cat.barcode || '').trim();
    const catTitle = (cat.title?.mainTitle || 'Untitled Book').trim();

    for (const hist of cat.patronsCheckedOutHistory || []) {
      if (!hist.checkedOutAt) continue;
      const issueDate = new Date(hist.checkedOutAt);
      if (isNaN(issueDate.getTime())) continue;

      const issueMs = issueDate.getTime();
      const isDup =
        Boolean(catBarcode) &&
        dedupKeys.some(
          (k) =>
            k.bookBarcode === catBarcode &&
            k.issueMs !== null &&
            Math.abs(k.issueMs - issueMs) < 60000
        );
      if (isDup) continue;

      const returnDate = hist.returnedAt ? new Date(hist.returnedAt) : null;
      const status = hist.isReturned || returnDate ? 'returned' : 'borrowed';
      const dueDate = hist.dueDate ? new Date(hist.dueDate) : null;
      const points =
        typeof hist.pointsAwarded === 'number'
          ? hist.pointsAwarded
          : returnDate && dueDate && returnDate <= dueDate
            ? 3
            : returnDate
              ? 0
              : null;

      unified.push({
        bookKey: catId || catBarcode,
        bookTitle: catTitle,
        bookBarcode: catBarcode,
        patronKey:
          (hist.checkedOutBy ? String(hist.checkedOutBy) : '') ||
          (hist.barcode || '').trim(),
        issueDate,
        dueDate,
        returnDate,
        status,
        pointsAwarded: points,
      });
    }
  }

  return unified;
}

export async function getAnnualStats(
  options: GetAnnualStatsOptions = {}
): Promise<AnnualStatsReportDTO> {
  await connectDB();

  const now = new Date();
  const currentYear = now.getFullYear();
  const mode: AnnualPeriodMode = options.mode === 'uptodate' ? 'uptodate' : 'year';
  const year =
    options.year && Number.isInteger(options.year) ? options.year : currentYear;

  const yearBounds = resolveCalendarYearBounds(year);
  const fromDate =
    mode === 'uptodate'
      ? new Date(Date.UTC(2020, 0, 1, 0, 0, 0, 0))
      : yearBounds.fromDate;
  const toDate = mode === 'uptodate' ? now : yearBounds.toDate;

  const utcFromDate =
    mode === 'uptodate'
      ? new Date(Date.UTC(2020, 0, 1, 0, 0, 0, 0))
      : new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
  const utcToDate =
    mode === 'uptodate'
      ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999))
      : new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

  // Previous period for delta comparisons:
  // - In year mode: compare selected year vs (year - 1)
  // - In uptodate mode: compare current calendar year YTD vs prior calendar year full total
  const compYear = mode === 'uptodate' ? currentYear : year;
  const compCurrBounds = resolveCalendarYearBounds(compYear);
  const compPrevBounds = resolveCalendarYearBounds(compYear - 1);
  const compCurrFrom = compCurrBounds.fromDate;
  const compCurrTo = mode === 'uptodate' ? now : compCurrBounds.toDate;
  const compPrevFrom = compPrevBounds.fromDate;
  const compPrevTo = compPrevBounds.toDate;

  const compCurrUtcFrom = new Date(Date.UTC(compYear, 0, 1, 0, 0, 0, 0));
  const compCurrUtcTo =
    mode === 'uptodate'
      ? utcToDate
      : new Date(Date.UTC(compYear, 11, 31, 23, 59, 59, 999));
  const compPrevUtcFrom = new Date(Date.UTC(compYear - 1, 0, 1, 0, 0, 0, 0));
  const compPrevUtcTo = new Date(Date.UTC(compYear - 1, 11, 31, 23, 59, 59, 999));

  const [
    availableYears,
    patronsAll,
    catalogDocsAll,
    inventoryDocsAll,
    libraryLoansAll,
    holdsAll,
    attendanceAll,
    summariesAll,
    cohortsAll,
    cohortGroupsAll,
    certificatesAll,
    competitionsAll,
    articlesAll,
    eventsAll,
    tasksAll,
    requisitionsAll,
    usersAll,
    topReadingResult,
  ] = await Promise.all([
    discoverAvailableYears(currentYear, year),
    Patron.find({ isDeleted: { $ne: true } })
      .select('firstname surname patronType gender active registeredDate createdAt studentSchoolInfo barcode')
      .lean(),
    Cataloging.find({})
      .select('title classification barcode copiesTotal copiesAvailable patronsCheckedOutHistory createdAt')
      .lean(),
    Inventory.find({})
      .select('dept quantity condition status acquisitionDate createdAt')
      .lean(),
    Library.find({ bookBarcode: { $exists: true, $ne: '' } })
      .select('patronId patronBarcode bookId bookBarcode bookTitle issueDate dueDate returnDate status pointsAwarded createdAt')
      .lean(),
    Hold.find({}).select('status createdAt').lean(),
    Attendance.find({})
      .select('patronId patronBarcode patronName classType className classDate points')
      .lean(),
    BookSummary.find({})
      .select('status points pointsAwarded rating submissionDate reviewDate reviewedAt')
      .lean(),
    Cohort.find({})
      .select('cohortType barcode firstname surname active isRemoved receivedCertificate assignedLaptop attendance createdAt')
      .lean(),
    CohortGroup.find({})
      .select('cohortType displayName active createdAt')
      .lean(),
    Certificate.find({ isRevoked: { $ne: true } })
      .select('templateType issueDate')
      .lean(),
    Competition.find({})
      .select('competitionType category sessionKey patronId patronBarcode status grade teacherVerified checkoutDate createdAt')
      .lean(),
    TranscommArticle.find({})
      .select('category drnicerValue viewCount isActive createdAt')
      .lean(),
    Event.find({}).select('category eventDate').lean(),
    Task.find({}).select('status priority createdAt updatedAt').lean(),
    Requisition.find({}).select('status quantity price estimatedCost createdAt').lean(),
    User.find({}).select('active createdAt').lean(),
    getTopReadingStudents(
      mode === 'uptodate'
        ? { mode: 'period', startDate: fromDate, endDate: toDate, limit: 10 }
        : { mode: 'calendar_year', year, limit: 10 }
    ),
  ]);

  // 1. Month buckets
  const monthlyBreakdown = buildMonthBuckets(mode, year, now);
  const monthMap = new Map<string, MonthlyBreakdownBucket>();
  const monthlyUniqueBooks = new Map<string, Set<string>>();
  for (const bucket of monthlyBreakdown) {
    monthMap.set(bucket.monthKey, bucket);
    monthlyUniqueBooks.set(bucket.monthKey, new Set<string>());
  }

  // 2. Patrons
  let newRegistrations = 0;
  let cumulativeTotalAtCutoff = 0;
  let activeTotalAtCutoff = 0;
  let inactiveTotalAtCutoff = 0;
  let compCurrPatrons = 0;
  let compPrevPatrons = 0;

  const byType = { student: 0, teacher: 0, staff: 0, guest: 0 };
  const cumulativeByType = { student: 0, teacher: 0, staff: 0, guest: 0 };
  const byGender = { male: 0, female: 0, unspecified: 0 };
  const schoolStats = new Map<string, { inPeriod: number; cumulative: number }>();
  const classStats = new Map<string, { inPeriod: number; cumulative: number }>();
  const patronMetaById = new Map<
    string,
    { barcode: string; fullName: string; patronType: string; classGrade: string; schoolName: string }
  >();
  const patronMetaByBarcode = new Map<
    string,
    { barcode: string; fullName: string; patronType: string; classGrade: string; schoolName: string }
  >();

  for (const p of patronsAll) {
    const pBarcode = (p.barcode || '').trim();
    const pFullName = `${p.firstname || ''} ${p.surname || ''}`.trim() || pBarcode || 'Patron';
    const pType = (p.patronType || 'student') as keyof typeof byType;
    const pGender = p.gender === 'male' ? 'male' : p.gender === 'female' ? 'female' : 'unspecified';
    const schoolName = (p.studentSchoolInfo?.schoolName || '').trim();
    const className = normalizeClassGrade(p.studentSchoolInfo?.currentClass || '');
    const meta = {
      barcode: pBarcode,
      fullName: pFullName,
      patronType: pType,
      classGrade: className || (pType === 'student' ? 'Unspecified' : pType),
      schoolName,
    };
    patronMetaById.set(String(p._id), meta);
    if (pBarcode) patronMetaByBarcode.set(pBarcode, meta);

    const regDate = new Date(p.registeredDate || p.createdAt);
    if (isNaN(regDate.getTime())) continue;

    if (regDate <= toDate) {
      cumulativeTotalAtCutoff++;
      if (p.active !== false) activeTotalAtCutoff++;
      else inactiveTotalAtCutoff++;
      if (pType in cumulativeByType) cumulativeByType[pType]++;
      if (schoolName) {
        const entry = schoolStats.get(schoolName) || { inPeriod: 0, cumulative: 0 };
        entry.cumulative++;
        schoolStats.set(schoolName, entry);
      }
      if (className) {
        const entry = classStats.get(className) || { inPeriod: 0, cumulative: 0 };
        entry.cumulative++;
        classStats.set(className, entry);
      }
    }

    if (regDate >= fromDate && regDate <= toDate) {
      newRegistrations++;
      if (pType in byType) byType[pType]++;
      byGender[pGender]++;

      if (schoolName) {
        const entry = schoolStats.get(schoolName) || { inPeriod: 0, cumulative: 0 };
        entry.inPeriod++;
        schoolStats.set(schoolName, entry);
      }
      if (className) {
        const entry = classStats.get(className) || { inPeriod: 0, cumulative: 0 };
        entry.inPeriod++;
        classStats.set(className, entry);
      }

      const mb = monthMap.get(formatMonthKey(regDate));
      if (mb) mb.newPatrons++;
    }

    if (regDate >= compCurrFrom && regDate <= compCurrTo) compCurrPatrons++;
    if (regDate >= compPrevFrom && regDate <= compPrevTo) compPrevPatrons++;
  }

  const topSchools = Array.from(schoolStats.entries())
    .map(([name, vals]) => ({ name, countInPeriod: vals.inPeriod, cumulativeCount: vals.cumulative }))
    .sort((a, b) => b.countInPeriod - a.countInPeriod || b.cumulativeCount - a.cumulativeCount)
    .slice(0, 8);

  const topClasses = Array.from(classStats.entries())
    .map(([name, vals]) => ({ name, countInPeriod: vals.inPeriod, cumulativeCount: vals.cumulative }))
    .sort((a, b) => b.countInPeriod - a.countInPeriod || b.cumulativeCount - a.cumulativeCount)
    .slice(0, 8);

  // 3. Catalog & Inventory
  let titlesAddedInPeriod = 0;
  let copiesAddedInPeriod = 0;
  let cumulativeTitles = 0;
  let cumulativeCopiesTotal = 0;
  let cumulativeCopiesAvailable = 0;
  let compCurrBooks = 0;
  let compPrevBooks = 0;
  const deweyMap = new Map<string, { titles: number; copies: number }>();

  for (const book of catalogDocsAll) {
    const created = new Date(book.createdAt);
    if (isNaN(created.getTime())) continue;
    const copies = Math.max(1, book.copiesTotal || 1);
    const avail = Math.max(0, book.copiesAvailable ?? copies);
    const dewey = (book.classification || 'Unclassified').trim() || 'Unclassified';

    if (created <= toDate) {
      cumulativeTitles++;
      cumulativeCopiesTotal += copies;
      cumulativeCopiesAvailable += avail;
      const dEntry = deweyMap.get(dewey) || { titles: 0, copies: 0 };
      dEntry.titles++;
      dEntry.copies += copies;
      deweyMap.set(dewey, dEntry);
    }

    if (created >= fromDate && created <= toDate) {
      titlesAddedInPeriod++;
      copiesAddedInPeriod += copies;
      const mb = monthMap.get(formatMonthKey(created));
      if (mb) mb.booksAdded++;
    }

    if (created >= compCurrFrom && created <= compCurrTo) compCurrBooks++;
    if (created >= compPrevFrom && created <= compPrevTo) compPrevBooks++;
  }

  const topDeweyCategories = Array.from(deweyMap.entries())
    .map(([category, vals]) => ({ category, titles: vals.titles, copies: vals.copies }))
    .sort((a, b) => b.titles - a.titles)
    .slice(0, 10);

  let itemsAddedInPeriod = 0;
  let totalItemsCumulative = 0;
  let totalUnitsCumulative = 0;
  const invStatusMap = new Map<string, { count: number; units: number }>();
  const invConditionMap = new Map<string, number>();
  const invDeptMap = new Map<string, { count: number; units: number }>();

  for (const item of inventoryDocsAll) {
    const effDate = new Date(item.acquisitionDate || item.createdAt);
    if (isNaN(effDate.getTime())) continue;
    const qty = Math.max(0, item.quantity ?? 1);

    if (effDate <= toDate) {
      totalItemsCumulative++;
      totalUnitsCumulative += qty;
      const st = item.status || 'available';
      const stEntry = invStatusMap.get(st) || { count: 0, units: 0 };
      stEntry.count++;
      stEntry.units += qty;
      invStatusMap.set(st, stEntry);

      const cond = item.condition || 'good';
      invConditionMap.set(cond, (invConditionMap.get(cond) || 0) + 1);

      const dept = (item.dept || 'General').trim();
      const deptEntry = invDeptMap.get(dept) || { count: 0, units: 0 };
      deptEntry.count++;
      deptEntry.units += qty;
      invDeptMap.set(dept, deptEntry);
    }

    if (effDate >= fromDate && effDate <= toDate) {
      itemsAddedInPeriod++;
    }
  }

  // 4. Circulation & Unified Loans
  const unifiedLoans = buildUnifiedLoans(libraryLoansAll, catalogDocsAll);
  let totalCheckouts = 0;
  const uniqueBookKeys = new Set<string>();
  const uniqueBorrowerKeys = new Set<string>();
  const activeEngagedPatrons = new Set<string>();

  let returnsProcessed = 0;
  let onTimeReturns = 0;
  let graceReturns = 0;
  let lateOrZeroPointReturns = 0;
  let currentlyBorrowed = 0;
  let overdueCount = 0;
  let lostCount = 0;
  let returnPointsAwarded = 0;
  let totalDurationDays = 0;
  let durationSamples = 0;

  let compCurrCheckouts = 0;
  let compPrevCheckouts = 0;
  const compCurrUniqueBooks = new Set<string>();
  const compPrevUniqueBooks = new Set<string>();

  const bookBorrowCounts = new Map<
    string,
    { title: string; barcode: string; count: number; borrowers: Set<string> }
  >();

  for (const loan of unifiedLoans) {
    if (loan.issueDate >= fromDate && loan.issueDate <= toDate) {
      totalCheckouts++;
      if (loan.bookKey) uniqueBookKeys.add(loan.bookKey);
      if (loan.patronKey) {
        uniqueBorrowerKeys.add(loan.patronKey);
        activeEngagedPatrons.add(loan.patronKey);
      }

      if (loan.status === 'borrowed') currentlyBorrowed++;
      else if (loan.status === 'overdue') overdueCount++;
      else if (loan.status === 'lost') lostCount++;

      const bKey = loan.bookKey || loan.bookBarcode || loan.bookTitle.toLowerCase();
      const bEntry = bookBorrowCounts.get(bKey) || {
        title: loan.bookTitle,
        barcode: loan.bookBarcode,
        count: 0,
        borrowers: new Set<string>(),
      };
      bEntry.count++;
      if (loan.patronKey) bEntry.borrowers.add(loan.patronKey);
      bookBorrowCounts.set(bKey, bEntry);

      const mKey = formatMonthKey(loan.issueDate);
      const mb = monthMap.get(mKey);
      if (mb) {
        mb.checkouts++;
        if (loan.bookKey) monthlyUniqueBooks.get(mKey)?.add(loan.bookKey);
      }
    }

    if (loan.returnDate && loan.returnDate >= fromDate && loan.returnDate <= toDate) {
      returnsProcessed++;
      const pts =
        loan.pointsAwarded !== null
          ? Math.max(0, loan.pointsAwarded)
          : loan.dueDate && loan.returnDate <= loan.dueDate
            ? 3
            : 0;
      returnPointsAwarded += pts;
      if (pts >= 3) onTimeReturns++;
      else if (pts > 0) graceReturns++;
      else lateOrZeroPointReturns++;

      const diffMs = loan.returnDate.getTime() - loan.issueDate.getTime();
      if (diffMs >= 0) {
        totalDurationDays += diffMs / (1000 * 60 * 60 * 24);
        durationSamples++;
      }

      const mb = monthMap.get(formatMonthKey(loan.returnDate));
      if (mb) mb.returns++;
    }

    if (loan.issueDate >= compCurrFrom && loan.issueDate <= compCurrTo) {
      compCurrCheckouts++;
      if (loan.bookKey) compCurrUniqueBooks.add(loan.bookKey);
    }
    if (loan.issueDate >= compPrevFrom && loan.issueDate <= compPrevTo) {
      compPrevCheckouts++;
      if (loan.bookKey) compPrevUniqueBooks.add(loan.bookKey);
    }
  }

  for (const bucket of monthlyBreakdown) {
    bucket.uniqueBooks = monthlyUniqueBooks.get(bucket.monthKey)?.size || 0;
  }

  const topBorrowedBooks = Array.from(bookBorrowCounts.values())
    .map((entry) => ({
      title: entry.title,
      barcode: entry.barcode,
      count: entry.count,
      uniqueBorrowers: entry.borrowers.size,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  let holdsPlaced = 0;
  let holdsWaiting = 0;
  let holdsReady = 0;
  let holdsFulfilled = 0;
  let holdsCancelled = 0;
  for (const h of holdsAll) {
    const dt = new Date(h.createdAt);
    if (dt >= fromDate && dt <= toDate) {
      holdsPlaced++;
      if (h.status === 'waiting') holdsWaiting++;
      else if (h.status === 'ready') holdsReady++;
      else if (h.status === 'fulfilled') holdsFulfilled++;
      else if (h.status === 'cancelled') holdsCancelled++;
    }
  }

  // 5. Attendance (Literacy, Library, Workshop, Cohort, etc. + Per-Student Breakdown)
  let totalCheckIns = 0;
  let totalAttendancePoints = 0;
  let compCurrCheckIns = 0;
  let compPrevCheckIns = 0;
  const attUniquePatrons = new Set<string>();
  const literacyScannerStudents = new Set<string>();
  const combinedLiteracyStudents = new Set<string>();
  const allAttendingPatrons = new Set<string>();
  const classTypeMap = new Map<
    string,
    { count: number; patrons: Set<string>; points: number }
  >();
  const sessionMap = new Map<
    string,
    { className: string; classType: string; count: number; patrons: Set<string> }
  >();

  interface StudentAttendanceAcc {
    patronBarcode: string;
    fullName: string;
    patronType: string;
    classGrade: string;
    schoolName: string;
    literacyCheckIns: number;
    cohortPresentMarks: number;
    cohortAbsentMarks: number;
    libraryVisits: number;
    otherAcademySessions: number;
    pointsAwarded: number;
    programs: Set<string>;
  }
  const studentAttMap = new Map<string, StudentAttendanceAcc>();
  const gradeAttMap = new Map<
    string,
    {
      students: Set<string>;
      literacyCheckIns: number;
      cohortPresentMarks: number;
      libraryVisits: number;
      otherSessions: number;
    }
  >();
  const weeklyClassMap = new Map<
    string,
    {
      weekNumber: number | null;
      weekLabel: string;
      date: string;
      programName: string;
      source: 'cohort' | 'scanner';
      presentCount: number;
      absentCount: number;
    }
  >();

  const getIsoWeek = (d: Date): number => {
    const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  };

  const ensureStudentAcc = (
    key: string,
    fallbackBarcode: string,
    fallbackName: string
  ): StudentAttendanceAcc => {
    const existing = studentAttMap.get(key);
    if (existing) return existing;
    const pMeta =
      patronMetaById.get(key) ||
      (fallbackBarcode ? patronMetaByBarcode.get(fallbackBarcode) : undefined);
    const created: StudentAttendanceAcc = {
      patronBarcode: pMeta?.barcode || fallbackBarcode || key,
      fullName: pMeta?.fullName || fallbackName || fallbackBarcode || 'Unknown Student',
      patronType: pMeta?.patronType || 'student',
      classGrade: pMeta?.classGrade || 'Unspecified',
      schoolName: pMeta?.schoolName || '',
      literacyCheckIns: 0,
      cohortPresentMarks: 0,
      cohortAbsentMarks: 0,
      libraryVisits: 0,
      otherAcademySessions: 0,
      pointsAwarded: 0,
      programs: new Set<string>(),
    };
    studentAttMap.set(key, created);
    return created;
  };

  for (const att of attendanceAll) {
    const dt = new Date(att.classDate);
    if (isNaN(dt.getTime())) continue;
    const pBarcode = (att.patronBarcode || '').trim();
    const pKey = pBarcode || (att.patronId ? String(att.patronId) : '');

    if (dt >= utcFromDate && dt <= utcToDate) {
      totalCheckIns++;
      const pts = typeof att.points === 'number' ? att.points : 0;
      totalAttendancePoints += pts;
      if (pKey) {
        attUniquePatrons.add(pKey);
        activeEngagedPatrons.add(pKey);
        allAttendingPatrons.add(pKey);
      }

      const cType = (att.classType || 'other').trim();
      const ctEntry = classTypeMap.get(cType) || {
        count: 0,
        patrons: new Set<string>(),
        points: 0,
      };
      ctEntry.count++;
      ctEntry.points += pts;
      if (pKey) ctEntry.patrons.add(pKey);
      classTypeMap.set(cType, ctEntry);

      const sName = (att.className || 'General Session').trim();
      const sKey = `${cType}::${sName.toLowerCase()}`;
      const sEntry = sessionMap.get(sKey) || {
        className: sName,
        classType: cType,
        count: 0,
        patrons: new Set<string>(),
      };
      sEntry.count++;
      if (pKey) sEntry.patrons.add(pKey);
      sessionMap.set(sKey, sEntry);

      if (cType !== 'library') {
        const dateStr = dt.toISOString().slice(0, 10);
        const isoWk = getIsoWeek(dt);
        const wKey = `scanner::${cType}::${sName.toLowerCase()}::${dateStr}`;
        const wEntry = weeklyClassMap.get(wKey) || {
          weekNumber: isoWk,
          weekLabel: `Week ${isoWk}`,
          date: dateStr,
          programName: sName,
          source: 'scanner' as const,
          presentCount: 0,
          absentCount: 0,
        };
        wEntry.presentCount++;
        weeklyClassMap.set(wKey, wEntry);
      }

      if (pKey) {
        const stuAcc = ensureStudentAcc(pKey, pBarcode, (att.patronName || '').trim());
        stuAcc.pointsAwarded += pts;
        stuAcc.programs.add(sName);
        if (cType === 'literacy') {
          stuAcc.literacyCheckIns++;
          literacyScannerStudents.add(pKey);
          combinedLiteracyStudents.add(pKey);
        } else if (cType === 'library') {
          stuAcc.libraryVisits++;
        } else {
          stuAcc.otherAcademySessions++;
          if (cType === 'cohort' || cType === 'reading_club') {
            combinedLiteracyStudents.add(pKey);
          }
        }

        const gEntry = gradeAttMap.get(stuAcc.classGrade) || {
          students: new Set<string>(),
          literacyCheckIns: 0,
          cohortPresentMarks: 0,
          libraryVisits: 0,
          otherSessions: 0,
        };
        gEntry.students.add(pKey);
        if (cType === 'literacy') gEntry.literacyCheckIns++;
        else if (cType === 'library') gEntry.libraryVisits++;
        else gEntry.otherSessions++;
        gradeAttMap.set(stuAcc.classGrade, gEntry);
      }

      const mb = monthMap.get(formatUtcMonthKey(dt));
      if (mb) mb.attendanceCheckIns++;
    }

    if (dt >= compCurrUtcFrom && dt <= compCurrUtcTo) compCurrCheckIns++;
    if (dt >= compPrevUtcFrom && dt <= compPrevUtcTo) compPrevCheckIns++;
  }

  const byClassType = Array.from(classTypeMap.entries())
    .map(([classType, val]) => ({
      classType,
      label: CLASS_TYPE_LABELS[classType] || classType,
      count: val.count,
      uniquePatrons: val.patrons.size,
      points: val.points,
    }))
    .sort((a, b) => b.count - a.count);

  const topSessions = Array.from(sessionMap.values())
    .map((val) => ({
      className: val.className,
      classType: val.classType,
      count: val.count,
      uniquePatrons: val.patrons.size,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  // 6. Book Summaries
  let summariesSubmitted = 0;
  let summariesApproved = 0;
  let summariesPending = 0;
  let summariesRejected = 0;
  let summaryPointsAwarded = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  let compCurrSummaries = 0;
  let compPrevSummaries = 0;

  for (const s of summariesAll) {
    const dt = new Date(s.submissionDate || s.reviewDate || s.reviewedAt);
    if (isNaN(dt.getTime())) continue;

    if (dt >= fromDate && dt <= toDate) {
      summariesSubmitted++;
      if (s.status === 'approved') {
        summariesApproved++;
        summaryPointsAwarded += s.pointsAwarded ?? s.points ?? 0;
        const mb = monthMap.get(formatMonthKey(dt));
        if (mb) mb.summariesApproved++;
      } else if (s.status === 'pending') {
        summariesPending++;
      } else if (s.status === 'rejected') {
        summariesRejected++;
      }
      if (typeof s.rating === 'number' && s.rating > 0) {
        ratingSum += s.rating;
        ratingCount++;
      }
    }

    if (s.status === 'approved') {
      const eff = new Date(s.reviewDate || s.reviewedAt || s.submissionDate);
      if (eff >= compCurrFrom && eff <= compCurrTo) compCurrSummaries++;
      if (eff >= compPrevFrom && eff <= compPrevTo) compPrevSummaries++;
    }
  }

  // 7. Cohorts, Cohort Session Attendance & Certificates
  let batchesCreatedInPeriod = 0;
  let totalBatchesCumulative = 0;
  let activeBatchesCumulative = 0;
  const cohortGroupDisplayMap = new Map<string, string>();
  const batchStatsMap = new Map<
    string,
    { enrolledInPeriod: number; total: number; active: number; removed: number; certified: number }
  >();

  for (const g of cohortGroupsAll) {
    cohortGroupDisplayMap.set(g.cohortType, g.displayName || g.cohortType);
    batchStatsMap.set(g.cohortType, {
      enrolledInPeriod: 0,
      total: 0,
      active: 0,
      removed: 0,
      certified: 0,
    });
    const gCreated = new Date(g.createdAt);
    if (!isNaN(gCreated.getTime()) && gCreated <= toDate) {
      totalBatchesCumulative++;
      if (g.active !== false) activeBatchesCumulative++;
      if (gCreated >= fromDate) batchesCreatedInPeriod++;
    }
  }

  let enrollmentsInPeriod = 0;
  let cumulativeEnrolled = 0;
  let cumulativeActiveStudents = 0;
  let cumulativeRemovedStudents = 0;
  let cumulativeCertifiedStudents = 0;
  let laptopsAssignedCumulative = 0;
  let cohortTotalMarks = 0;
  let cohortPresentMarks = 0;
  let cohortAbsentMarks = 0;
  let compCurrEnrollments = 0;
  let compPrevEnrollments = 0;
  const cohortBatchAttMap = new Map<
    string,
    { presentStudents: Set<string>; presentMarks: number; absentMarks: number; totalMarks: number }
  >();

  for (const c of cohortsAll) {
    const cCreated = new Date(c.createdAt);
    if (isNaN(cCreated.getTime())) continue;
    const cType = c.cohortType || 'cohort';
    const cBarcode = (c.barcode || '').trim();
    const cName = `${c.firstname || ''} ${c.surname || ''}`.trim() || cBarcode || 'Cohort Student';
    const bEntry = batchStatsMap.get(cType) || {
      enrolledInPeriod: 0,
      total: 0,
      active: 0,
      removed: 0,
      certified: 0,
    };

    if (cCreated <= toDate) {
      cumulativeEnrolled++;
      bEntry.total++;
      if (c.isRemoved) {
        cumulativeRemovedStudents++;
        bEntry.removed++;
      } else if (c.active !== false) {
        cumulativeActiveStudents++;
        bEntry.active++;
      }
      if (c.receivedCertificate) {
        cumulativeCertifiedStudents++;
        bEntry.certified++;
      }
      if (!c.isRemoved && c.active !== false && typeof c.assignedLaptop === 'number') {
        laptopsAssignedCumulative++;
      }
    }

    if (cCreated >= fromDate && cCreated <= toDate) {
      enrollmentsInPeriod++;
      bEntry.enrolledInPeriod++;
    }
    batchStatsMap.set(cType, bEntry);

    if (cCreated >= compCurrFrom && cCreated <= compCurrTo) compCurrEnrollments++;
    if (cCreated >= compPrevFrom && cCreated <= compPrevTo) compPrevEnrollments++;

    for (const mark of c.attendance || []) {
      if (!mark.date) continue;
      const mDate = new Date(mark.date);
      if (isNaN(mDate.getTime())) continue;
      if (mDate >= utcFromDate && mDate <= utcToDate) {
        cohortTotalMarks++;
        const dateStr = mDate.toISOString().slice(0, 10);
        const weekNum = typeof mark.week === 'number' && !isNaN(mark.week) ? mark.week : null;
        const wkNumEffective = weekNum ?? getIsoWeek(mDate);
        const cohortProgram = cohortGroupDisplayMap.get(cType) || cType;
        const wkKey = `cohort::${cType}::${wkNumEffective}::${dateStr}`;
        const wkEntry = weeklyClassMap.get(wkKey) || {
          weekNumber: wkNumEffective,
          weekLabel: `Week ${wkNumEffective}`,
          date: dateStr,
          programName: cohortProgram,
          source: 'cohort' as const,
          presentCount: 0,
          absentCount: 0,
        };
        if (mark.attended) wkEntry.presentCount++;
        else wkEntry.absentCount++;
        weeklyClassMap.set(wkKey, wkEntry);

        const batchAtt = cohortBatchAttMap.get(cType) || {
          presentStudents: new Set<string>(),
          presentMarks: 0,
          absentMarks: 0,
          totalMarks: 0,
        };
        batchAtt.totalMarks++;

        if (cBarcode) {
          const stuAcc = ensureStudentAcc(cBarcode, cBarcode, cName);
          stuAcc.programs.add(cohortGroupDisplayMap.get(cType) || cType);
          const gEntry = gradeAttMap.get(stuAcc.classGrade) || {
            students: new Set<string>(),
            literacyCheckIns: 0,
            cohortPresentMarks: 0,
            libraryVisits: 0,
            otherSessions: 0,
          };

          if (mark.attended) {
            cohortPresentMarks++;
            batchAtt.presentMarks++;
            batchAtt.presentStudents.add(cBarcode);
            stuAcc.cohortPresentMarks++;
            combinedLiteracyStudents.add(cBarcode);
            activeEngagedPatrons.add(cBarcode);
            allAttendingPatrons.add(cBarcode);
            gEntry.students.add(cBarcode);
            gEntry.cohortPresentMarks++;
            const mb = monthMap.get(formatUtcMonthKey(mDate));
            if (mb) mb.cohortAttendanceMarks++;
          } else {
            cohortAbsentMarks++;
            batchAtt.absentMarks++;
            stuAcc.cohortAbsentMarks++;
          }
          gradeAttMap.set(stuAcc.classGrade, gEntry);
        } else if (mark.attended) {
          cohortPresentMarks++;
          batchAtt.presentMarks++;
          const mb = monthMap.get(formatUtcMonthKey(mDate));
          if (mb) mb.cohortAttendanceMarks++;
        } else {
          cohortAbsentMarks++;
          batchAtt.absentMarks++;
        }
        cohortBatchAttMap.set(cType, batchAtt);
      }

      if (mark.attended) {
        if (mDate >= compCurrUtcFrom && mDate <= compCurrUtcTo) compCurrCheckIns++;
        if (mDate >= compPrevUtcFrom && mDate <= compPrevUtcTo) compPrevCheckIns++;
      }
    }
  }

  const byStudentClassGrade = Array.from(gradeAttMap.entries())
    .map(([classGrade, val]) => ({
      classGrade,
      uniqueStudents: val.students.size,
      literacyCheckIns: val.literacyCheckIns,
      cohortPresentMarks: val.cohortPresentMarks,
      libraryVisits: val.libraryVisits,
      otherSessions: val.otherSessions,
      totalAttended:
        val.literacyCheckIns + val.cohortPresentMarks + val.libraryVisits + val.otherSessions,
    }))
    .filter((row) => row.totalAttended > 0)
    .sort((a, b) => b.totalAttended - a.totalAttended);

  const studentBreakdown = Array.from(studentAttMap.values())
    .map((stu) => {
      const totalAttended =
        stu.literacyCheckIns +
        stu.cohortPresentMarks +
        stu.libraryVisits +
        stu.otherAcademySessions;
      const cohortMarked = stu.cohortPresentMarks + stu.cohortAbsentMarks;
      return {
        patronBarcode: stu.patronBarcode,
        fullName: stu.fullName,
        patronType: stu.patronType,
        classGrade: stu.classGrade,
        schoolName: stu.schoolName,
        literacyCheckIns: stu.literacyCheckIns,
        cohortPresentMarks: stu.cohortPresentMarks,
        cohortAbsentMarks: stu.cohortAbsentMarks,
        cohortAttendanceRate: toRate(stu.cohortPresentMarks, cohortMarked),
        libraryVisits: stu.libraryVisits,
        otherAcademySessions: stu.otherAcademySessions,
        totalAttended,
        pointsAwarded: stu.pointsAwarded,
        programs: Array.from(stu.programs).sort(),
      };
    })
    .filter((row) => row.totalAttended > 0 || row.cohortAbsentMarks > 0)
    .sort(
      (a, b) =>
        b.totalAttended - a.totalAttended ||
        b.literacyCheckIns +
          b.cohortPresentMarks -
          (a.literacyCheckIns + a.cohortPresentMarks) ||
        a.fullName.localeCompare(b.fullName)
    )
    .slice(0, 250);

  const weeklyClasses: WeeklyLiteracyClassRow[] = Array.from(weeklyClassMap.entries())
    .map(([sessionKey, val]) => {
      const totalMarked = val.presentCount + val.absentCount;
      return {
        sessionKey,
        weekNumber: val.weekNumber,
        weekLabel: val.weekLabel,
        date: val.date,
        programName: val.programName,
        source: val.source,
        presentCount: val.presentCount,
        absentCount: val.absentCount,
        totalMarked,
        attendanceRate: toRate(val.presentCount, totalMarked),
      };
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.weekNumber ?? 0) - (b.weekNumber ?? 0) ||
        a.programName.localeCompare(b.programName)
    );

  const totalWeeklyPresent = weeklyClasses.reduce((sum, r) => sum + r.presentCount, 0);
  const totalWeeklyAbsent = weeklyClasses.reduce((sum, r) => sum + r.absentCount, 0);
  const totalWeeklyMarks = totalWeeklyPresent + totalWeeklyAbsent;
  const peakWeeklyRow =
    weeklyClasses.length > 0
      ? weeklyClasses.reduce((best, curr) =>
          curr.presentCount > best.presentCount ? curr : best
        )
      : null;
  const weeklySummary = {
    totalSessions: weeklyClasses.length,
    totalPresentMarks: totalWeeklyPresent,
    totalAbsentMarks: totalWeeklyAbsent,
    averagePresentPerSession:
      weeklyClasses.length > 0 ? roundOne(totalWeeklyPresent / weeklyClasses.length) : 0,
    averageAttendanceRate: toRate(totalWeeklyPresent, totalWeeklyMarks),
    peakSession: peakWeeklyRow
      ? {
          weekLabel: peakWeeklyRow.weekLabel,
          date: peakWeeklyRow.date,
          programName: peakWeeklyRow.programName,
          presentCount: peakWeeklyRow.presentCount,
        }
      : null,
  };

  const unifiedBatchKeys = new Set<string>([
    ...Array.from(batchStatsMap.keys()),
    ...Array.from(cohortBatchAttMap.keys()),
  ]);

  const batchBreakdown = Array.from(unifiedBatchKeys)
    .map((cohortType) => {
      const stats = batchStatsMap.get(cohortType) || {
        enrolledInPeriod: 0,
        total: 0,
        active: 0,
        removed: 0,
        certified: 0,
      };
      const att = cohortBatchAttMap.get(cohortType);
      const presentMarks = att?.presentMarks || 0;
      const absentMarks = att?.absentMarks || 0;
      const totalMarks = att?.totalMarks || 0;
      return {
        cohortType,
        displayName: cohortGroupDisplayMap.get(cohortType) || cohortType,
        enrolledInPeriod: stats.enrolledInPeriod,
        totalStudents: stats.total,
        activeStudents: stats.active,
        removedStudents: stats.removed,
        certifiedStudents: stats.certified,
        uniqueStudentsPresent: att ? att.presentStudents.size : 0,
        presentMarks,
        absentMarks,
        totalMarks,
        attendanceRate: toRate(presentMarks, totalMarks),
      };
    })
    .filter((b) => b.totalStudents > 0 || b.enrolledInPeriod > 0 || b.totalMarks > 0)
    .sort(
      (a, b) =>
        b.presentMarks - a.presentMarks ||
        b.enrolledInPeriod - a.enrolledInPeriod ||
        b.totalStudents - a.totalStudents
    );

  let certificatesIssuedInPeriod = 0;
  let certificatesCumulativeNonRevoked = 0;
  let compCurrCerts = 0;
  let compPrevCerts = 0;
  const certTemplateMap = new Map<string, number>();

  for (const cert of certificatesAll) {
    const dt = new Date(cert.issueDate);
    if (isNaN(dt.getTime())) continue;
    if (dt <= toDate) certificatesCumulativeNonRevoked++;
    if (dt >= fromDate && dt <= toDate) {
      certificatesIssuedInPeriod++;
      const tType = cert.templateType || 'custom';
      certTemplateMap.set(tType, (certTemplateMap.get(tType) || 0) + 1);
    }
    if (dt >= compCurrFrom && dt <= compCurrTo) compCurrCerts++;
    if (dt >= compPrevFrom && dt <= compPrevTo) compPrevCerts++;
  }

  // 8. Competitions
  let compEntries = 0;
  const compUniqueParticipants = new Set<string>();
  let compCompleted = 0;
  let compGraded = 0;
  let compVerified = 0;
  let compGradeSum = 0;
  let compGradeCount = 0;
  const compCatMap = new Map<string, { count: number; gradeSum: number; gradeCount: number }>();
  const compTypeMap = new Map<string, number>();

  for (const comp of competitionsAll) {
    const dt = new Date(comp.checkoutDate || comp.createdAt);
    if (isNaN(dt.getTime())) continue;
    if (dt >= fromDate && dt <= toDate) {
      compEntries++;
      const pKey =
        (comp.patronId ? String(comp.patronId) : '') || (comp.patronBarcode || '').trim();
      if (pKey) compUniqueParticipants.add(pKey);

      if (comp.status === 'checked_in' || typeof comp.grade === 'number') compCompleted++;
      if (typeof comp.grade === 'number' && !isNaN(comp.grade)) compGraded++;
      if (comp.teacherVerified) compVerified++;

      const hasGrade = typeof comp.grade === 'number' && !isNaN(comp.grade);
      if (hasGrade && typeof comp.grade === 'number') {
        compGradeSum += comp.grade;
        compGradeCount++;
      }

      const cat = comp.category || 'Unspecified';
      const cEntry = compCatMap.get(cat) || { count: 0, gradeSum: 0, gradeCount: 0 };
      cEntry.count++;
      if (hasGrade && typeof comp.grade === 'number') {
        cEntry.gradeSum += comp.grade;
        cEntry.gradeCount++;
      }
      compCatMap.set(cat, cEntry);

      const cType = comp.competitionType || 'reading_competition';
      compTypeMap.set(cType, (compTypeMap.get(cType) || 0) + 1);
    }
  }

  // 9. TransComm & Operational Events
  let articlesPublishedInPeriod = 0;
  let articlesTotalCumulative = 0;
  let articlesTotalViewsCumulative = 0;
  const artCatMap = new Map<string, number>();
  const artDrnicerMap = new Map<string, number>();

  for (const art of articlesAll) {
    const dt = new Date(art.createdAt);
    if (isNaN(dt.getTime())) continue;
    if (dt <= toDate) {
      articlesTotalCumulative++;
      articlesTotalViewsCumulative += art.viewCount || 0;
    }
    if (dt >= fromDate && dt <= toDate) {
      articlesPublishedInPeriod++;
      const cat = art.category || 'other';
      artCatMap.set(cat, (artCatMap.get(cat) || 0) + 1);
      if (art.drnicerValue) {
        artDrnicerMap.set(art.drnicerValue, (artDrnicerMap.get(art.drnicerValue) || 0) + 1);
      }
    }
  }

  let eventsInPeriod = 0;
  let eventsTotalCumulative = 0;
  let compCurrEvents = 0;
  let compPrevEvents = 0;
  const eventCatMap = new Map<string, number>();

  for (const ev of eventsAll) {
    const dt = new Date(ev.eventDate);
    if (isNaN(dt.getTime())) continue;
    if (dt <= toDate) eventsTotalCumulative++;
    if (dt >= fromDate && dt <= toDate) {
      eventsInPeriod++;
      const cat = ev.category || 'general';
      eventCatMap.set(cat, (eventCatMap.get(cat) || 0) + 1);
      const mb = monthMap.get(formatMonthKey(dt));
      if (mb) mb.eventsHeld++;
    }
    if (dt >= compCurrFrom && dt <= compCurrTo) compCurrEvents++;
    if (dt >= compPrevFrom && dt <= compPrevTo) compPrevEvents++;
  }

  // 10. Staff Operations (Tasks, Requisitions, Users - non-sensitive aggregates only)
  let staffTotalCumulative = 0;
  let staffActiveCumulative = 0;
  let staffOnboardedInPeriod = 0;
  for (const u of usersAll) {
    const dt = new Date(u.createdAt);
    if (isNaN(dt.getTime())) continue;
    if (dt <= toDate) {
      staffTotalCumulative++;
      if (u.active) staffActiveCumulative++;
    }
    if (dt >= fromDate && dt <= toDate) staffOnboardedInPeriod++;
  }

  let tasksCreatedInPeriod = 0;
  let tasksCompletedInPeriod = 0;
  let tasksTodoNow = 0;
  let tasksInProgressNow = 0;
  let tasksHighPriorityCompletedInPeriod = 0;
  for (const t of tasksAll) {
    if (t.status === 'todo') tasksTodoNow++;
    else if (t.status === 'inProgress') tasksInProgressNow++;

    const created = new Date(t.createdAt);
    if (!isNaN(created.getTime()) && created >= fromDate && created <= toDate) {
      tasksCreatedInPeriod++;
    }
    const updated = new Date(t.updatedAt || t.createdAt);
    if (
      t.status === 'completed' &&
      !isNaN(updated.getTime()) &&
      updated >= fromDate &&
      updated <= toDate
    ) {
      tasksCompletedInPeriod++;
      if (t.priority === 'high') tasksHighPriorityCompletedInPeriod++;
    }
  }

  let reqsInPeriod = 0;
  let reqsFulfilledInPeriod = 0;
  let reqsPendingInPeriod = 0;
  let reqsRejectedInPeriod = 0;
  let reqsTotalCost = 0;
  for (const r of requisitionsAll) {
    const dt = new Date(r.createdAt);
    if (isNaN(dt.getTime())) continue;
    if (dt >= fromDate && dt <= toDate) {
      reqsInPeriod++;
      if (r.status === 'approved' || r.status === 'done' || r.status === 'received') {
        reqsFulfilledInPeriod++;
      } else if (r.status === 'pending') {
        reqsPendingInPeriod++;
      } else if (r.status === 'rejected') {
        reqsRejectedInPeriod++;
      }
      const lineCost =
        typeof r.estimatedCost === 'number'
          ? r.estimatedCost
          : typeof r.price === 'number'
            ? r.price * (r.quantity || 1)
            : 0;
      reqsTotalCost += lineCost;
    }
  }

  const isCurrentYear = mode === 'year' && year === currentYear;
  const formattedCutoff = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(isCurrentYear ? now : toDate);

  const periodLabel =
    mode === 'uptodate'
      ? `Up to Date Cumulative Performance (Through ${formattedCutoff})`
      : isCurrentYear
        ? `${year} Year-to-Date & Annual Stats (Through ${formattedCutoff})`
        : `${year} Full Calendar Year (Jan 1 - Dec 31, ${year})`;

  const comparisonLabel =
    mode === 'uptodate'
      ? `${currentYear} YTD vs ${currentYear - 1} Full Year`
      : `${year} vs ${year - 1}`;

  return {
    meta: {
      mode,
      year,
      periodLabel,
      comparisonLabel,
      fromDate: fromDate.toISOString(),
      toDate: toDate.toISOString(),
      asOfDate: now.toISOString(),
      isCurrentYear,
      availableYears,
    },
    performance: {
      onTimeReturnRate: toRate(onTimeReturns, returnsProcessed),
      timelyWithGraceRate: toRate(onTimeReturns + graceReturns, returnsProcessed),
      delinquencyRate: toRate(overdueCount, totalCheckouts),
      avgLoanDurationDays:
        durationSamples > 0 ? roundOne(totalDurationDays / durationSamples) : 0,
      collectionTurnoverRate:
        cumulativeCopiesTotal > 0
          ? roundTwo(totalCheckouts / cumulativeCopiesTotal)
          : 0,
      summaryApprovalRate: toRate(summariesApproved, summariesSubmitted),
      patronEngagementRate: toRate(activeEngagedPatrons.size, activeTotalAtCutoff),
      cohortRetentionRate: toRate(cumulativeActiveStudents, cumulativeEnrolled),
      cohortCertificationRate: toRate(cumulativeCertifiedStudents, cumulativeEnrolled),
      competitionVerificationRate: toRate(compVerified, compEntries),
      taskCompletionRate: toRate(
        tasksCompletedInPeriod,
        tasksCreatedInPeriod > 0 ? tasksCreatedInPeriod : tasksCompletedInPeriod + tasksTodoNow + tasksInProgressNow
      ),
      requisitionFulfillmentRate: toRate(reqsFulfilledInPeriod, reqsInPeriod),
    },
    comparisons: {
      previousPeriodLabel: `${compYear - 1}`,
      deltas: {
        newPatrons: buildDelta(compCurrPatrons, compPrevPatrons),
        booksAdded: buildDelta(compCurrBooks, compPrevBooks),
        totalCheckouts: buildDelta(compCurrCheckouts, compPrevCheckouts),
        uniqueBooksBorrowed: buildDelta(compCurrUniqueBooks.size, compPrevUniqueBooks.size),
        totalCheckIns: buildDelta(compCurrCheckIns, compPrevCheckIns),
        summariesApproved: buildDelta(compCurrSummaries, compPrevSummaries),
        cohortEnrollments: buildDelta(compCurrEnrollments, compPrevEnrollments),
        certificatesIssued: buildDelta(compCurrCerts, compPrevCerts),
        eventsHeld: buildDelta(compCurrEvents, compPrevEvents),
      },
    },
    patrons: {
      newRegistrations,
      cumulativeTotalAtCutoff,
      activeTotalAtCutoff,
      inactiveTotalAtCutoff,
      byType,
      cumulativeByType,
      byGender,
      topSchools,
      topClasses,
    },
    attendance: {
      totalCheckIns,
      uniquePatrons: attUniquePatrons.size,
      totalPointsAwarded: totalAttendancePoints,
      avgCheckInsPerPatron:
        attUniquePatrons.size > 0
          ? roundOne(totalCheckIns / attUniquePatrons.size)
          : 0,
      literacyCheckIns: classTypeMap.get('literacy')?.count || 0,
      libraryVisitCheckIns: classTypeMap.get('library')?.count || 0,
      cohortCheckIns: classTypeMap.get('cohort')?.count || 0,
      readingClubCheckIns: classTypeMap.get('reading_club')?.count || 0,
      bookDiscussionCheckIns: classTypeMap.get('book_discussion')?.count || 0,
      workshopCheckIns: classTypeMap.get('workshop')?.count || 0,
      otherCheckIns: classTypeMap.get('other')?.count || 0,
      byClassType,
      topSessions,
      cohortSessionAttendance: {
        totalMarksInPeriod: cohortTotalMarks,
        presentMarksInPeriod: cohortPresentMarks,
        absentMarksInPeriod: cohortAbsentMarks,
        cohortAttendanceRate: toRate(cohortPresentMarks, cohortTotalMarks),
      },
      literacySummary: {
        literacyScannerCheckIns: classTypeMap.get('literacy')?.count || 0,
        literacyUniqueStudents: literacyScannerStudents.size,
        cohortPresentMarks,
        cohortAbsentMarks,
        cohortAttendanceRate: toRate(cohortPresentMarks, cohortTotalMarks),
        combinedLiteracyAttendance:
          (classTypeMap.get('literacy')?.count || 0) + cohortPresentMarks,
        combinedUniqueLiteracyStudents: combinedLiteracyStudents.size,
        totalUniqueAttendingPatrons: allAttendingPatrons.size,
      },
      byStudentClassGrade,
      studentBreakdown,
      weeklySummary,
      weeklyClasses,
    },
    catalogAndInventory: {
      titlesAddedInPeriod,
      copiesAddedInPeriod,
      cumulativeTitles,
      cumulativeCopiesTotal,
      cumulativeCopiesAvailable,
      topDeweyCategories,
      inventory: {
        itemsAddedInPeriod,
        totalItemsCumulative,
        totalUnitsCumulative,
        byStatus: Array.from(invStatusMap.entries()).map(([status, val]) => ({
          status,
          count: val.count,
          units: val.units,
        })),
        byCondition: Array.from(invConditionMap.entries()).map(([condition, count]) => ({
          condition,
          count,
        })),
        byDepartment: Array.from(invDeptMap.entries())
          .map(([department, val]) => ({
            department,
            count: val.count,
            units: val.units,
          }))
          .sort((a, b) => b.units - a.units),
      },
    },
    circulation: {
      totalCheckouts,
      uniqueBooksBorrowed: uniqueBookKeys.size,
      uniqueBorrowingPatrons: uniqueBorrowerKeys.size,
      returnsProcessed,
      onTimeReturns,
      graceReturns,
      lateOrZeroPointReturns,
      currentlyBorrowed,
      overdueCount,
      lostCount,
      returnPointsAwarded,
      avgLoanDurationDays:
        durationSamples > 0 ? roundOne(totalDurationDays / durationSamples) : 0,
      holds: {
        placedInPeriod: holdsPlaced,
        waiting: holdsWaiting,
        ready: holdsReady,
        fulfilled: holdsFulfilled,
        cancelled: holdsCancelled,
      },
      topBorrowedBooks,
    },
    summaries: {
      submitted: summariesSubmitted,
      approved: summariesApproved,
      pending: summariesPending,
      rejected: summariesRejected,
      approvalRate: toRate(summariesApproved, summariesSubmitted),
      totalPointsAwarded: summaryPointsAwarded,
      avgRating: ratingCount > 0 ? roundOne(ratingSum / ratingCount) : 0,
    },
    topReadingStudents: topReadingResult.students,
    cohortsAndCertificates: {
      batchesCreatedInPeriod,
      totalBatchesCumulative,
      activeBatchesCumulative,
      enrollmentsInPeriod,
      cumulativeEnrolled,
      cumulativeActiveStudents,
      cumulativeRemovedStudents,
      cumulativeCertifiedStudents,
      laptopsAssignedCumulative,
      batchBreakdown,
      certificatesIssuedInPeriod,
      certificatesCumulativeNonRevoked,
      certificatesByTemplate: Array.from(certTemplateMap.entries())
        .map(([templateType, count]) => ({
          templateType,
          label: CERTIFICATE_LABELS[templateType] || templateType,
          count,
        }))
        .sort((a, b) => b.count - a.count),
    },
    competitions: {
      entriesInPeriod: compEntries,
      uniqueParticipants: compUniqueParticipants.size,
      completedCount: compCompleted,
      gradedCount: compGraded,
      teacherVerifiedCount: compVerified,
      averageGrade: compGradeCount > 0 ? roundOne(compGradeSum / compGradeCount) : 0,
      byCategory: Array.from(compCatMap.entries()).map(([category, val]) => ({
        category,
        count: val.count,
        avgGrade: val.gradeCount > 0 ? roundOne(val.gradeSum / val.gradeCount) : 0,
      })),
      byType: Array.from(compTypeMap.entries()).map(([competitionType, count]) => ({
        competitionType,
        count,
      })),
    },
    transcommAndEvents: {
      articlesPublishedInPeriod,
      articlesTotalCumulative,
      articlesTotalViewsCumulative,
      articlesByCategory: Array.from(artCatMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
      articlesByDrnicer: Array.from(artDrnicerMap.entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count),
      eventsInPeriod,
      eventsTotalCumulative,
      eventsByCategory: Array.from(eventCatMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
    },
    operations: {
      staffTotalCumulative,
      staffActiveCumulative,
      staffOnboardedInPeriod,
      tasksCreatedInPeriod,
      tasksCompletedInPeriod,
      tasksTodoNow,
      tasksInProgressNow,
      tasksHighPriorityCompletedInPeriod,
      requisitionsInPeriod: reqsInPeriod,
      requisitionsFulfilledInPeriod: reqsFulfilledInPeriod,
      requisitionsPendingInPeriod: reqsPendingInPeriod,
      requisitionsRejectedInPeriod: reqsRejectedInPeriod,
      requisitionsTotalCostInPeriod: roundTwo(reqsTotalCost),
    },
    monthlyBreakdown,
  };
}
