'use client';

import * as React from 'react';
import { isMobileOrTabletClient } from '@/lib/device/detect';
import { DesktopWorkstationSplash } from './DesktopWorkstationSplash';

interface DesktopWorkstationGuardProps {
  allowMobileWebAccess: boolean;
  children: React.ReactNode;
}

export function DesktopWorkstationGuard({
  allowMobileWebAccess,
  children,
}: DesktopWorkstationGuardProps) {
  const [isRestrictedClient, setIsRestrictedClient] = React.useState<boolean>(false);
  const [mounted, setMounted] = React.useState<boolean>(false);

  React.useEffect(() => {
    setMounted(true);
    if (!allowMobileWebAccess) {
      const checkDevice = () => {
        setIsRestrictedClient(isMobileOrTabletClient());
      };

      checkDevice();
      window.addEventListener('resize', checkDevice);
      return () => window.removeEventListener('resize', checkDevice);
    } else {
      setIsRestrictedClient(false);
    }
  }, [allowMobileWebAccess]);

  if (!allowMobileWebAccess && mounted && isRestrictedClient) {
    return <DesktopWorkstationSplash />;
  }

  return <>{children}</>;
}

export default DesktopWorkstationGuard;
