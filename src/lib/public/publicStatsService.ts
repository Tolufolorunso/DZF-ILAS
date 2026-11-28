import { connectDB } from '@/lib/db';
import {
  Attendance,
  AuditLog,
  BookSummary,
  Cataloging,
  Certificate,
  Cohort,
  CohortGroup,
  Competition,
  DailyAction,
  Event,
  FoundationPreset,
  Hold,
  Inventory,
  Library,
  MonthlyActivity,
  Notification,
  Patron,
  PublicPageConfig,
  Requisition,
  Task,
  TranscommArticle,
  User,
} from '@/models';
import type {
  IPublicPageConfigDocument,
  IPublicPageHiddenFlags,
  IPublicPageSections,
  PublicPageDefaultMode,
  PublicPageLayoutMode,
} from '@/models/PublicPageConfig';
import {
  getTopReadingStudents,
  resolveCalendarYearBounds,
  TopReadingStudentDTO,
} from '@/lib/circulations/topReadingStudents';

export class PublicPageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PublicPageValidationError';
  }
}

export class PublicPageConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PublicPageConflictError';
  }
}

export interface PublicPageConfigDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  isBuiltIn: boolean;
  defaultMode: PublicPageDefaultMode;
  defaultYear: number;
  allowVisitorPeriodSwitch: boolean;
  layoutMode: PublicPageLayoutMode;
  sections: IPublicPageSections;
  hiddenRecordFlags: IPublicPageHiddenFlags;
  showAggregateStats: boolean;
  showIndividualRecords: boolean;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicPagePublicConfigDTO = Omit<PublicPageConfigDTO, 'updatedBy'>;

export interface CreatePublicPageInput {
  slug: string;
  title: string;
  subtitle?: string;
  enabled?: boolean;
  defaultMode?: PublicPageDefaultMode;
  defaultYear?: number;
  allowVisitorPeriodSwitch?: boolean;
  layoutMode?: PublicPageLayoutMode;
  sections?: Partial<IPublicPageSections>;
  hiddenRecordFlags?: Partial<IPublicPageHiddenFlags>;
  showAggregateStats?: boolean;
  showIndividualRecords?: boolean;
}

export type UpdatePublicPageInput = Partial<Omit<CreatePublicPageInput, 'slug'>>;

export interface PublicPatronRow {
  barcode: string;
  fullName: string;
  patronType: string;
  gender: string;
  classGrade: string;
  schoolName: string;
  active: boolean;
  isDeleted: boolean;
  registeredDate: string;
  points: number;
}

export interface PublicCohortStudentRow {
  cohortType: string;
  displayName: string;
  isLegacyBatch: boolean;
  barcode: string;
  fullName: string;
  schoolClass: string;
  active: boolean;
  isRemoved: boolean;
  removedAt: string | null;
  receivedCertificate: boolean;
  assignedLaptop: number | null;
  presentCount: number;
  absentCount: number;
  totalMarked: number;
  attendanceRate: number;
  enrolledAt: string;
}

export interface PublicLegacyBatchSummary {
  cohortType: string;
  displayName: string;
  isRegisteredGroup: boolean;
  isLegacyBatch: boolean;
  totalEnrolled: number;
  activeStudents: number;
  inactiveStudents: number;
  removedStudents: number;
  certifiedStudents: number;
  laptopsAssigned: number;
  presentMarks: number;
  absentMarks: number;
  totalMarks: number;
  attendanceRate: number;
}

export interface PublicWeeklyLiteracyRow {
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

export interface PublicLegacyItdRow {
  barcode: string;
  name: string;
  gender: string;
  classLevel: string;
  member: string;
  createdAt: string;
}

export interface PublicWholeAppTotals {
  patronsRawTotal: number;
  patronsActive: number;
  patronsInactive: number;
  patronsDeleted: number;
  cohortEnrollmentsRawTotal: number;
  cohortActiveStudents: number;
  cohortInactiveStudents: number;
  cohortRemovedStudents: number;
  registeredCohortGroupsCount: number;
  legacyUnregisteredBatchesCount: number;
  legacyItdRegistrationsCount: number;
  legacyRegistrationsCollectionCount: number;
  catalogTitlesTotal: number;
  catalogCopiesTotal: number;
  catalogCopiesAvailable: number;
  inventoryItemsTotal: number;
  inventoryUnitsTotal: number;
  libraryLoansTotal: number;
  libraryBranchDocsCount: number;
  holdsTotal: number;
  attendanceScannerTotal: number;
  cohortAttendanceMarksPresent: number;
  cohortAttendanceMarksAbsent: number;
  bookSummariesTotal: number;
  certificatesTotal: number;
  certificatesRevoked: number;
  competitionsTotal: number;
  transcommArticlesTotal: number;
  transcommArticlesInactive: number;
  eventsTotal: number;
  tasksTotal: number;
  tasksArchived: number;
  tasksPrivate: number;
  requisitionsTotal: number;
  monthlyActivityTotal: number;
  dailyActionsTotal: number;
  dailyActionsUndone: number;
  auditLogsTotal: number;
  presetsTotal: number;
  notificationsTotal: number;
  staffUsersTotal: number;
  staffUsersActive: number;
  staffUsersInactive: number;
}

export interface PublicPagePayloadDTO {
  config: PublicPagePublicConfigDTO;
  meta: {
    effectiveMode: PublicPageDefaultMode;
    effectiveYear: number;
    periodLabel: string;
    asOfDate: string;
    availableYears: number[];
  };
  wholeAppTotals?: PublicWholeAppTotals;
  patronsSection?: {
    aggregates?: {
      totalShown: number;
      activeCount: number;
      inactiveCount: number;
      deletedCount: number;
      byType: Array<{ type: string; count: number }>;
      byGender: Array<{ gender: string; count: number }>;
      topSchools: Array<{ name: string; count: number }>;
      topClasses: Array<{ classGrade: string; count: number }>;
    };
    rows: PublicPatronRow[];
    totalRowsAvailable: number;
    rowsTruncated: boolean;
    hiddenRows: PublicPatronRow[];
    totalHiddenRowsAvailable: number;
    hiddenRowsTruncated: boolean;
  };
  cohortsSection?: {
    aggregates?: {
      totalBatchesShown: number;
      registeredBatchesCount: number;
      legacyBatchesCount: number;
      totalEnrollmentsShown: number;
      activeCount: number;
      inactiveCount: number;
      removedCount: number;
      certifiedCount: number;
      laptopsAssignedCount: number;
      batches: PublicLegacyBatchSummary[];
    };
    studentRows: PublicCohortStudentRow[];
    totalStudentRowsAvailable: number;
    studentRowsTruncated: boolean;
    removedStudentRows: PublicCohortStudentRow[];
    totalRemovedRowsAvailable: number;
    removedRowsTruncated: boolean;
    legacyBatchStudentRows: PublicCohortStudentRow[];
    totalLegacyRowsAvailable: number;
    legacyRowsTruncated: boolean;
    legacyItdRows: PublicLegacyItdRow[];
    totalLegacyItdAvailable: number;
    legacyItdTruncated: boolean;
  };
  weeklyLiteracySection?: {
    aggregates?: {
      totalWeeklySessions: number;
      totalPresentMarks: number;
      totalAbsentMarks: number;
      averagePresentPerSession: number;
      attendanceRate: number;
      scannerClassBreakdown: Array<{ classType: string; count: number; uniquePatrons: number }>;
    };
    weeklyRows: PublicWeeklyLiteracyRow[];
    totalWeeklyRowsAvailable: number;
    weeklyRowsTruncated: boolean;
  };
  catalogAndInventorySection?: {
    titlesCount: number;
    copiesTotal: number;
    copiesAvailable: number;
    topDewey: Array<{ category: string; titles: number; copies: number }>;
    inventoryItemsCount: number;
    inventoryUnitsCount: number;
    inventoryByStatus: Array<{ status: string; count: number; units: number }>;
    inventoryByDepartment: Array<{ department: string; count: number; units: number }>;
  };
  circulationSection?: {
    totalCheckouts: number;
    uniqueBooksBorrowed: number;
    returnsProcessed: number;
    onTimeReturns: number;
    overdueLoans: number;
    activeLoans: number;
    holdsTotal: number;
    onTimeReturnRate: number;
    topBorrowedBooks: Array<{ title: string; barcode: string; count: number }>;
  };
  summariesAndTopReadersSection?: {
    aggregates?: {
      submitted: number;
      approved: number;
      pending: number;
      rejected: number;
      approvalRate: number;
      pointsAwarded: number;
    };
    topReadingStudents: TopReadingStudentDTO[];
  };
  certificatesAndCompetitionsSection?: {
    certificates?: {
      certificatesIssued: number;
      certificatesRevoked: number;
      certificatesByTemplate: Array<{ templateType: string; count: number }>;
    };
    competitions?: {
      competitionEntries: number;
      competitionTeacherVerified: number;
      competitionByCategory: Array<{ category: string; count: number }>;
    };
  };
  transcommAndEventsSection?: {
    articlesTotal: number;
    articlesActive: number;
    articlesInactive: number;
    articlesViewsTotal: number;
    eventsCount: number;
    eventsByCategory: Array<{ category: string; count: number }>;
  };
  staffAndGovernanceSection?: {
    staffTotal: number;
    staffActive: number;
    staffInactive: number;
    tasksTotal: number;
    tasksTodo: number;
    tasksInProgress: number;
    tasksCompleted: number;
    tasksArchived: number;
    tasksPrivateCount: number;
    requisitionsTotal: number;
    requisitionsFulfilled: number;
    requisitionsPending: number;
    requisitionsRejected: number;
    requisitionsEstimatedCostTotal: number;
    dailyActionsTotal: number;
    dailyActionsUndone: number;
    auditLogsTotal: number;
    presetsTotal: number;
    notificationsTotal: number;
  };
}

const DEFAULT_SECTIONS: IPublicPageSections = {
  executiveKpis: true,
  patrons: true,
  hiddenPatrons: true,
  cohorts: true,
  removedCohortStudents: true,
  legacyCohorts: true,
  weeklyLiteracy: true,
  catalogAndInventory: true,
  circulation: true,
  summariesAndTopReaders: true,
  certificates: true,
  competitions: true,
  transcommAndEvents: true,
  staffAndGovernance: true,
};

const DEFAULT_HIDDEN_FLAGS: IPublicPageHiddenFlags = {
  includeDeletedPatrons: true,
  includeInactivePatrons: true,
  includeRemovedCohortStudents: true,
  includeInactiveCohortStudents: true,
  includeLegacyCohorts: true,
  includeRevokedCertificates: true,
  includeArchivedTasks: true,
  includeUndoneDailyActions: true,
  includeLegacyItdRegistrations: true,
};

const SECTION_KEYS = Object.keys(DEFAULT_SECTIONS) as Array<keyof IPublicPageSections>;
const HIDDEN_FLAG_KEYS = Object.keys(DEFAULT_HIDDEN_FLAGS) as Array<keyof IPublicPageHiddenFlags>;

const STRICT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_SLUGS = new Set(['api', 'admin', 'login', 'auth', 'dashboard', 'public']);

const PATRON_ROWS_CAP = 300;
const HIDDEN_PATRON_ROWS_CAP = 500;
const COHORT_STUDENT_ROWS_CAP = 500;
const COHORT_REMOVED_ROWS_CAP = 300;
const COHORT_LEGACY_ROWS_CAP = 300;
const LEGACY_ITD_ROWS_CAP = 200;
const WEEKLY_LITERACY_ROWS_CAP = 500;

function toRate(num: number, den: number): number {
  if (den <= 0) return 0;
  return Math.round((num / den) * 1000) / 10;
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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Unwraps hydrated Mongoose subdocuments via .toObject() when present and copies ONLY allowlisted boolean keys.
 */
function pickBooleanFlags<T extends object>(defaults: T, ...sources: unknown[]): T {
  const result: Record<string, boolean> = {};
  const keys = Object.keys(defaults);
  const defaultsRecord = defaults as Record<string, boolean>;
  for (const key of keys) {
    result[key] = defaultsRecord[key];
  }
  for (const raw of sources) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const maybeSubdoc = raw as { toObject?: () => unknown };
    const plain = typeof maybeSubdoc.toObject === 'function' ? maybeSubdoc.toObject() : raw;
    if (!isPlainObject(plain)) continue;
    for (const key of keys) {
      if (typeof plain[key] === 'boolean') {
        result[key] = plain[key] as boolean;
      }
    }
  }
  return result as T;
}

export function assertStrictSlug(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new PublicPageValidationError('Invalid slug: expected a lowercase kebab-case string.');
  }
  const trimmed = raw.trim();
  if (trimmed.length < 2 || trimmed.length > 64 || !STRICT_SLUG_REGEX.test(trimmed)) {
    throw new PublicPageValidationError(
      'Invalid slug: must be 2 to 64 lowercase letters, digits, and single hyphens.'
    );
  }
  if (RESERVED_SLUGS.has(trimmed)) {
    throw new PublicPageValidationError(`Reserved slug "${trimmed}" cannot be used.`);
  }
  return trimmed;
}

