import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getAnnualStats } from '@/lib/stats/annualStatsService';
import AnnualStatsClient from './AnnualStatsClient';

export const dynamic = 'force-dynamic';

export default async function AnnualStatsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/auth/login?from=/dashboard/annual-stats');
  }

  const currentYear = new Date().getFullYear();
  const initialReport = await getAnnualStats({
    mode: 'year',
    year: currentYear,
  });

  return (
    <AnnualStatsClient
      user={user}
      initialReport={JSON.parse(JSON.stringify(initialReport))}
    />
  );
}
