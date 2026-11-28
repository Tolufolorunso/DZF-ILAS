import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getPublicPageConfigBySlug,
  getPublicPagePayload,
} from '@/lib/public/publicStatsService';
import type { PublicPageDefaultMode } from '@/models/PublicPageConfig';
import { PublicPageClient } from '@/components/public/PublicPageClient';

export const dynamic = 'force-dynamic';

interface PublicPageProps {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ mode?: string; year?: string }>;
}

export async function generateMetadata({ params }: PublicPageProps): Promise<Metadata> {
  const { page } = await params;
  const config = await getPublicPageConfigBySlug(page);

  if (!config || !config.enabled) {
    return {
      title: 'Planning Page Unavailable | DZF-ILAS',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: `${config.title} | DZF-ILAS`,
    description: config.subtitle || 'Dzuels Educational Foundation institutional planning report.',
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function PublicDynamicPlanningPage({
  params,
  searchParams,
}: PublicPageProps) {
  const { page } = await params;
  const query = await searchParams;

  const mode: PublicPageDefaultMode | undefined =
    query.mode === 'year' ? 'year' : query.mode === 'all_time' ? 'all_time' : undefined;

  let year: number | undefined;
  if (query.year && /^\d{4}$/.test(query.year)) {
    const parsed = Number(query.year);
    const maxYear = new Date().getFullYear() + 2;
    if (Number.isInteger(parsed) && parsed >= 2020 && parsed <= maxYear) {
      year = parsed;
    }
  }

  const payload = await getPublicPagePayload(page, { mode, year });
  if (!payload) {
    notFound();
  }

  return <PublicPageClient initialPayload={payload} />;
}
