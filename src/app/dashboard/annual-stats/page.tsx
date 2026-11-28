import { redirect } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import DZFButton from '@/components/ui/DZFButton';
import { AlertTriangleIcon } from '@/components/ui/DZFIcons';
import { getSessionUser } from '@/lib/auth/session';
import { getAnnualStats } from '@/lib/stats/annualStatsService';
import AnnualStatsClient from './AnnualStatsClient';

export const dynamic = 'force-dynamic';

export default async function AnnualStatsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/auth/login?from=/dashboard/annual-stats');
  }

  if (user.role !== 'admin') {
    return (
      <Box
        sx={{
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <Card
          sx={{
            maxWidth: 500,
            width: '100%',
            p: 4,
            textAlign: 'center',
            borderRadius: '20px',
            border: `1px solid ${dzfColors.maroon[500]}30`,
            boxShadow: '0 12px 32px rgba(111, 17, 17, 0.08)',
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '16px',
              bgcolor: `${dzfColors.maroon[500]}15`,
              color: dzfColors.maroon[700],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
            }}
          >
            <AlertTriangleIcon size={36} />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900], mb: 1 }}>
            Access Restricted
          </Typography>

          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
            Annual & Up-to-Date Performance Statistics are restricted strictly to Administrators
            (<code>admin</code>). Your current role is <strong>{user.role}</strong>.
          </Typography>

          <DZFButton href="/dashboard" variant="primary" fullWidth>
            Return to Staff Dashboard
          </DZFButton>
        </Card>
      </Box>
    );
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
