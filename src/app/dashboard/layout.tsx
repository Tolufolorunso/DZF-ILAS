import * as React from 'react';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { getSessionUser } from '@/lib/auth/session';
import { getSystemSettings } from '@/lib/admin/service';
import { isMobileOrTabletUserAgent } from '@/lib/device/detect';
import { DesktopWorkstationSplash } from '@/components/common/DesktopWorkstationSplash';
import { DesktopWorkstationGuard } from '@/components/common/DesktopWorkstationGuard';
import { AppShell } from '@/components/layout/AppShell';

export const metadata = {
  title: 'Staff Dashboard | DZF-ILAS',
  description: 'Dzuels Integrated Library & Administrative System central workspace',
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect('/auth/login?redirect=/dashboard');
  }

  // Check institutional workstation device policy
  const settings = await getSystemSettings();
  const allowMobile = Boolean(settings.allowMobileWebAccess);

  if (!allowMobile) {
    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    if (isMobileOrTabletUserAgent(userAgent)) {
      return <DesktopWorkstationSplash />;
    }
  }

  const formattedRole = user.role
    ? user.role
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Librarian';

  return (
    <DesktopWorkstationGuard allowMobileWebAccess={allowMobile}>
      <AppShell
        user={user}
        staffName={user.name || user.username}
        staffRole={formattedRole}
      >
        {children}
      </AppShell>
    </DesktopWorkstationGuard>
  );
}
