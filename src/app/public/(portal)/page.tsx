import type { Metadata } from 'next';
import { listPublicPageConfigs } from '@/lib/public/publicStatsService';
import {
  PublicPortalIndexClient,
  PublicPortalPageSummary,
} from '@/components/public/PublicPortalIndexClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Public Portal Directory | Dzuels Educational Foundation',
  description:
    'Zero-authentication public portal directory for TransComm articles, certificate verification, competition scoreboards, and institutional planning reports.',
};

export default async function PublicPortalDirectoryPage() {
  const configs = await listPublicPageConfigs();
  const enabledPages: PublicPortalPageSummary[] = configs
    .filter((c) => c.enabled)
    .map((c) => ({
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      isBuiltIn: c.isBuiltIn,
      defaultMode: c.defaultMode,
      defaultYear: c.defaultYear,
    }));

  return <PublicPortalIndexClient pages={enabledPages} />;
}