function validateBooleanMapInput<T extends object>(
  raw: unknown,
  allowedKeys: Array<keyof T>,
  fieldName: string
): Partial<T> {
  if (!isPlainObject(raw)) {
    throw new PublicPageValidationError(`"${fieldName}" must be a plain JSON object.`);
  }
  const allowedSet = new Set<string>(allowedKeys.map(String));
  const cleaned: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!allowedSet.has(k)) {
      throw new PublicPageValidationError(`Unknown key "${k}" inside "${fieldName}".`);
    }
    if (typeof v !== 'boolean') {
      throw new PublicPageValidationError(`"${fieldName}.${k}" must be a boolean.`);
    }
    cleaned[k] = v;
  }
  return cleaned as Partial<T>;
}

export function validatePublicPageInput(
  body: unknown,
  mode: 'create' | 'update'
): CreatePublicPageInput | UpdatePublicPageInput {
  if (!isPlainObject(body)) {
    throw new PublicPageValidationError('Request body must be a JSON object.');
  }

  const maxYear = new Date().getFullYear() + 2;
  const out: Partial<CreatePublicPageInput> = {};

  if (mode === 'create') {
    out.slug = assertStrictSlug(body.slug);
    if (typeof body.title !== 'string' || !body.title.trim()) {
      throw new PublicPageValidationError('Page title is required.');
    }
    if (body.title.trim().length > 160) {
      throw new PublicPageValidationError('Page title must be 160 characters or fewer.');
    }
    out.title = body.title.trim();
  } else if (body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      throw new PublicPageValidationError('Page title cannot be empty.');
    }
    if (body.title.trim().length > 160) {
      throw new PublicPageValidationError('Page title must be 160 characters or fewer.');
    }
    out.title = body.title.trim();
  }

  if (body.subtitle !== undefined) {
    if (typeof body.subtitle !== 'string') {
      throw new PublicPageValidationError('Subtitle must be a string.');
    }
    if (body.subtitle.trim().length > 500) {
      throw new PublicPageValidationError('Subtitle must be 500 characters or fewer.');
    }
    out.subtitle = body.subtitle.trim();
  }

  const booleanFields = [
    'enabled',
    'allowVisitorPeriodSwitch',
    'showAggregateStats',
    'showIndividualRecords',
  ] as const;
  for (const key of booleanFields) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== 'boolean') {
        throw new PublicPageValidationError(`"${key}" must be a boolean.`);
      }
      out[key] = body[key] as boolean;
    }
  }

  if (body.defaultMode !== undefined) {
    if (body.defaultMode !== 'all_time' && body.defaultMode !== 'year') {
      throw new PublicPageValidationError('"defaultMode" must be "all_time" or "year".');
    }
    out.defaultMode = body.defaultMode;
  }

  if (body.defaultYear !== undefined) {
    if (
      typeof body.defaultYear !== 'number' ||
      !Number.isInteger(body.defaultYear) ||
      body.defaultYear < 2020 ||
      body.defaultYear > maxYear
    ) {
      throw new PublicPageValidationError(
        `"defaultYear" must be an integer between 2020 and ${maxYear}.`
      );
    }
    out.defaultYear = body.defaultYear;
  }

  if (body.layoutMode !== undefined) {
    if (
      body.layoutMode !== 'summary' &&
      body.layoutMode !== 'full' &&
      body.layoutMode !== 'both'
    ) {
      throw new PublicPageValidationError('"layoutMode" must be "summary", "full", or "both".');
    }
    out.layoutMode = body.layoutMode;
  }

  if (body.sections !== undefined) {
    out.sections = validateBooleanMapInput<IPublicPageSections>(
      body.sections,
      SECTION_KEYS,
      'sections'
    );
  }

  if (body.hiddenRecordFlags !== undefined) {
    out.hiddenRecordFlags = validateBooleanMapInput<IPublicPageHiddenFlags>(
      body.hiddenRecordFlags,
      HIDDEN_FLAG_KEYS,
      'hiddenRecordFlags'
    );
  }

  if (mode === 'create') {
    return {
      slug: out.slug as string,
      title: out.title as string,
      subtitle: out.subtitle ?? '',
      enabled: out.enabled ?? true,
      defaultMode: out.defaultMode ?? 'all_time',
      defaultYear: out.defaultYear ?? new Date().getFullYear(),
      allowVisitorPeriodSwitch: out.allowVisitorPeriodSwitch ?? true,
      layoutMode: out.layoutMode ?? 'both',
      sections: out.sections,
      hiddenRecordFlags: out.hiddenRecordFlags,
      showAggregateStats: out.showAggregateStats ?? true,
      showIndividualRecords: out.showIndividualRecords ?? true,
    };
  }

  return out;
}

