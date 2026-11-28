import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getCohortsOverviewData, getCohortStudents, EnrichedStudent, LaptopAllocationSummary } from '@/lib/cohorts/service';
import { checkGoogleSheetsConnection } from '@/lib/cohorts/googleSheets';
import CohortClient from './CohortClient';

export const dynamic = 'force-dynamic';

export default async function CohortsPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect('/auth/login?from=/cohorts');
  }

  const [{ cohorts: cohortGroups, overallStats }, connectionStatus] = await Promise.all([
    getCohortsOverviewData(),
    checkGoogleSheetsConnection(),
  ]);

  // Find initial active cohort or default to the first group
  const defaultCohort =
    cohortGroups.find((g) => g.active && g.stats.totalStudents > 0) ||
    cohortGroups[0] ||
    null;

  let initialStudents: {
    students: EnrichedStudent[];
    laptopAllocations?: LaptopAllocationSummary[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } = {
    students: [],
    laptopAllocations: [],
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 1,
  };

  if (defaultCohort) {
    initialStudents = await getCohortStudents(defaultCohort.cohortType, { page: 1, limit: 50 });
  }

  return (
    <CohortClient
      user={user}
      initialCohorts={JSON.parse(JSON.stringify(cohortGroups))}
      initialOverallStats={JSON.parse(JSON.stringify(overallStats))}
      initialConnectionStatus={JSON.parse(JSON.stringify(connectionStatus))}
      initialSelectedCohortType={defaultCohort ? defaultCohort.cohortType : ''}
      initialStudents={JSON.parse(JSON.stringify(initialStudents))}
    />
  );
}
