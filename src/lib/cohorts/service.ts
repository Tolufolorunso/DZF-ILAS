import connectDB from '@/lib/db';
import Cohort, { ICohortDocument } from '@/models/Cohort';
import CohortGroup from '@/models/CohortGroup';
import Patron from '@/models/Patron';

export interface CohortStats {
  totalStudents: number;
  activeStudents: number;
  certifiedStudents: number;
  removedStudents: number;
  attendanceRate: number; // 0 to 100
  totalAttendanceRecords: number;
}

export interface OverallCohortStats {
  totalEnrollments: number;
  uniqueStudents: number;
  activeStudents: number;
  certifiedStudents: number;
  removedStudents: number;
  attendanceRate: number; // 0 to 100
  totalAttendanceRecords: number;
  totalCohorts: number;
  activeCohorts: number;
  cohortsWithStudents: number;
}

export interface CohortGroupWithStats {
  _id: string;
  cohortType: string;
  displayName: string;
  description: string;
  active: boolean;
  order: number;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  stats: CohortStats;
}

export interface EnrichedStudent {
  _id: string;
  barcode: string;
  firstname: string;
  surname: string;
  middlename?: string;
  schoolClass?: string;
  cohortType: string;
  receivedCertificate: boolean;
  active: boolean;
  isRemoved: boolean;
  removedAt?: string | null;
  assignedLaptop?: number | null;
  pairedStudentName?: string | null;
  laptopOccupancy: number; // 0 (unassigned), 1 (1 seat occupied), 2 (full)
  attendanceCount: number;
  totalPossibleWeeks: number;
  attendancePercentage: number;
  attendance: Array<{
    date?: string;
    week?: number;
    attended: boolean;
    markedBy?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface LaptopAllocationSummary {
  laptopNumber: number; // 1 to 15
  occupancy: number; // 0, 1, or 2
  isAvailable: boolean; // true if occupancy < 2
  assignedStudents: Array<{
    barcode: string;
    firstname: string;
    surname: string;
  }>;
}

/**
 * Calculates aggregate stats for a list of cohort students
 */
function calculateCohortStats(students: ICohortDocument[]): CohortStats {
  const totalStudents = students.length;
  let activeStudents = 0;
  let certifiedStudents = 0;
  let removedStudents = 0;
  let totalAttendanceSum = 0;
  let studentsWithAttendance = 0;

  // Find max weeks recorded in this cohort to serve as benchmark
  let maxWeeks = 1;
  students.forEach((s) => {
    if (s.attendance && s.attendance.length > maxWeeks) {
      maxWeeks = s.attendance.length;
    }
  });

  students.forEach((student) => {
    if (student.isRemoved) {
      removedStudents++;
    } else if (student.active) {
      activeStudents++;
    }

    if (student.receivedCertificate) {
      certifiedStudents++;
    }

    const attendedWeeks = (student.attendance || []).filter((a) => a.attended).length;
    totalAttendanceSum += attendedWeeks;

    if (!student.isRemoved && student.active) {
      studentsWithAttendance++;
    }
  });

  const possibleAttendance = (studentsWithAttendance || totalStudents) * maxWeeks;
  const attendanceRate =
    possibleAttendance > 0 ? Math.round((totalAttendanceSum / possibleAttendance) * 100) : 0;

  return {
    totalStudents,
    activeStudents,
    certifiedStudents,
    removedStudents,
    attendanceRate: Math.min(100, Math.max(0, attendanceRate)),
    totalAttendanceRecords: totalAttendanceSum,
  };
}

function formatCohortDisplayName(cohortType: string): string {
  if (cohortType === 'outOfClass') return 'Out-of-Class';
  return cohortType
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/**
 * Fetches all cohort groups (registered + unregistered batches present in Cohort)
 * along with aggregate cross-cohort statistics using a single parallel query pair.
 */
export async function getCohortsOverviewData(): Promise<{
  cohorts: CohortGroupWithStats[];
  overallStats: OverallCohortStats;
}> {
  await connectDB();

  const [groups, allStudents] = await Promise.all([
    CohortGroup.find({}).sort({ order: 1, createdAt: 1 }).lean(),
    Cohort.find({}).lean(),
  ]);

  const studentsByType = new Map<string, ICohortDocument[]>();
  const rawTypeCasing = new Map<string, string>();
  const uniqueBarcodes = new Set<string>();

  for (const rawDoc of allStudents) {
    const doc = rawDoc as unknown as ICohortDocument;
    const rawType = (doc.cohortType || '').trim();
    const key = rawType.toLowerCase();
    if (!key) continue;

    if (!rawTypeCasing.has(key)) {
      rawTypeCasing.set(key, rawType);
    }

    const list = studentsByType.get(key) || [];
    list.push(doc);
    studentsByType.set(key, list);

    if (doc.barcode) {
      uniqueBarcodes.add(doc.barcode.trim());
    }
  }

  const seenKeys = new Set<string>();
  const enrichedGroups: CohortGroupWithStats[] = groups.map((group) => {
    const key = (group.cohortType || '').trim().toLowerCase();
    seenKeys.add(key);
    const students = studentsByType.get(key) || [];
    const stats = calculateCohortStats(students);

    return {
      _id: String(group._id),
      cohortType: group.cohortType,
      displayName: group.displayName || group.cohortType,
      description: group.description || '',
      active: group.active !== false,
      order: group.order || 100,
      createdBy: group.createdBy || '',
      updatedBy: group.updatedBy || '',
      createdAt: group.createdAt ? new Date(group.createdAt).toISOString() : new Date().toISOString(),
      updatedAt: group.updatedAt ? new Date(group.updatedAt).toISOString() : new Date().toISOString(),
      stats,
    };
  });

  // Include batches that have enrolled students in Cohort collection even if missing from CohortGroup
  for (const [key, students] of studentsByType.entries()) {
    if (seenKeys.has(key) || students.length === 0) continue;
    const rawType = rawTypeCasing.get(key) || key;
    const stats = calculateCohortStats(students);
    enrichedGroups.push({
      _id: rawType,
      cohortType: rawType,
      displayName: formatCohortDisplayName(rawType),
      description: 'Detected cohort batch roster',
      active: false,
      order: 200,
      createdBy: '',
      updatedBy: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stats,
    });
  }

  // Deterministic start-to-last cohort order: cohort-N numerically first, then explicit order, then natural cohortType
  const getCohortSortTuple = (g: CohortGroupWithStats): [number, number, string] => {
    const standardMatch = g.cohortType.trim().match(/^cohort-(\d+)$/i);
    if (standardMatch) {
      return [0, Number(standardMatch[1]), g.cohortType];
    }
    return [1, g.order ?? 100, g.cohortType];
  };

  enrichedGroups.sort((a, b) => {
    const [groupA, orderA, typeA] = getCohortSortTuple(a);
    const [groupB, orderB, typeB] = getCohortSortTuple(b);
    if (groupA !== groupB) return groupA - groupB;
    if (orderA !== orderB) return orderA - orderB;
    return typeA.localeCompare(typeB, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });

  const baseOverall = calculateCohortStats(allStudents as unknown as ICohortDocument[]);
  const activeCohorts = enrichedGroups.filter((g) => g.active).length;
  const cohortsWithStudents = enrichedGroups.filter((g) => g.stats.totalStudents > 0).length;

  // Compute average attendance across cohorts that have recorded attendance/students
  const cohortsWithAttendance = enrichedGroups.filter((g) => g.stats.totalStudents > 0);
  const avgAttendanceRate =
    cohortsWithAttendance.length > 0
      ? Math.round(
          cohortsWithAttendance.reduce((sum, g) => sum + g.stats.attendanceRate * g.stats.totalStudents, 0) /
            Math.max(1, cohortsWithAttendance.reduce((sum, g) => sum + g.stats.totalStudents, 0))
        )
      : baseOverall.attendanceRate;

  return {
    cohorts: enrichedGroups,
    overallStats: {
      totalEnrollments: allStudents.length,
      uniqueStudents: uniqueBarcodes.size > 0 ? uniqueBarcodes.size : allStudents.length,
      activeStudents: baseOverall.activeStudents,
      certifiedStudents: baseOverall.certifiedStudents,
      removedStudents: baseOverall.removedStudents,
      attendanceRate: Math.min(100, Math.max(0, avgAttendanceRate)),
      totalAttendanceRecords: baseOverall.totalAttendanceRecords,
      totalCohorts: enrichedGroups.length,
      activeCohorts,
      cohortsWithStudents,
    },
  };
}

/**
 * Get all cohort groups enriched with live statistics
 */
export async function getAllCohortGroups(): Promise<CohortGroupWithStats[]> {
  const { cohorts } = await getCohortsOverviewData();
  return cohorts;
}

/**
 * Get single cohort group metadata and statistics
 */
export async function getCohortGroupByType(cohortType: string): Promise<CohortGroupWithStats | null> {
  await connectDB();

  const trimmedType = cohortType.trim();
  const normalizedType = trimmedType.toLowerCase();
  const cohortTypeMatch =
    trimmedType !== normalizedType ? { $in: [trimmedType, normalizedType] } : normalizedType;
  const group = await CohortGroup.findOne({ cohortType: normalizedType }).lean();

  if (!group) {
    // If not in CohortGroup collection but students exist with this cohortType, synthesize group
    const students = await Cohort.find({ cohortType: cohortTypeMatch }).lean();
    if (students.length > 0) {
      const stats = calculateCohortStats(students as unknown as ICohortDocument[]);
      return {
        _id: trimmedType,
        cohortType: trimmedType,
        displayName: formatCohortDisplayName(trimmedType),
        description: 'Detected cohort batch roster',
        active: false,
        order: 200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stats,
      };
    }
    return null;
  }

  const students = await Cohort.find({ cohortType: cohortTypeMatch }).lean();
  const stats = calculateCohortStats(students as unknown as ICohortDocument[]);

  return {
    _id: String(group._id),
    cohortType: group.cohortType,
    displayName: group.displayName || group.cohortType,
    description: group.description || '',
    active: group.active !== false,
    order: group.order || 100,
    createdBy: group.createdBy || '',
    updatedBy: group.updatedBy || '',
    createdAt: group.createdAt ? new Date(group.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: group.updatedAt ? new Date(group.updatedAt).toISOString() : new Date().toISOString(),
    stats,
  };
}

/**
 * Create a new cohort group
 */
export async function createCohortGroup(data: {
  cohortType: string;
  displayName?: string;
  description?: string;
  active?: boolean;
  order?: number;
  createdBy?: string;
}): Promise<CohortGroupWithStats> {
  await connectDB();

  const normalizedType = data.cohortType.trim().toLowerCase().replace(/\s+/g, '-');
  if (!normalizedType) {
    throw new Error('Cohort type key identifier is required');
  }

  const existing = await CohortGroup.findOne({ cohortType: normalizedType });
  if (existing) {
    throw new Error(`Cohort with identifier "${normalizedType}" already exists`);
  }

  const newGroup = await CohortGroup.create({
    cohortType: normalizedType,
    displayName: data.displayName?.trim() || normalizedType,
    description: data.description?.trim() || '',
    active: data.active !== undefined ? data.active : true,
    order: typeof data.order === 'number' ? data.order : 100,
    createdBy: data.createdBy || '',
    updatedBy: data.createdBy || '',
  });

  return {
    _id: String(newGroup._id),
    cohortType: newGroup.cohortType,
    displayName: newGroup.displayName,
    description: newGroup.description,
    active: newGroup.active,
    order: newGroup.order,
    createdBy: newGroup.createdBy,
    updatedBy: newGroup.updatedBy,
    createdAt: newGroup.createdAt.toISOString(),
    updatedAt: newGroup.updatedAt.toISOString(),
    stats: {
      totalStudents: 0,
      activeStudents: 0,
      certifiedStudents: 0,
      removedStudents: 0,
      attendanceRate: 0,
      totalAttendanceRecords: 0,
    },
  };
}

/**
 * Update cohort group details
 */
export async function updateCohortGroup(
  cohortType: string,
  updateData: {
    displayName?: string;
    description?: string;
    active?: boolean;
    order?: number;
    updatedBy?: string;
  }
): Promise<CohortGroupWithStats | null> {
  await connectDB();

  const normalizedType = cohortType.trim().toLowerCase();
  const group = await CohortGroup.findOne({ cohortType: normalizedType });
  if (!group) {
    return null;
  }

  if (updateData.displayName !== undefined) group.displayName = updateData.displayName.trim();
  if (updateData.description !== undefined) group.description = updateData.description.trim();
  if (updateData.active !== undefined) group.active = updateData.active;
  if (updateData.order !== undefined) group.order = updateData.order;
  if (updateData.updatedBy) group.updatedBy = updateData.updatedBy;

  await group.save();
  return getCohortGroupByType(normalizedType);
}

/**
 * Get all students for a cohort with optional search, filtering, and pagination
 */
export async function getCohortStudents(
  cohortType: string,
  options?: {
    search?: string;
    filter?: 'all' | 'active' | 'certified' | 'removed';
    page?: number;
    limit?: number;
  }
): Promise<{
  students: EnrichedStudent[];
  laptopAllocations: LaptopAllocationSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  await connectDB();

  const trimmedType = cohortType.trim();
  const normalizedType = trimmedType.toLowerCase();
  const cohortTypeMatch =
    trimmedType !== normalizedType ? { $in: [trimmedType, normalizedType] } : normalizedType;
  const query: Record<string, unknown> = { cohortType: cohortTypeMatch };

  if (options?.filter === 'active') {
    query.active = true;
    query.isRemoved = false;
  } else if (options?.filter === 'certified') {
    query.receivedCertificate = true;
  } else if (options?.filter === 'removed') {
    query.isRemoved = true;
  }

  if (options?.search) {
    const s = options.search.trim();
    const regex = new RegExp(s, 'i');
    query.$or = [
      { barcode: regex },
      { firstname: regex },
      { surname: regex },
      { middlename: regex },
      { schoolClass: regex },
    ];
  }

  const page = Math.max(1, options?.page || 1);
  const limit = Math.max(1, Math.min(100, options?.limit || 50));
  const skip = (page - 1) * limit;

  const total = await Cohort.countDocuments(query);
  const rawStudents = await Cohort.find(query)
    .sort({ isRemoved: 1, receivedCertificate: -1, surname: 1, firstname: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Find max weeks in cohort for percentage calculations
  const allCohortStudents = await Cohort.find({ cohortType: cohortTypeMatch }, { attendance: 1 }).lean();
  let maxWeeks = 1;
  allCohortStudents.forEach((st) => {
    if (st.attendance && st.attendance.length > maxWeeks) {
      maxWeeks = st.attendance.length;
    }
  });

  // Group all active cohort students by laptop number (1..15) for pairing and occupancy
  const activeCohortStudents = await Cohort.find(
    { cohortType: cohortTypeMatch, isRemoved: false },
    { barcode: 1, firstname: 1, surname: 1, assignedLaptop: 1 }
  ).lean();

  const laptopStudentsMap = new Map<number, Array<{ barcode: string; firstname: string; surname: string }>>();
  for (let i = 1; i <= 15; i++) {
    laptopStudentsMap.set(i, []);
  }

  for (const s of activeCohortStudents) {
    if (s.assignedLaptop && s.assignedLaptop >= 1 && s.assignedLaptop <= 15) {
      laptopStudentsMap.get(s.assignedLaptop)?.push({
        barcode: s.barcode,
        firstname: s.firstname,
        surname: s.surname,
      });
    }
  }

  const laptopAllocations: LaptopAllocationSummary[] = [];
  for (let i = 1; i <= 15; i++) {
    const assigned = laptopStudentsMap.get(i) || [];
    laptopAllocations.push({
      laptopNumber: i,
      occupancy: assigned.length,
      isAvailable: assigned.length < 2,
      assignedStudents: assigned,
    });
  }

  const students: EnrichedStudent[] = rawStudents.map((st) => {
    const attendance = st.attendance || [];
    const attendedWeeks = attendance.filter((a) => a.attended).length;
    const totalPossibleWeeks = Math.max(attendance.length, maxWeeks);
    const attendancePercentage =
      totalPossibleWeeks > 0 ? Math.round((attendedWeeks / totalPossibleWeeks) * 100) : 0;

    const studentLaptop =
      st.assignedLaptop && st.assignedLaptop >= 1 && st.assignedLaptop <= 15
        ? st.assignedLaptop
        : null;
    let pairedStudentName: string | null = null;
    let laptopOccupancy = 0;

    if (studentLaptop) {
      const sharing = laptopStudentsMap.get(studentLaptop) || [];
      laptopOccupancy = sharing.length;
      const partner = sharing.find((ps) => ps.barcode !== st.barcode);
      if (partner) {
        pairedStudentName = `${partner.firstname} ${partner.surname}`;
      }
    }

    return {
      _id: String(st._id),
      barcode: st.barcode,
      firstname: st.firstname,
      surname: st.surname,
      middlename: st.middlename || '',
      schoolClass: st.schoolClass || '',
      cohortType: st.cohortType,
      receivedCertificate: st.receivedCertificate || false,
      active: st.active !== false,
      isRemoved: st.isRemoved || false,
      removedAt: st.removedAt ? new Date(st.removedAt).toISOString() : null,
      assignedLaptop: studentLaptop,
      pairedStudentName,
      laptopOccupancy,
      attendanceCount: attendedWeeks,
      totalPossibleWeeks,
      attendancePercentage: Math.min(100, Math.max(0, attendancePercentage)),
      attendance: attendance.map((att) => ({
        date: att.date ? new Date(att.date).toISOString() : undefined,
        week: att.week,
        attended: att.attended,
        markedBy: att.markedBy,
      })),
      createdAt: st.createdAt ? new Date(st.createdAt).toISOString() : new Date().toISOString(),
      updatedAt: st.updatedAt ? new Date(st.updatedAt).toISOString() : new Date().toISOString(),
    };
  });

  return {
    students,
    laptopAllocations,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/**
 * Enroll a patron as a student into a cohort
 */
export async function enrollStudent(
  cohortType: string,
  patronBarcodeOrId: string
): Promise<EnrichedStudent> {
  await connectDB();

  const normalizedType = cohortType.trim().toLowerCase();
  const barcodeQuery = patronBarcodeOrId.trim();

  // Find patron
  const patron = await Patron.findOne({
    $or: [{ barcode: barcodeQuery }, { _id: barcodeQuery.match(/^[0-9a-fA-F]{24}$/) ? barcodeQuery : null }],
  }).lean();

  if (!patron) {
    throw new Error(`No patron found with barcode or ID "${patronBarcodeOrId}"`);
  }

  // Check if student already enrolled in this cohort
  const existing = await Cohort.findOne({
    barcode: patron.barcode,
    cohortType: normalizedType,
  });

  if (existing) {
    if (!existing.isRemoved) {
      throw new Error(`Patron ${patron.firstname} ${patron.surname} (${patron.barcode}) is already enrolled in ${normalizedType}`);
    }
    // Re-enroll removed student
    existing.isRemoved = false;
    existing.active = true;
    existing.removedAt = undefined;
    await existing.save();

    return {
      _id: String(existing._id),
      barcode: existing.barcode,
      firstname: existing.firstname,
      surname: existing.surname,
      middlename: existing.middlename,
      schoolClass: existing.schoolClass,
      cohortType: existing.cohortType,
      receivedCertificate: existing.receivedCertificate,
      active: existing.active,
      isRemoved: existing.isRemoved,
      removedAt: null,
      assignedLaptop: existing.assignedLaptop || null,
      pairedStudentName: null,
      laptopOccupancy: 0,
      attendanceCount: existing.attendance?.filter((a) => a.attended).length || 0,
      totalPossibleWeeks: existing.attendance?.length || 0,
      attendancePercentage: 0,
      attendance: (existing.attendance || []).map((att) => ({
        date: att.date?.toISOString(),
        week: att.week,
        attended: att.attended,
        markedBy: att.markedBy,
      })),
      createdAt: existing.createdAt.toISOString(),
      updatedAt: existing.updatedAt.toISOString(),
    };
  }

  // Create new student enrollment
  const newStudent = await Cohort.create({
    barcode: patron.barcode,
    firstname: patron.firstname,
    surname: patron.surname,
    middlename: patron.middlename || '',
    schoolClass: patron.studentSchoolInfo?.currentClass || '',
    cohortType: normalizedType,
    receivedCertificate: false,
    active: true,
    isRemoved: false,
    attendance: [],
  });

  return {
    _id: String(newStudent._id),
    barcode: newStudent.barcode,
    firstname: newStudent.firstname,
    surname: newStudent.surname,
    middlename: newStudent.middlename,
    schoolClass: newStudent.schoolClass,
    cohortType: newStudent.cohortType,
    receivedCertificate: newStudent.receivedCertificate,
    active: newStudent.active,
    isRemoved: newStudent.isRemoved,
    removedAt: null,
    assignedLaptop: null,
    pairedStudentName: null,
    laptopOccupancy: 0,
    attendanceCount: 0,
    totalPossibleWeeks: 0,
    attendancePercentage: 0,
    attendance: [],
    createdAt: newStudent.createdAt.toISOString(),
    updatedAt: newStudent.updatedAt.toISOString(),
  };
}

/**
 * Update student status in cohort (certificate toggle, removal toggle, class update)
 */
export async function updateStudentStatus(
  cohortType: string,
  barcode: string,
  updates: {
    receivedCertificate?: boolean;
    isRemoved?: boolean;
    schoolClass?: string;
    assignedLaptop?: number | null;
  }
): Promise<EnrichedStudent | null> {
  await connectDB();

  const normalizedType = cohortType.trim().toLowerCase();
  const student = await Cohort.findOne({ cohortType: normalizedType, barcode });

  if (!student) {
    return null;
  }

  if (updates.receivedCertificate !== undefined) {
    student.receivedCertificate = updates.receivedCertificate;
  }

  if (updates.isRemoved !== undefined) {
    student.isRemoved = updates.isRemoved;
    if (updates.isRemoved) {
      student.active = false;
      student.removedAt = new Date();
      student.assignedLaptop = null; // Free up laptop if removed
    } else {
      student.active = true;
      student.removedAt = undefined;
    }
  }

  if (updates.schoolClass !== undefined) {
    student.schoolClass = updates.schoolClass.trim();
  }

  if (updates.assignedLaptop !== undefined) {
    if (updates.assignedLaptop === null || updates.assignedLaptop === 0) {
      student.assignedLaptop = null;
    } else {
      const laptopNum = Math.floor(Number(updates.assignedLaptop));
      if (isNaN(laptopNum) || laptopNum < 1 || laptopNum > 15) {
        throw new Error('Laptop number must be an integer between 1 and 15.');
      }

      // Enforce strict 2-student capacity constraint per laptop
      const existingOccupants = await Cohort.find({
        cohortType: normalizedType,
        assignedLaptop: laptopNum,
        barcode: { $ne: student.barcode },
        isRemoved: false,
      }, { firstname: 1, surname: 1 }).lean();

      if (existingOccupants.length >= 2) {
        const names = existingOccupants.map((s) => `${s.firstname} ${s.surname}`).join(', ');
        throw new Error(`Laptop ${laptopNum} is already at maximum capacity (2 students: ${names}). Please select an available laptop.`);
      }

      student.assignedLaptop = laptopNum;
    }
  }

  await student.save();

  const attendance = student.attendance || [];
  const attendedWeeks = attendance.filter((a) => a.attended).length;
  const totalPossibleWeeks = Math.max(1, attendance.length);
  const attendancePercentage = Math.round((attendedWeeks / totalPossibleWeeks) * 100);

  // Resolve partner pairing and occupancy
  let pairedStudentName: string | null = null;
  let laptopOccupancy = 0;
  const finalLaptop =
    student.assignedLaptop && student.assignedLaptop >= 1 && student.assignedLaptop <= 15
      ? student.assignedLaptop
      : null;

  if (finalLaptop && !student.isRemoved) {
    const peers = await Cohort.find(
      {
        cohortType: normalizedType,
        assignedLaptop: finalLaptop,
        isRemoved: false,
      },
      { barcode: 1, firstname: 1, surname: 1 }
    ).lean();
    laptopOccupancy = peers.length;
    const partner = peers.find((p) => p.barcode !== student.barcode);
    if (partner) {
      pairedStudentName = `${partner.firstname} ${partner.surname}`;
    }
  }

  return {
    _id: String(student._id),
    barcode: student.barcode,
    firstname: student.firstname,
    surname: student.surname,
    middlename: student.middlename,
    schoolClass: student.schoolClass,
    cohortType: student.cohortType,
    receivedCertificate: student.receivedCertificate,
    active: student.active,
    isRemoved: student.isRemoved,
    removedAt: student.removedAt ? student.removedAt.toISOString() : null,
    assignedLaptop: finalLaptop,
    pairedStudentName,
    laptopOccupancy,
    attendanceCount: attendedWeeks,
    totalPossibleWeeks,
    attendancePercentage,
    attendance: attendance.map((att) => ({
      date: att.date ? new Date(att.date).toISOString() : undefined,
      week: att.week,
      attended: att.attended,
      markedBy: att.markedBy,
    })),
    createdAt: student.createdAt.toISOString(),
    updatedAt: student.updatedAt.toISOString(),
  };
}

/**
 * Reconcile and record attendance for a student
 */
export async function addStudentAttendanceRecord(
  cohortType: string,
  barcode: string,
  record: { date: Date; week?: number; attended: boolean }
): Promise<boolean> {
  await connectDB();

  const student = await Cohort.findOne({ cohortType: cohortType.trim().toLowerCase(), barcode });
  if (!student) return false;

  student.attendance.push({
    date: record.date,
    week: record.week || student.attendance.length + 1,
    attended: record.attended,
  });

  await student.save();
  return true;
}

/**
 * Fetch raw student records for Google Sheets sync
 */
export async function getCohortStudentsForSync(cohortType: string): Promise<ICohortDocument[]> {
  await connectDB();
  const trimmedType = cohortType.trim();
  const normalizedType = trimmedType.toLowerCase();
  const cohortTypeMatch =
    trimmedType !== normalizedType ? { $in: [trimmedType, normalizedType] } : normalizedType;
  return Cohort.find({ cohortType: cohortTypeMatch })
    .sort({ isRemoved: 1, receivedCertificate: -1, surname: 1, firstname: 1 });
}

export interface MarkCohortAttendanceParams {
  cohortType: string;
  date?: string | Date;
  week?: number;
  records: Array<{
    barcode: string;
    attended?: boolean;
    week?: number;
  }>;
  markedBy: string;
}

export interface MarkCohortAttendanceResult {
  cohortType: string;
  date: string;
  week: number;
  totalSubmitted: number;
  markedCount: number;
  unmatchedCount: number;
  marked: Array<{
    barcode: string;
    name: string;
    week: number;
    attended: boolean;
    markedBy: string;
  }>;
  unmatched: Array<{
    barcode: string;
    reason: string;
  }>;
}

/**
 * Marks attendance for one or more students in a cohort batch for a given date/week.
 * Guaranteed zero patron gamification/leaderboard points awarded.
 */
export async function markCohortAttendanceBatch(
  params: MarkCohortAttendanceParams
): Promise<MarkCohortAttendanceResult> {
  await connectDB();

  const normalizedType = params.cohortType.trim().toLowerCase();
  const sessionDate = params.date ? new Date(params.date) : new Date();
  const dateKey = sessionDate.toISOString().slice(0, 10);

  // If week is not explicitly provided, find max week currently recorded in cohort or default to 1
  let sessionWeek = params.week;
  if (!sessionWeek || sessionWeek < 1) {
    const studentsWithAttendance = await Cohort.find(
      { cohortType: normalizedType },
      { attendance: 1 }
    ).lean();
    let maxWeek = 1;
    studentsWithAttendance.forEach((st) => {
      (st.attendance || []).forEach((att) => {
        if (att.week && att.week > maxWeek) {
          maxWeek = att.week;
        }
      });
    });
    sessionWeek = maxWeek;
  }

  const marked: MarkCohortAttendanceResult['marked'] = [];
  const unmatched: MarkCohortAttendanceResult['unmatched'] = [];

  for (const item of params.records) {
    const cleanBarcode = String(item.barcode || '').trim();
    if (!cleanBarcode) continue;

    const student = await Cohort.findOne({
      cohortType: normalizedType,
      barcode: cleanBarcode,
      isRemoved: false,
    });

    if (!student) {
      unmatched.push({
        barcode: cleanBarcode,
        reason: 'Student not found or removed from this cohort',
      });
      continue;
    }

    const itemWeek = item.week || sessionWeek;
    const isAttended = item.attended !== undefined ? Boolean(item.attended) : true;

    // Check if an attendance record exists for this week or exact date
    const existingIndex = (student.attendance || []).findIndex((att) => {
      if (itemWeek && att.week === itemWeek) return true;
      if (att.date && new Date(att.date).toISOString().slice(0, 10) === dateKey) return true;
      return false;
    });

    if (existingIndex >= 0) {
      student.attendance[existingIndex].attended = isAttended;
      student.attendance[existingIndex].date = sessionDate;
      student.attendance[existingIndex].week = itemWeek;
      student.attendance[existingIndex].markedBy = params.markedBy;
    } else {
      student.attendance.push({
        date: sessionDate,
        week: itemWeek,
        attended: isAttended,
        markedBy: params.markedBy,
      });
    }

    // Sort student attendance by week ascending
    student.attendance.sort((a, b) => (a.week || 0) - (b.week || 0));
    await student.save();

    marked.push({
      barcode: student.barcode,
      name: `${student.firstname} ${student.surname}`,
      week: itemWeek,
      attended: isAttended,
      markedBy: params.markedBy,
    });
  }

  return {
    cohortType: normalizedType,
    date: sessionDate.toISOString(),
    week: sessionWeek,
    totalSubmitted: params.records.length,
    markedCount: marked.length,
    unmatchedCount: unmatched.length,
    marked,
    unmatched,
  };
}

/**
 * Retrieves the session attendance status for all active students in a cohort on a given date or week.
 */
export async function getCohortSessionAttendance(
  cohortType: string,
  date?: string | Date,
  week?: number
): Promise<{
  cohortType: string;
  date?: string;
  week?: number;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  attendanceRate: number;
  students: Array<{
    barcode: string;
    firstname: string;
    surname: string;
    schoolClass: string;
    attended: boolean;
    markedBy?: string;
    week?: number;
    date?: string;
  }>;
}> {
  await connectDB();

  const normalizedType = cohortType.trim().toLowerCase();
  const students = await Cohort.find({
    cohortType: normalizedType,
    isRemoved: false,
  }).sort({ surname: 1, firstname: 1 });

  const dateKey = date ? new Date(date).toISOString().slice(0, 10) : undefined;

  let presentCount = 0;
  const studentRows = students.map((st) => {
    let matchedAtt = undefined;
    if (week !== undefined && week > 0) {
      matchedAtt = (st.attendance || []).find((a) => a.week === week);
    } else if (dateKey) {
      matchedAtt = (st.attendance || []).find(
        (a) => a.date && new Date(a.date).toISOString().slice(0, 10) === dateKey
      );
    } else {
      // Default to latest recorded attendance entry
      matchedAtt = (st.attendance || [])[st.attendance.length - 1];
    }

    const isAttended = Boolean(matchedAtt && matchedAtt.attended);
    if (isAttended) presentCount++;

    return {
      barcode: st.barcode,
      firstname: st.firstname,
      surname: st.surname,
      schoolClass: st.schoolClass || '',
      attended: isAttended,
      markedBy: matchedAtt?.markedBy || '',
      week: matchedAtt?.week,
      date: matchedAtt?.date ? new Date(matchedAtt.date).toISOString() : undefined,
    };
  });

  const total = studentRows.length;
  const absentCount = total - presentCount;
  const attendanceRate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  return {
    cohortType: normalizedType,
    date: date ? new Date(date).toISOString() : undefined,
    week,
    totalStudents: total,
    presentCount,
    absentCount,
    attendanceRate,
    students: studentRows,
  };
}