function mapConfigDoc(doc: IPublicPageConfigDocument): PublicPageConfigDTO {
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle || '',
    enabled: Boolean(doc.enabled),
    isBuiltIn: Boolean(doc.isBuiltIn),
    defaultMode: doc.defaultMode === 'year' ? 'year' : 'all_time',
    defaultYear: doc.defaultYear || new Date().getFullYear(),
    allowVisitorPeriodSwitch: Boolean(doc.allowVisitorPeriodSwitch),
    layoutMode: doc.layoutMode || 'both',
    sections: pickBooleanFlags(DEFAULT_SECTIONS, doc.sections),
    hiddenRecordFlags: pickBooleanFlags(DEFAULT_HIDDEN_FLAGS, doc.hiddenRecordFlags),
    showAggregateStats: doc.showAggregateStats !== false,
    showIndividualRecords: doc.showIndividualRecords !== false,
    updatedBy: doc.updatedBy || 'system',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function toPublicSafeConfig(config: PublicPageConfigDTO): PublicPagePublicConfigDTO {
  const { updatedBy: _redactedUpdatedBy, ...publicConfig } = config;
  void _redactedUpdatedBy;
  return publicConfig;
}

let defaultPagesSeedPromise: Promise<void> | null = null;

export async function ensureDefaultPublicPages(): Promise<void> {
  if (!defaultPagesSeedPromise) {
    defaultPagesSeedPromise = (async () => {
      await connectDB();
      const currentYear = new Date().getFullYear();

      await Promise.all([
        PublicPageConfig.updateOne(
          { slug: 'stats' },
          {
            $setOnInsert: {
              slug: 'stats',
              title: 'DZF Foundation Complete Overview & Planning Stats',
              subtitle:
                '100% database visibility across all operational, historical, and hidden records for leadership planning',
              enabled: true,
              isBuiltIn: true,
              defaultMode: 'all_time',
              defaultYear: currentYear,
              allowVisitorPeriodSwitch: true,
              layoutMode: 'both',
              sections: { ...DEFAULT_SECTIONS },
              hiddenRecordFlags: { ...DEFAULT_HIDDEN_FLAGS },
              showAggregateStats: true,
              showIndividualRecords: true,
              updatedBy: 'system',
            },
          },
          { upsert: true }
        ),
        PublicPageConfig.updateOne(
          { slug: 'legacy-cohorts' },
          {
            $setOnInsert: {
              slug: 'legacy-cohorts',
              title: 'Legacy Cohort Batches & Historical Literacy Archive',
              subtitle:
                'Complete record of unregistered legacy cohort batches (doherty-cohort-1, doherty-cohort-2, outOfClass), removed learners, and weekly attendance history',
              enabled: true,
              isBuiltIn: true,
              defaultMode: 'all_time',
              defaultYear: currentYear,
              allowVisitorPeriodSwitch: true,
              layoutMode: 'full',
              sections: {
                executiveKpis: true,
                patrons: false,
                hiddenPatrons: false,
                cohorts: true,
                removedCohortStudents: true,
                legacyCohorts: true,
                weeklyLiteracy: true,
                catalogAndInventory: false,
                circulation: false,
                summariesAndTopReaders: false,
                certificates: false,
                competitions: false,
                transcommAndEvents: false,
                staffAndGovernance: false,
              },
              hiddenRecordFlags: { ...DEFAULT_HIDDEN_FLAGS },
              showAggregateStats: true,
              showIndividualRecords: true,
              updatedBy: 'system',
            },
          },
          { upsert: true }
        ),
      ]);
    })().catch((err) => {
      defaultPagesSeedPromise = null;
      throw err;
    });
  }

  return defaultPagesSeedPromise;
}

export async function listPublicPageConfigs(): Promise<PublicPageConfigDTO[]> {
  await ensureDefaultPublicPages();
  const docs = await PublicPageConfig.find({})
    .sort({ isBuiltIn: -1, createdAt: 1 })
    .lean<IPublicPageConfigDocument[]>();
  return docs.map(mapConfigDoc);
}

export async function getPublicPageConfigBySlug(
  slugRaw: string
): Promise<PublicPageConfigDTO | null> {
  await ensureDefaultPublicPages();
  const trimmed = (slugRaw || '').trim().toLowerCase();
  if (!trimmed || !STRICT_SLUG_REGEX.test(trimmed)) return null;
  const doc = await PublicPageConfig.findOne({ slug: trimmed }).lean<IPublicPageConfigDocument | null>();
  return doc ? mapConfigDoc(doc) : null;
}

export async function createPublicPageConfig(
  input: CreatePublicPageInput,
  adminUsername: string
): Promise<PublicPageConfigDTO> {
  await ensureDefaultPublicPages();
  const validated = validatePublicPageInput(input, 'create') as CreatePublicPageInput;

  const existing = await PublicPageConfig.findOne({ slug: validated.slug }).select('_id').lean();
  if (existing) {
    throw new PublicPageConflictError(
      `A public page with slug "/public/${validated.slug}" already exists.`
    );
  }

  const created = await PublicPageConfig.create({
    slug: validated.slug,
    title: validated.title,
    subtitle: validated.subtitle ?? '',
    enabled: validated.enabled ?? true,
    isBuiltIn: false,
    defaultMode: validated.defaultMode ?? 'all_time',
    defaultYear: validated.defaultYear ?? new Date().getFullYear(),
    allowVisitorPeriodSwitch: validated.allowVisitorPeriodSwitch ?? true,
    layoutMode: validated.layoutMode ?? 'both',
    sections: pickBooleanFlags(DEFAULT_SECTIONS, validated.sections),
    hiddenRecordFlags: pickBooleanFlags(DEFAULT_HIDDEN_FLAGS, validated.hiddenRecordFlags),
    showAggregateStats: validated.showAggregateStats ?? true,
    showIndividualRecords: validated.showIndividualRecords ?? true,
    updatedBy: adminUsername,
  });

  await AuditLog.create({
    action: 'SYSTEM_SETTING_UPDATED',
    performedBy: adminUsername,
    performedByRole: 'admin',
    targetEntity: 'PublicPageConfig',
    targetId: validated.slug,
    details: {
      event: 'public_page_created',
      slug: validated.slug,
      title: validated.title,
      enabled: created.enabled,
    },
  }).catch(() => undefined);

  return mapConfigDoc(created);
}

export async function updatePublicPageConfig(
  slugRaw: string,
  updatesInput: UpdatePublicPageInput,
  adminUsername: string
): Promise<PublicPageConfigDTO | null> {
  await ensureDefaultPublicPages();
  const cleanSlug = (slugRaw || '').trim().toLowerCase();
  if (!STRICT_SLUG_REGEX.test(cleanSlug)) {
    throw new PublicPageValidationError(`Invalid public page slug "${slugRaw}".`);
  }

  const updates = validatePublicPageInput(updatesInput, 'update') as UpdatePublicPageInput;
  const existing = await PublicPageConfig.findOne({ slug: cleanSlug });
  if (!existing) return null;

  if (updates.title !== undefined) existing.title = updates.title;
  if (updates.subtitle !== undefined) existing.subtitle = updates.subtitle;
  if (updates.enabled !== undefined) existing.enabled = updates.enabled;
  if (updates.defaultMode !== undefined) existing.defaultMode = updates.defaultMode;
  if (updates.defaultYear !== undefined) existing.defaultYear = updates.defaultYear;
  if (updates.allowVisitorPeriodSwitch !== undefined) {
    existing.allowVisitorPeriodSwitch = updates.allowVisitorPeriodSwitch;
  }
  if (updates.layoutMode !== undefined) existing.layoutMode = updates.layoutMode;
  if (updates.showAggregateStats !== undefined) {
    existing.showAggregateStats = updates.showAggregateStats;
  }
  if (updates.showIndividualRecords !== undefined) {
    existing.showIndividualRecords = updates.showIndividualRecords;
  }
  if (updates.sections) {
    existing.sections = pickBooleanFlags(DEFAULT_SECTIONS, existing.sections, updates.sections);
  }
  if (updates.hiddenRecordFlags) {
    existing.hiddenRecordFlags = pickBooleanFlags(
      DEFAULT_HIDDEN_FLAGS,
      existing.hiddenRecordFlags,
      updates.hiddenRecordFlags
    );
  }
  existing.updatedBy = adminUsername;

  await existing.save();

  await AuditLog.create({
    action: 'SYSTEM_SETTING_UPDATED',
    performedBy: adminUsername,
    performedByRole: 'admin',
    targetEntity: 'PublicPageConfig',
    targetId: cleanSlug,
    details: { event: 'public_page_updated', slug: cleanSlug, enabled: existing.enabled },
  }).catch(() => undefined);

  return mapConfigDoc(existing);
}

export async function deletePublicPageConfig(
  slugRaw: string,
  adminUsername: string
): Promise<boolean> {
  await ensureDefaultPublicPages();
  const cleanSlug = (slugRaw || '').trim().toLowerCase();
  if (!STRICT_SLUG_REGEX.test(cleanSlug)) {
    throw new PublicPageValidationError(`Invalid public page slug "${slugRaw}".`);
  }

  const existing = await PublicPageConfig.findOne({ slug: cleanSlug });
  if (!existing) return false;
  if (existing.isBuiltIn) {
    throw new PublicPageValidationError(
      `Built-in page "/public/${cleanSlug}" cannot be deleted. Toggle "Enabled" off instead.`
    );
  }
  await PublicPageConfig.deleteOne({ _id: existing._id });

  await AuditLog.create({
    action: 'SYSTEM_SETTING_UPDATED',
    performedBy: adminUsername,
    performedByRole: 'admin',
    targetEntity: 'PublicPageConfig',
    targetId: cleanSlug,
    details: { event: 'public_page_deleted', slug: cleanSlug },
  }).catch(() => undefined);

  return true;
}

export async function getPublicPagePayload(
  slugRaw: string,
  options: { mode?: PublicPageDefaultMode; year?: number } = {}
): Promise<PublicPagePayloadDTO | null> {
  const conn = await connectDB();
  const config = await getPublicPageConfigBySlug(slugRaw);
  if (!config || !config.enabled) {
    return null;
  }

  const now = new Date();
  const currentYear = now.getFullYear();

  const maxAllowedYear = currentYear + 2;
  const fallbackYear =
    Number.isInteger(config.defaultYear) && config.defaultYear >= 2020 && config.defaultYear <= maxAllowedYear
      ? config.defaultYear
      : currentYear;
  const effectiveMode: PublicPageDefaultMode =
    config.allowVisitorPeriodSwitch && options.mode ? options.mode : config.defaultMode;
  const effectiveYear =
    config.allowVisitorPeriodSwitch &&
    typeof options.year === 'number' &&
    Number.isInteger(options.year) &&
    options.year >= 2020 &&
    options.year <= maxAllowedYear
      ? options.year
      : fallbackYear;

  const yearBounds = resolveCalendarYearBounds(effectiveYear);
  const fromDate =
    effectiveMode === 'all_time'
      ? new Date(Date.UTC(2020, 0, 1, 0, 0, 0, 0))
      : yearBounds.fromDate;
  const toDate = effectiveMode === 'all_time' ? now : yearBounds.toDate;
  const utcFromDate =
    effectiveMode === 'all_time'
      ? new Date(Date.UTC(2020, 0, 1, 0, 0, 0, 0))
      : new Date(Date.UTC(effectiveYear, 0, 1, 0, 0, 0, 0));
  const utcToDate =
    effectiveMode === 'all_time'
      ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999))
      : new Date(Date.UTC(effectiveYear, 11, 31, 23, 59, 59, 999));

  const flags = config.hiddenRecordFlags;
  const needAgg = config.showAggregateStats;
  const needInd = config.showIndividualRecords;
  const needExecKpis = needAgg && config.sections.executiveKpis;

  const needPatronsDocs = (config.sections.patrons || config.sections.hiddenPatrons) && (needAgg || needInd);
  const needCatalogDocs =
    (needAgg && (config.sections.catalogAndInventory || config.sections.circulation)) || needExecKpis;
  const needInventoryDocs = (needAgg && config.sections.catalogAndInventory) || needExecKpis;
  const needLibraryDocs = (needAgg && config.sections.circulation) || needExecKpis;
  const needHoldsCount = (needAgg && config.sections.circulation) || needExecKpis;
  const needAttendanceDocs = (config.sections.weeklyLiteracy && (needAgg || needInd)) || needExecKpis;
  const needSummariesDocs = (config.sections.summariesAndTopReaders && needAgg) || needExecKpis;
  const needCohortsDocs =
    ((config.sections.cohorts ||
      config.sections.removedCohortStudents ||
      config.sections.legacyCohorts ||
      config.sections.weeklyLiteracy) &&
      (needAgg || needInd)) ||
    needExecKpis;
  const needCertsDocs = (needAgg && config.sections.certificates) || needExecKpis;
  const needCompsDocs = (needAgg && config.sections.competitions) || needExecKpis;
  const needTranscommAndEvents = (needAgg && config.sections.transcommAndEvents) || needExecKpis;
  const needStaffAndGovernance = (needAgg && config.sections.staffAndGovernance) || needExecKpis;
  const needItdDocs =
    (config.sections.legacyCohorts && needInd && flags.includeLegacyItdRegistrations) || needExecKpis;
  const needTopReaders = config.sections.summariesAndTopReaders && needInd;

  const db = conn.connection.db;
  const itdCol = db ? db.collection('itdregistrations') : null;
  const legacyRegCol = db ? db.collection('registrations') : null;

  // Strictly project non-PII fields and skip unused heavy collections
  const [
    patronsAll,
    patronRawCounts,
    catalogDocsAll,
    inventoryDocsAll,
    libraryDocsAll,
    holdsCount,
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
    monthlyActivityTotal,
    dailyActionsAll,
    auditLogsAllTimeTotal,
    auditLogsYearTotal,
    presetsTotal,
    notificationsTotal,
    itdDocs,
    legacyRegCount,
    topReadingResult,
  ] = await Promise.all([
    needPatronsDocs
      ? Patron.find({})
          .select(
            'firstname surname barcode patronType gender active isDeleted registeredDate createdAt studentSchoolInfo.schoolName studentSchoolInfo.currentClass points'
          )
          .lean()
      : Promise.resolve([]),
    !needPatronsDocs && needExecKpis
      ? Promise.all([
          Patron.countDocuments({}),
          Patron.countDocuments({ isDeleted: true }),
          Patron.countDocuments({ isDeleted: { $ne: true }, active: { $ne: false } }),
        ])
      : Promise.resolve<[number, number, number] | null>(null),
    needCatalogDocs
      ? Cataloging.find({})
          .select(
            'title classification barcode copiesTotal copiesAvailable patronsCheckedOutHistory.checkedOutAt patronsCheckedOutHistory.dueDate patronsCheckedOutHistory.returnedAt createdAt'
          )
          .lean()
      : Promise.resolve([]),
    needInventoryDocs
      ? Inventory.find({}).select('dept quantity status acquisitionDate createdAt').lean()
      : Promise.resolve([]),
    needLibraryDocs
      ? Library.find({})
          .select('bookId bookBarcode bookTitle issueDate dueDate returnDate status pointsAwarded createdAt')
          .lean()
      : Promise.resolve([]),
    needHoldsCount ? Hold.countDocuments({}) : Promise.resolve(0),
    needAttendanceDocs
      ? Attendance.find({}).select('patronId patronBarcode classType className classDate').lean()
      : Promise.resolve([]),
    needSummariesDocs
      ? BookSummary.find({})
          .select('status points pointsAwarded submissionDate reviewDate reviewedAt')
          .lean()
      : Promise.resolve([]),
    needCohortsDocs
      ? Cohort.find({})
          .select(
            'cohortType barcode firstname surname schoolClass active isRemoved removedAt receivedCertificate assignedLaptop attendance.date attendance.week attendance.attended createdAt'
          )
          .lean()
      : Promise.resolve([]),
    needCohortsDocs
      ? CohortGroup.find({}).select('cohortType displayName active createdAt').lean()
      : Promise.resolve([]),
    needCertsDocs ? Certificate.find({}).select('templateType isRevoked issueDate').lean() : Promise.resolve([]),
    needCompsDocs
      ? Competition.find({}).select('competitionType category teacherVerified checkoutDate createdAt').lean()
      : Promise.resolve([]),
    needTranscommAndEvents
      ? TranscommArticle.find({}).select('viewCount isActive createdAt').lean()
      : Promise.resolve([]),
    needTranscommAndEvents ? Event.find({}).select('category eventDate').lean() : Promise.resolve([]),
    needStaffAndGovernance
      ? Task.find({}).select('status isPrivate createdAt updatedAt').lean()
      : Promise.resolve([]),
    needStaffAndGovernance
      ? Requisition.find({}).select('status quantity price estimatedCost createdAt').lean()
      : Promise.resolve([]),
    needStaffAndGovernance ? User.find({}).select('active createdAt').lean() : Promise.resolve([]),
    needExecKpis || (needAgg && config.sections.staffAndGovernance)
      ? MonthlyActivity.countDocuments({})
      : Promise.resolve(0),
    needStaffAndGovernance
      ? DailyAction.find({}).select('isUndone createdAt').lean()
      : Promise.resolve([]),
    needExecKpis ? AuditLog.countDocuments({}) : Promise.resolve(0),
    needAgg && config.sections.staffAndGovernance
      ? AuditLog.countDocuments(
          effectiveMode === 'year' ? { createdAt: { $gte: fromDate, $lte: toDate } } : {}
        )
      : Promise.resolve(0),
    needExecKpis || (needAgg && config.sections.staffAndGovernance)
      ? FoundationPreset.countDocuments({})
      : Promise.resolve(0),
    needExecKpis || (needAgg && config.sections.staffAndGovernance)
      ? Notification.countDocuments({})
      : Promise.resolve(0),
    needItdDocs && itdCol
      ? itdCol
          .find({}, { projection: { name: 1, barcode: 1, gender: 1, class: 1, member: 1, createdAt: 1 } })
          .toArray()
      : Promise.resolve([]),
    needExecKpis && legacyRegCol ? legacyRegCol.countDocuments({}) : Promise.resolve(0),
    needTopReaders
      ? getTopReadingStudents(
          effectiveMode === 'all_time'
            ? { mode: 'period', startDate: fromDate, endDate: toDate, limit: 10 }
            : { mode: 'calendar_year', year: effectiveYear, limit: 10 }
        )
      : Promise.resolve({
          mode: 'calendar_year' as const,
          year: effectiveYear,
          fromDate: fromDate.toISOString(),
          toDate: toDate.toISOString(),
          availableYears: [currentYear],
          totalStudentsWithPoints: 0,
          students: [],
        }),
  ]);

  // Discover available years cleanly
  const candidateYears = new Set<number>([currentYear, effectiveYear]);
  for (const y of topReadingResult.availableYears || []) {
    candidateYears.add(y);
  }
  for (const p of patronsAll) {
    const dt = new Date(p.registeredDate || p.createdAt);
    if (!isNaN(dt.getTime())) candidateYears.add(dt.getFullYear());
  }
  for (const c of cohortsAll) {
    const dt = new Date(c.createdAt);
    if (!isNaN(dt.getTime())) candidateYears.add(dt.getFullYear());
    for (const m of c.attendance || []) {
      if (!m.date) continue;
      const mDt = new Date(m.date);
      if (!isNaN(mDt.getTime())) candidateYears.add(mDt.getFullYear());
    }
  }
  const availableYears = Array.from(candidateYears)
    .filter((y) => y >= 2020 && y <= currentYear + 1)
    .sort((a, b) => b - a);

  // Shared helper aggregates used across both wholeAppTotals and individual sections
  const libraryLoansOnly = libraryDocsAll.filter((d) => Boolean((d.bookBarcode || '').trim()));
  const libraryBranchDocsCount = libraryDocsAll.length - libraryLoansOnly.length;

  let patronsRawTotal = patronsAll.length;
  let patronsDeleted = 0;
  let patronsActive = 0;
  let patronsInactive = 0;
  if (needPatronsDocs) {
    for (const p of patronsAll) {
      if (p.isDeleted) patronsDeleted++;
      else if (p.active !== false) patronsActive++;
      else patronsInactive++;
    }
  } else if (patronRawCounts) {
    patronsRawTotal = patronRawCounts[0];
    patronsDeleted = patronRawCounts[1];
    patronsActive = patronRawCounts[2];
    patronsInactive = Math.max(0, patronsRawTotal - patronsDeleted - patronsActive);
  }

  let cohortActiveStudents = 0;
  let cohortInactiveStudents = 0;
  let cohortRemovedStudents = 0;
  let cohortAttendanceMarksPresent = 0;
  let cohortAttendanceMarksAbsent = 0;
  const groupTypeSet = new Set(cohortGroupsAll.map((g) => g.cohortType));
  const cohortTypeSet = new Set<string>();
  const cohortGroupDisplayMap = new Map<string, string>();
  for (const g of cohortGroupsAll) {
    cohortGroupDisplayMap.set(g.cohortType, g.displayName || g.cohortType);
  }
  for (const c of cohortsAll) {
    cohortTypeSet.add(c.cohortType || 'cohort');
    if (c.isRemoved) cohortRemovedStudents++;
    else if (c.active !== false) cohortActiveStudents++;
    else cohortInactiveStudents++;
    for (const m of c.attendance || []) {
      if (m.attended) cohortAttendanceMarksPresent++;
      else cohortAttendanceMarksAbsent++;
    }
  }
  const legacyUnregisteredBatchesCount = Array.from(cohortTypeSet).filter(
    (t) => !groupTypeSet.has(t)
  ).length;

  let catalogCopiesTotal = 0;
  let catalogCopiesAvailable = 0;
  for (const book of catalogDocsAll) {
    const copies = Math.max(1, book.copiesTotal || 1);
    catalogCopiesTotal += copies;
    catalogCopiesAvailable += Math.max(0, book.copiesAvailable ?? copies);
  }

  let inventoryUnitsTotal = 0;
  for (const inv of inventoryDocsAll) {
    inventoryUnitsTotal += Math.max(0, inv.quantity ?? 1);
  }

  const certificatesRevoked = certificatesAll.filter((c) => Boolean(c.isRevoked)).length;
  const transcommArticlesInactive = articlesAll.filter((a) => !a.isActive).length;
  const tasksArchived = tasksAll.filter((t) => t.status === 'archived').length;
  const tasksPrivate = tasksAll.filter((t) => Boolean(t.isPrivate)).length;
  const dailyActionsUndone = dailyActionsAll.filter((d) => Boolean(d.isUndone)).length;
  const staffUsersActive = usersAll.filter((u) => Boolean(u.active)).length;
  const staffUsersInactive = usersAll.length - staffUsersActive;

  // Unified loans (Library loans + O(1)-indexed deduplication against Cataloging history)
  const unifiedLoans: Array<{
    bookKey: string;
    bookTitle: string;
    bookBarcode: string;
    issueDate: Date;
    dueDate: Date | null;
    returnDate: Date | null;
    status: string;
    pointsAwarded: number | null;
  }> = [];
  const loanDedupMap = new Map<string, number[]>();

  for (const loan of libraryLoansOnly) {
    const issueRaw = loan.issueDate || loan.createdAt;
    if (!issueRaw) continue;
    const issueDate = new Date(issueRaw);
    if (isNaN(issueDate.getTime())) continue;
    const bookBarcode = (loan.bookBarcode || '').trim();
    const bookKey =
      (loan.bookId ? String(loan.bookId) : '') ||
      bookBarcode ||
      (loan.bookTitle || '').trim().toLowerCase();
    unifiedLoans.push({
      bookKey,
      bookTitle: (loan.bookTitle || 'Untitled Book').trim(),
      bookBarcode,
      issueDate,
      dueDate: loan.dueDate ? new Date(loan.dueDate) : null,
      returnDate: loan.returnDate ? new Date(loan.returnDate) : null,
      status: loan.status || 'borrowed',
      pointsAwarded: typeof loan.pointsAwarded === 'number' ? loan.pointsAwarded : null,
    });
    if (bookBarcode) {
      const timestamps = loanDedupMap.get(bookBarcode) || [];
      timestamps.push(issueDate.getTime());
      loanDedupMap.set(bookBarcode, timestamps);
    }
  }

  if (needLibraryDocs || needCatalogDocs) {
    for (const cat of catalogDocsAll) {
      const catId = String(cat._id);
      const catBarcode = (cat.barcode || '').trim();
      const catTitle = (cat.title?.mainTitle || 'Untitled Book').trim();
      const existingTimestamps = catBarcode ? loanDedupMap.get(catBarcode) : undefined;
      for (const hist of cat.patronsCheckedOutHistory || []) {
        if (!hist.checkedOutAt) continue;
        const issueDate = new Date(hist.checkedOutAt);
        if (isNaN(issueDate.getTime())) continue;
        const ms = issueDate.getTime();
        if (
          existingTimestamps &&
          existingTimestamps.some((existingMs) => Math.abs(existingMs - ms) < 60000)
        ) {
          continue;
        }
        const returnDate = hist.returnedAt ? new Date(hist.returnedAt) : null;
        unifiedLoans.push({
          bookKey: catId || catBarcode,
          bookTitle: catTitle,
          bookBarcode: catBarcode,
          issueDate,
          dueDate: hist.dueDate ? new Date(hist.dueDate) : null,
          returnDate,
          status: returnDate ? 'returned' : 'borrowed',
          pointsAwarded: null,
        });
      }
    }
  }

  const formattedCutoff = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  const periodLabel =
    effectiveMode === 'all_time'
      ? `All-Time 100% Database Transparency (As of ${formattedCutoff})`
      : `${effectiveYear} Calendar Year Overview (Jan 1 - Dec 31, ${effectiveYear})`;

  const payload: PublicPagePayloadDTO = {
    config: toPublicSafeConfig(config),
    meta: {
      effectiveMode,
      effectiveYear,
      periodLabel,
      asOfDate: now.toISOString(),
      availableYears,
    },
  };

  if (needExecKpis) {
    payload.wholeAppTotals = {
      patronsRawTotal,
      patronsActive,
      patronsInactive,
      patronsDeleted,
      cohortEnrollmentsRawTotal: cohortsAll.length,
      cohortActiveStudents,
      cohortInactiveStudents,
      cohortRemovedStudents,
      registeredCohortGroupsCount: cohortGroupsAll.length,
      legacyUnregisteredBatchesCount,
      legacyItdRegistrationsCount: itdDocs.length,
      legacyRegistrationsCollectionCount: legacyRegCount,
      catalogTitlesTotal: catalogDocsAll.length,
      catalogCopiesTotal,
      catalogCopiesAvailable,
      inventoryItemsTotal: inventoryDocsAll.length,
      inventoryUnitsTotal,
      libraryLoansTotal: unifiedLoans.length,
      libraryBranchDocsCount,
      holdsTotal: holdsCount,
      attendanceScannerTotal: attendanceAll.length,
      cohortAttendanceMarksPresent,
      cohortAttendanceMarksAbsent,
      bookSummariesTotal: summariesAll.length,
      certificatesTotal: certificatesAll.length,
      certificatesRevoked,
      competitionsTotal: competitionsAll.length,
      transcommArticlesTotal: articlesAll.length,
      transcommArticlesInactive,
      eventsTotal: eventsAll.length,
      tasksTotal: tasksAll.length,
      tasksArchived,
      tasksPrivate,
      requisitionsTotal: requisitionsAll.length,
      monthlyActivityTotal,
      dailyActionsTotal: dailyActionsAll.length,
      dailyActionsUndone,
      auditLogsTotal: auditLogsAllTimeTotal,
      presetsTotal,
      notificationsTotal,
      staffUsersTotal: usersAll.length,
      staffUsersActive,
      staffUsersInactive,
    };
  }

  // Patrons Section (strictly separates config.sections.patrons vs config.sections.hiddenPatrons and showAggregateStats)
  if ((config.sections.patrons || config.sections.hiddenPatrons) && (needAgg || needInd)) {
    const typeCounts = new Map<string, number>();
    const genderCounts = new Map<string, number>();
    const schoolCounts = new Map<string, number>();
    const classCounts = new Map<string, number>();
    const rowsAll: PublicPatronRow[] = [];
    const hiddenRowsAll: PublicPatronRow[] = [];

    let shownTotal = 0;
    let shownActive = 0;
    let shownInactive = 0;
    let shownDeleted = 0;

    for (const p of patronsAll) {
      const isDel = Boolean(p.isDeleted);
      const isAct = !isDel && p.active !== false;
      const isInact = !isDel && p.active === false;

      if (isAct && !config.sections.patrons) continue;
      if ((isDel || isInact) && !config.sections.hiddenPatrons) continue;
      if (isDel && !flags.includeDeletedPatrons) continue;
      if (isInact && !flags.includeInactivePatrons) continue;

      const regDate = new Date(p.registeredDate || p.createdAt);
      if (effectiveMode === 'year' && (isNaN(regDate.getTime()) || regDate > toDate)) {
        continue;
      }

      shownTotal++;
      if (isDel) shownDeleted++;
      else if (isAct) shownActive++;
      else shownInactive++;

      const pType = p.patronType || 'student';
      const g = p.gender || 'unspecified';
      const sName = (p.studentSchoolInfo?.schoolName || '').trim();
      const cls = normalizeClassGrade(p.studentSchoolInfo?.currentClass || '');

      if (needAgg) {
        typeCounts.set(pType, (typeCounts.get(pType) || 0) + 1);
        genderCounts.set(g, (genderCounts.get(g) || 0) + 1);
        if (sName) schoolCounts.set(sName, (schoolCounts.get(sName) || 0) + 1);
        if (cls) classCounts.set(cls, (classCounts.get(cls) || 0) + 1);
      }

      if (needInd) {
        const row: PublicPatronRow = {
          barcode: (p.barcode || '').trim(),
          fullName: `${p.firstname || ''} ${p.surname || ''}`.trim() || 'Patron',
          patronType: pType,
          gender: g,
          classGrade: cls || '-',
          schoolName: sName || '-',
          active: p.active !== false,
          isDeleted: isDel,
          registeredDate: !isNaN(regDate.getTime()) ? regDate.toISOString().slice(0, 10) : '-',
          points: p.points || 0,
        };
        if (isDel || isInact) {
          if (config.sections.hiddenPatrons) hiddenRowsAll.push(row);
        } else if (config.sections.patrons) {
          rowsAll.push(row);
        }
      }
    }

    const slicedRows = rowsAll.slice(0, PATRON_ROWS_CAP);
    const slicedHidden = hiddenRowsAll.slice(0, HIDDEN_PATRON_ROWS_CAP);

    payload.patronsSection = {
      ...(needAgg
        ? {
            aggregates: {
              totalShown: shownTotal,
              activeCount: shownActive,
              inactiveCount: shownInactive,
              deletedCount: shownDeleted,
              byType: Array.from(typeCounts.entries()).map(([type, count]) => ({ type, count })),
              byGender: Array.from(genderCounts.entries()).map(([gender, count]) => ({
                gender,
                count,
              })),
              topSchools: Array.from(schoolCounts.entries())
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 12),
              topClasses: Array.from(classCounts.entries())
                .map(([classGrade, count]) => ({ classGrade, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 12),
            },
          }
        : {}),
      rows: slicedRows,
      totalRowsAvailable: rowsAll.length,
      rowsTruncated: rowsAll.length > slicedRows.length,
      hiddenRows: slicedHidden,
      totalHiddenRowsAvailable: hiddenRowsAll.length,
      hiddenRowsTruncated: hiddenRowsAll.length > slicedHidden.length,
    };
  }

  // Cohorts, Removed Cohort Students, Legacy Batches & Legacy ITD Registrations
  if (
    (config.sections.cohorts ||
      config.sections.removedCohortStudents ||
      config.sections.legacyCohorts) &&
    (needAgg || needInd)
  ) {
    const batchMap = new Map<string, PublicLegacyBatchSummary>();
    if (config.sections.cohorts) {
      for (const g of cohortGroupsAll) {
        batchMap.set(g.cohortType, {
          cohortType: g.cohortType,
          displayName: g.displayName || g.cohortType,
          isRegisteredGroup: true,
          isLegacyBatch: false,
          totalEnrolled: 0,
          activeStudents: 0,
          inactiveStudents: 0,
          removedStudents: 0,
          certifiedStudents: 0,
          laptopsAssigned: 0,
          presentMarks: 0,
          absentMarks: 0,
          totalMarks: 0,
          attendanceRate: 0,
        });
      }
    }

    const studentRowsAll: PublicCohortStudentRow[] = [];
    const removedStudentRowsAll: PublicCohortStudentRow[] = [];
    const legacyBatchStudentRowsAll: PublicCohortStudentRow[] = [];

    let totalEnrollmentsShown = 0;
    let activeCount = 0;
    let inactiveCount = 0;
    let removedCount = 0;
    let certifiedCount = 0;
    let laptopsAssignedCount = 0;

    for (const c of cohortsAll) {
      const cType = (c.cohortType || 'cohort').trim();
      const isRegGroup = groupTypeSet.has(cType);
      const isLegacyBatch = !isRegGroup;
      const isRemovedOrInactive = Boolean(c.isRemoved) || c.active === false;

      if (isLegacyBatch && (!config.sections.legacyCohorts || !flags.includeLegacyCohorts)) {
        if (!(isRemovedOrInactive && config.sections.removedCohortStudents && flags.includeLegacyCohorts)) {
          continue;
        }
      }
      if (!isLegacyBatch && !isRemovedOrInactive && !config.sections.cohorts) {
        continue;
      }
      if (c.isRemoved) {
        if (!flags.includeRemovedCohortStudents) continue;
        if (!config.sections.removedCohortStudents && !(isLegacyBatch && config.sections.legacyCohorts)) {
          continue;
        }
      }
      if (!c.isRemoved && c.active === false) {
        if (!flags.includeInactiveCohortStudents) continue;
        if (!config.sections.removedCohortStudents && !(isLegacyBatch && config.sections.legacyCohorts)) {
          continue;
        }
      }

      const cCreated = new Date(c.createdAt);
      if (effectiveMode === 'year' && !isNaN(cCreated.getTime()) && cCreated > toDate) {
        continue;
      }

      const displayName = cohortGroupDisplayMap.get(cType) || cType;
      const bEntry = batchMap.get(cType) || {
        cohortType: cType,
        displayName,
        isRegisteredGroup: isRegGroup,
        isLegacyBatch,
        totalEnrolled: 0,
        activeStudents: 0,
        inactiveStudents: 0,
        removedStudents: 0,
        certifiedStudents: 0,
        laptopsAssigned: 0,
        presentMarks: 0,
        absentMarks: 0,
        totalMarks: 0,
        attendanceRate: 0,
      };

      totalEnrollmentsShown++;
      bEntry.totalEnrolled++;
      if (c.isRemoved) {
        removedCount++;
        bEntry.removedStudents++;
      } else if (c.active !== false) {
        activeCount++;
        bEntry.activeStudents++;
      } else {
        inactiveCount++;
        bEntry.inactiveStudents++;
      }
      if (c.receivedCertificate) {
        certifiedCount++;
        bEntry.certifiedStudents++;
      }
      if (!c.isRemoved && c.active !== false && typeof c.assignedLaptop === 'number') {
        laptopsAssignedCount++;
        bEntry.laptopsAssigned++;
      }

      let presentCount = 0;
      let absentCount = 0;
      for (const mark of c.attendance || []) {
        if (!mark.date) continue;
        const mDate = new Date(mark.date);
        if (
          effectiveMode === 'year' &&
          (isNaN(mDate.getTime()) || mDate < utcFromDate || mDate > utcToDate)
        ) {
          continue;
        }
        if (mark.attended) {
          presentCount++;
          bEntry.presentMarks++;
        } else {
          absentCount++;
          bEntry.absentMarks++;
        }
      }
      bEntry.totalMarks = bEntry.presentMarks + bEntry.absentMarks;
      bEntry.attendanceRate = toRate(bEntry.presentMarks, bEntry.totalMarks);
      batchMap.set(cType, bEntry);

      if (needInd) {
        const stuMarked = presentCount + absentCount;
        const row: PublicCohortStudentRow = {
          cohortType: cType,
          displayName,
          isLegacyBatch,
          barcode: (c.barcode || '').trim(),
          fullName: `${c.firstname || ''} ${c.surname || ''}`.trim() || c.barcode || 'Student',
          schoolClass: normalizeClassGrade(c.schoolClass || '') || '-',
          active: c.active !== false,
          isRemoved: Boolean(c.isRemoved),
          removedAt: c.removedAt ? new Date(c.removedAt).toISOString().slice(0, 10) : null,
          receivedCertificate: Boolean(c.receivedCertificate),
          assignedLaptop: typeof c.assignedLaptop === 'number' ? c.assignedLaptop : null,
          presentCount,
          absentCount,
          totalMarked: stuMarked,
          attendanceRate: toRate(presentCount, stuMarked),
          enrolledAt: !isNaN(cCreated.getTime()) ? cCreated.toISOString().slice(0, 10) : '-',
        };

        if (isRemovedOrInactive && config.sections.removedCohortStudents) {
          removedStudentRowsAll.push(row);
        }
        if (isLegacyBatch && config.sections.legacyCohorts) {
          legacyBatchStudentRowsAll.push(row);
        }
        if (!isRemovedOrInactive && !isLegacyBatch && config.sections.cohorts) {
          studentRowsAll.push(row);
        }
      }
    }

    const batches = Array.from(batchMap.values())
      .filter((b) =>
        b.isLegacyBatch
          ? config.sections.legacyCohorts && flags.includeLegacyCohorts
          : config.sections.cohorts || (config.sections.removedCohortStudents && b.removedStudents + b.inactiveStudents > 0)
      )
      .sort((a, b) => Number(b.isLegacyBatch) - Number(a.isLegacyBatch) || b.totalEnrolled - a.totalEnrolled);

    const legacyItdAll: PublicLegacyItdRow[] =
      config.sections.legacyCohorts && needInd && flags.includeLegacyItdRegistrations
        ? itdDocs.map((doc) => ({
            barcode: String(doc.barcode || ''),
            name: String(doc.name || '').trim() || 'ITD Registrant',
            gender: String(doc.gender || '-'),
            classLevel: String(doc.class || '-'),
            member: String(doc.member || '-'),
            createdAt: doc.createdAt ? new Date(doc.createdAt as string | Date).toISOString().slice(0, 10) : '-',
          }))
        : [];

    const studentRows = studentRowsAll.slice(0, COHORT_STUDENT_ROWS_CAP);
    const removedStudentRows = removedStudentRowsAll.slice(0, COHORT_REMOVED_ROWS_CAP);
    const legacyBatchStudentRows = legacyBatchStudentRowsAll.slice(0, COHORT_LEGACY_ROWS_CAP);
    const legacyItdRows = legacyItdAll.slice(0, LEGACY_ITD_ROWS_CAP);

    payload.cohortsSection = {
      ...(needAgg
        ? {
            aggregates: {
              totalBatchesShown: batches.length,
              registeredBatchesCount: batches.filter((b) => b.isRegisteredGroup).length,
              legacyBatchesCount: batches.filter((b) => b.isLegacyBatch).length,
              totalEnrollmentsShown,
              activeCount,
              inactiveCount,
              removedCount,
              certifiedCount,
              laptopsAssignedCount,
              batches,
            },
          }
        : {}),
      studentRows,
      totalStudentRowsAvailable: studentRowsAll.length,
      studentRowsTruncated: studentRowsAll.length > studentRows.length,
      removedStudentRows,
      totalRemovedRowsAvailable: removedStudentRowsAll.length,
      removedRowsTruncated: removedStudentRowsAll.length > removedStudentRows.length,
      legacyBatchStudentRows,
      totalLegacyRowsAvailable: legacyBatchStudentRowsAll.length,
      legacyRowsTruncated: legacyBatchStudentRowsAll.length > legacyBatchStudentRows.length,
      legacyItdRows,
      totalLegacyItdAvailable: legacyItdAll.length,
      legacyItdTruncated: legacyItdAll.length > legacyItdRows.length,
    };
  }

  // Weekly Literacy Class Section
  if (config.sections.weeklyLiteracy && (needAgg || needInd)) {
    const wkMap = new Map<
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
    const scannerTypeMap = new Map<string, { count: number; patrons: Set<string> }>();

    const getIsoWeek = (d: Date): number => {
      const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    };

    for (const c of cohortsAll) {
      const cType = c.cohortType || 'cohort';
      if (!groupTypeSet.has(cType) && !flags.includeLegacyCohorts) continue;
      if (c.isRemoved && !flags.includeRemovedCohortStudents) continue;
      if (!c.isRemoved && c.active === false && !flags.includeInactiveCohortStudents) continue;
      const programName = cohortGroupDisplayMap.get(cType) || cType;

      for (const mark of c.attendance || []) {
        if (!mark.date) continue;
        const mDate = new Date(mark.date);
        if (isNaN(mDate.getTime())) continue;
        if (effectiveMode === 'year' && (mDate < utcFromDate || mDate > utcToDate)) continue;
        const dateStr = mDate.toISOString().slice(0, 10);
        const wkNum = typeof mark.week === 'number' && !isNaN(mark.week) ? mark.week : getIsoWeek(mDate);
        const key = `cohort::${cType}::${wkNum}::${dateStr}`;
        const entry = wkMap.get(key) || {
          weekNumber: wkNum,
          weekLabel: `Week ${wkNum}`,
          date: dateStr,
          programName,
          source: 'cohort' as const,
          presentCount: 0,
          absentCount: 0,
        };
        if (mark.attended) entry.presentCount++;
        else entry.absentCount++;
        wkMap.set(key, entry);
      }
    }

    for (const att of attendanceAll) {
      const dt = new Date(att.classDate);
      if (isNaN(dt.getTime())) continue;
      if (effectiveMode === 'year' && (dt < utcFromDate || dt > utcToDate)) continue;
      const cType = att.classType || 'other';
      const pKey = (att.patronId ? String(att.patronId) : '') || (att.patronBarcode || '').trim();
      const sEntry = scannerTypeMap.get(cType) || { count: 0, patrons: new Set<string>() };
      sEntry.count++;
      if (pKey) sEntry.patrons.add(pKey);
      scannerTypeMap.set(cType, sEntry);

      if (cType !== 'library') {
        const sName = (att.className || 'General Session').trim();
        const dateStr = dt.toISOString().slice(0, 10);
        const isoWk = getIsoWeek(dt);
        const key = `scanner::${cType}::${sName.toLowerCase()}::${dateStr}`;
        const entry = wkMap.get(key) || {
          weekNumber: isoWk,
          weekLabel: `Week ${isoWk}`,
          date: dateStr,
          programName: sName,
          source: 'scanner' as const,
          presentCount: 0,
          absentCount: 0,
        };
        entry.presentCount++;
        wkMap.set(key, entry);
      }
    }

    const weeklyRowsAll: PublicWeeklyLiteracyRow[] = Array.from(wkMap.entries())
      .map(([sessionKey, v]) => {
        const totalMarked = v.presentCount + v.absentCount;
        return {
          sessionKey,
          weekNumber: v.weekNumber,
          weekLabel: v.weekLabel,
          date: v.date,
          programName: v.programName,
          source: v.source,
          presentCount: v.presentCount,
          absentCount: v.absentCount,
          totalMarked,
          attendanceRate: toRate(v.presentCount, totalMarked),
        };
      })
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          (a.weekNumber ?? 0) - (b.weekNumber ?? 0) ||
          a.programName.localeCompare(b.programName)
      );

    const totalPresentMarks = weeklyRowsAll.reduce((s, r) => s + r.presentCount, 0);
    const totalAbsentMarks = weeklyRowsAll.reduce((s, r) => s + r.absentCount, 0);
    const slicedWeekly = needInd ? weeklyRowsAll.slice(0, WEEKLY_LITERACY_ROWS_CAP) : [];

    payload.weeklyLiteracySection = {
      ...(needAgg
        ? {
            aggregates: {
              totalWeeklySessions: weeklyRowsAll.length,
              totalPresentMarks,
              totalAbsentMarks,
              averagePresentPerSession:
                weeklyRowsAll.length > 0
                  ? Math.round((totalPresentMarks / weeklyRowsAll.length) * 10) / 10
                  : 0,
              attendanceRate: toRate(totalPresentMarks, totalPresentMarks + totalAbsentMarks),
              scannerClassBreakdown: Array.from(scannerTypeMap.entries()).map(
                ([classType, val]) => ({
                  classType,
                  count: val.count,
                  uniquePatrons: val.patrons.size,
                })
              ),
            },
          }
        : {}),
      weeklyRows: slicedWeekly,
      totalWeeklyRowsAvailable: needInd ? weeklyRowsAll.length : 0,
      weeklyRowsTruncated: needInd && weeklyRowsAll.length > slicedWeekly.length,
    };
  }

  // Catalog & Inventory Section
  if (config.sections.catalogAndInventory && needAgg) {
    const deweyMap = new Map<string, { titles: number; copies: number }>();
    let titlesCount = 0;
    let copiesTotal = 0;
    let copiesAvailable = 0;

    for (const b of catalogDocsAll) {
      const dt = new Date(b.createdAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt > toDate)) continue;
      titlesCount++;
      const copies = Math.max(1, b.copiesTotal || 1);
      copiesTotal += copies;
      copiesAvailable += Math.max(0, b.copiesAvailable ?? copies);
      const dewey = (b.classification || 'Unclassified').trim();
      const dEntry = deweyMap.get(dewey) || { titles: 0, copies: 0 };
      dEntry.titles++;
      dEntry.copies += copies;
      deweyMap.set(dewey, dEntry);
    }

    const invStatusMap = new Map<string, { count: number; units: number }>();
    const invDeptMap = new Map<string, { count: number; units: number }>();
    let inventoryItemsCount = 0;
    let inventoryUnitsCount = 0;

    for (const inv of inventoryDocsAll) {
      const dt = new Date(inv.acquisitionDate || inv.createdAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt > toDate)) continue;
      inventoryItemsCount++;
      const qty = Math.max(0, inv.quantity ?? 1);
      inventoryUnitsCount += qty;
      const st = inv.status || 'available';
      const stE = invStatusMap.get(st) || { count: 0, units: 0 };
      stE.count++;
      stE.units += qty;
      invStatusMap.set(st, stE);

      const dept = (inv.dept || 'General').trim();
      const dE = invDeptMap.get(dept) || { count: 0, units: 0 };
      dE.count++;
      dE.units += qty;
      invDeptMap.set(dept, dE);
    }

    payload.catalogAndInventorySection = {
      titlesCount,
      copiesTotal,
      copiesAvailable,
      topDewey: Array.from(deweyMap.entries())
        .map(([category, v]) => ({ category, titles: v.titles, copies: v.copies }))
        .sort((a, b) => b.titles - a.titles)
        .slice(0, 10),
      inventoryItemsCount,
      inventoryUnitsCount,
      inventoryByStatus: Array.from(invStatusMap.entries()).map(([status, v]) => ({
        status,
        count: v.count,
        units: v.units,
      })),
      inventoryByDepartment: Array.from(invDeptMap.entries()).map(([department, v]) => ({
        department,
        count: v.count,
        units: v.units,
      })),
    };
  }

  // Circulation Section
  if (config.sections.circulation && needAgg) {
    let totalCheckouts = 0;
    const uniqueBookKeys = new Set<string>();
    let returnsProcessed = 0;
    let onTimeReturns = 0;
    let overdueLoans = 0;
    let activeLoans = 0;
    const bookCounts = new Map<string, { title: string; barcode: string; count: number }>();

    for (const l of unifiedLoans) {
      const inIssueWindow =
        effectiveMode === 'all_time' || (l.issueDate >= fromDate && l.issueDate <= toDate);
      if (inIssueWindow) {
        totalCheckouts++;
        if (l.bookKey) uniqueBookKeys.add(l.bookKey);
        if (l.status === 'borrowed') activeLoans++;
        else if (l.status === 'overdue') overdueLoans++;

        const bKey = l.bookKey || l.bookBarcode || l.bookTitle.toLowerCase();
        const bEntry = bookCounts.get(bKey) || { title: l.bookTitle, barcode: l.bookBarcode, count: 0 };
        bEntry.count++;
        bookCounts.set(bKey, bEntry);
      }
      const inReturnWindow =
        l.returnDate &&
        (effectiveMode === 'all_time' || (l.returnDate >= fromDate && l.returnDate <= toDate));
      if (inReturnWindow && l.returnDate) {
        returnsProcessed++;
        const pts =
          l.pointsAwarded !== null
            ? l.pointsAwarded
            : l.dueDate && l.returnDate <= l.dueDate
              ? 3
              : 0;
        if (pts >= 3) onTimeReturns++;
      }
    }

    payload.circulationSection = {
      totalCheckouts,
      uniqueBooksBorrowed: uniqueBookKeys.size,
      returnsProcessed,
      onTimeReturns,
      overdueLoans,
      activeLoans,
      holdsTotal: holdsCount,
      onTimeReturnRate: toRate(onTimeReturns, returnsProcessed),
      topBorrowedBooks: Array.from(bookCounts.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
    };
  }

  // Summaries & Top Reading Students
  if (config.sections.summariesAndTopReaders && (needAgg || needInd)) {
    let submitted = 0;
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let pointsAwarded = 0;
    if (needAgg) {
      for (const s of summariesAll) {
        const dt = new Date(s.submissionDate || s.reviewDate || s.reviewedAt);
        if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
          continue;
        }
        submitted++;
        if (s.status === 'approved') {
          approved++;
          pointsAwarded += s.pointsAwarded ?? s.points ?? 0;
        } else if (s.status === 'pending') pending++;
        else if (s.status === 'rejected') rejected++;
      }
    }

    payload.summariesAndTopReadersSection = {
      ...(needAgg
        ? {
            aggregates: {
              submitted,
              approved,
              pending,
              rejected,
              approvalRate: toRate(approved, submitted),
              pointsAwarded,
            },
          }
        : {}),
      topReadingStudents: needInd ? topReadingResult.students : [],
    };
  }

  // Certificates & Competitions (independently gated sub-objects)
  if ((config.sections.certificates || config.sections.competitions) && needAgg) {
    let certPart: NonNullable<PublicPagePayloadDTO['certificatesAndCompetitionsSection']>['certificates'];
    let compPart: NonNullable<PublicPagePayloadDTO['certificatesAndCompetitionsSection']>['competitions'];

    if (config.sections.certificates) {
      const certTemplateMap = new Map<string, number>();
      let certIssued = 0;
      let certRevoked = 0;
      for (const cert of certificatesAll) {
        const dt = new Date(cert.issueDate);
        if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
          continue;
        }
        if (cert.isRevoked) {
          certRevoked++;
          if (!flags.includeRevokedCertificates) continue;
        } else {
          certIssued++;
        }
        const tmpl = cert.templateType || 'custom';
        certTemplateMap.set(tmpl, (certTemplateMap.get(tmpl) || 0) + 1);
      }
      certPart = {
        certificatesIssued: certIssued,
        certificatesRevoked: flags.includeRevokedCertificates ? certRevoked : 0,
        certificatesByTemplate: Array.from(certTemplateMap.entries()).map(([templateType, count]) => ({
          templateType,
          count,
        })),
      };
    }

    if (config.sections.competitions) {
      let compEntries = 0;
      let compVerified = 0;
      const compCatMap = new Map<string, number>();
      for (const comp of competitionsAll) {
        const dt = new Date(comp.checkoutDate || comp.createdAt);
        if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
          continue;
        }
        compEntries++;
        if (comp.teacherVerified) compVerified++;
        const cat = comp.category || 'Unspecified';
        compCatMap.set(cat, (compCatMap.get(cat) || 0) + 1);
      }
      compPart = {
        competitionEntries: compEntries,
        competitionTeacherVerified: compVerified,
        competitionByCategory: Array.from(compCatMap.entries()).map(([category, count]) => ({
          category,
          count,
        })),
      };
    }

    payload.certificatesAndCompetitionsSection = {
      ...(certPart ? { certificates: certPart } : {}),
      ...(compPart ? { competitions: compPart } : {}),
    };
  }

  // TransComm & Events
  if (config.sections.transcommAndEvents && needAgg) {
    let artTotal = 0;
    let artActive = 0;
    let artInactive = 0;
    let artViews = 0;
    for (const art of articlesAll) {
      const dt = new Date(art.createdAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt > toDate)) continue;
      artTotal++;
      if (art.isActive) artActive++;
      else artInactive++;
      artViews += art.viewCount || 0;
    }

    let eventsCount = 0;
    const evCatMap = new Map<string, number>();
    for (const ev of eventsAll) {
      const dt = new Date(ev.eventDate);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
        continue;
      }
      eventsCount++;
      const cat = ev.category || 'general';
      evCatMap.set(cat, (evCatMap.get(cat) || 0) + 1);
    }

    payload.transcommAndEventsSection = {
      articlesTotal: artTotal,
      articlesActive: artActive,
      articlesInactive: artInactive,
      articlesViewsTotal: artViews,
      eventsCount,
      eventsByCategory: Array.from(evCatMap.entries()).map(([category, count]) => ({
        category,
        count,
      })),
    };
  }

  // Staff & Governance (Aggregated Counts Only - respects effectiveMode year cutoff & redacts all private content)
  if (config.sections.staffAndGovernance && needAgg) {
    let staffTotal = 0;
    let staffActive = 0;
    for (const u of usersAll) {
      const dt = new Date(u.createdAt);
      if (effectiveMode === 'year' && !isNaN(dt.getTime()) && dt > toDate) continue;
      staffTotal++;
      if (u.active) staffActive++;
    }

    let tasksTotalInWindow = 0;
    let tasksTodo = 0;
    let tasksInProg = 0;
    let tasksComp = 0;
    let tasksArch = 0;
    let tasksPriv = 0;
    for (const t of tasksAll) {
      const dt = new Date(t.createdAt || t.updatedAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
        continue;
      }
      tasksTotalInWindow++;
      if (t.isPrivate) tasksPriv++;
      if (t.status === 'todo') tasksTodo++;
      else if (t.status === 'inProgress') tasksInProg++;
      else if (t.status === 'completed') tasksComp++;
      else if (t.status === 'archived') tasksArch++;
    }

    let reqTotal = 0;
    let reqFulfilled = 0;
    let reqPending = 0;
    let reqRejected = 0;
    let reqCost = 0;
    for (const r of requisitionsAll) {
      const dt = new Date(r.createdAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
        continue;
      }
      reqTotal++;
      if (r.status === 'approved' || r.status === 'done' || r.status === 'received') reqFulfilled++;
      else if (r.status === 'pending') reqPending++;
      else if (r.status === 'rejected') reqRejected++;
      const lineCost =
        typeof r.estimatedCost === 'number'
          ? r.estimatedCost
          : typeof r.price === 'number'
            ? r.price * (r.quantity || 1)
            : 0;
      reqCost += lineCost;
    }

    let dailyTotal = 0;
    let dailyUndone = 0;
    for (const d of dailyActionsAll) {
      const dt = new Date(d.createdAt);
      if (effectiveMode === 'year' && (isNaN(dt.getTime()) || dt < fromDate || dt > toDate)) {
        continue;
      }
      dailyTotal++;
      if (d.isUndone) dailyUndone++;
    }

    payload.staffAndGovernanceSection = {
      staffTotal,
      staffActive,
      staffInactive: staffTotal - staffActive,
      tasksTotal: flags.includeArchivedTasks ? tasksTotalInWindow : tasksTotalInWindow - tasksArch,
      tasksTodo,
      tasksInProgress: tasksInProg,
      tasksCompleted: tasksComp,
      tasksArchived: flags.includeArchivedTasks ? tasksArch : 0,
      tasksPrivateCount: tasksPriv,
      requisitionsTotal: reqTotal,
      requisitionsFulfilled: reqFulfilled,
      requisitionsPending: reqPending,
      requisitionsRejected: reqRejected,
      requisitionsEstimatedCostTotal: Math.round(reqCost * 100) / 100,
      dailyActionsTotal: flags.includeUndoneDailyActions ? dailyTotal : dailyTotal - dailyUndone,
      dailyActionsUndone: flags.includeUndoneDailyActions ? dailyUndone : 0,
      auditLogsTotal: auditLogsYearTotal,
      presetsTotal,
      notificationsTotal,
    };
  }

  return payload;
}
