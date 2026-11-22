import * as React from 'react';
import { headers } from 'next/headers';
import { getSystemSettings } from '@/lib/admin/service';
import { isMobileOrTabletUserAgent } from '@/lib/device/detect';
import { DesktopWorkstationSplash } from '@/components/common/DesktopWorkstationSplash';
import { DesktopWorkstationGuard } from '@/components/common/DesktopWorkstationGuard';

export const metadata = {
  title: 'Staff Authentication | DZF-ILAS',
  description: 'Dzuels Integrated Library & Administrative System staff login and registration',
};

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSystemSettings();
  const allowMobile = Boolean(settings.allowMobileWebAccess);

  if (!allowMobile) {
    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    if (isMobileOrTabletUserAgent(userAgent)) {
      return <DesktopWorkstationSplash />;
    }
  }

  return (
    <DesktopWorkstationGuard allowMobileWebAccess={allowMobile}>
      {children}
    </DesktopWorkstationGuard>
  );
}
