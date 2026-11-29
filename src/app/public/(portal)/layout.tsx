import type { Metadata } from 'next';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import { dzfColors } from '@/theme/colors';

export const metadata: Metadata = {
  title: 'DZF Planning & Transparency Reports | DZF-ILAS',
  description:
    'Institutional statistics, legacy cohort archives, and operational transparency reports for Dzuels Educational Foundation.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'none',
      'max-snippet': -1,
    },
  },
};

export default function PublicPlanningLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: dzfColors.surfaces.canvas,
        '@media print': {
          bgcolor: '#ffffff',
          '& .no-print': {
            display: 'none !important',
          },
        },
      }}
    >
      <Box
        component="header"
        className="no-print"
        sx={{
          bgcolor: dzfColors.navy[950],
          color: '#ffffff',
          borderBottom: `3px solid ${dzfColors.gold[500]}`,
          py: 1.5,
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box
                component="img"
                src="/images/logo.png"
                alt="DZF Logo"
                sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: '#ffffff', p: 0.25 }}
              />
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.15 }}>
                  Dzuels Educational Foundation
                </Typography>
                <Typography variant="caption" sx={{ color: dzfColors.navy[200], display: 'block' }}>
                  DZF-ILAS Institutional Planning &amp; Transparency Portal
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
              <Chip
                size="small"
                label="Zero-Auth Planning View"
                sx={{
                  bgcolor: `${dzfColors.gold[500]}25`,
                  color: dzfColors.gold[200],
                  fontWeight: 700,
                  fontSize: '0.72rem',
                }}
              />
              <Link
                href="/public"
                style={{
                  color: '#dceaf3',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Portal Hub
              </Link>
              <Link
                href="/public/transcomm"
                style={{
                  color: '#dceaf3',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                TransComm Hub
              </Link>
              <Link
                href="/"
                style={{
                  color: '#bed8e9',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Home
              </Link>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Box component="main" sx={{ flex: 1, py: { xs: 2.5, md: 3.5 } }}>
        <Container maxWidth="xl">{children}</Container>
      </Box>

      <Box
        component="footer"
        className="no-print"
        sx={{
          borderTop: `1px solid ${dzfColors.surfaces.border}`,
          bgcolor: '#ffffff',
          py: 2,
          mt: 'auto',
        }}
      >
        <Container maxWidth="xl">
          <Typography variant="caption" color="text.secondary">
            Dzuels Educational Foundation - Zero-auth planning portal (PII redacted, search indexing disabled).
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
