'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import {
  AwardIcon,
  BookIcon,
  ExternalLinkIcon,
  LayersIcon,
  SearchIcon,
  TrophyIcon,
} from '@/components/ui/DZFIcons';

export interface PublicPortalPageSummary {
  slug: string;
  title: string;
  subtitle: string;
  isBuiltIn: boolean;
  defaultMode: 'all_time' | 'year';
  defaultYear: number;
}

interface PublicPortalIndexClientProps {
  pages: PublicPortalPageSummary[];
}

export function PublicPortalIndexClient({ pages }: PublicPortalIndexClientProps) {
  const router = useRouter();
  const [certCode, setCertCode] = React.useState('');

  const handleCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certCode.trim();
    if (!cleaned) return;
    router.push(`/public/certificates/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <Box sx={{ py: 1 }}>
      {/* Hero Banner */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 3,
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${dzfColors.navy[950]} 0%, ${dzfColors.navy[900]} 70%, ${dzfColors.maroon[900]} 100%)`,
          color: '#ffffff',
          boxShadow: '0 8px 28px rgba(11, 29, 46, 0.14)',
        }}
      >
        <Typography
          variant="overline"
          sx={{ color: dzfColors.gold[400], fontWeight: 800, letterSpacing: '0.12em' }}
        >
          DZUELS EDUCATIONAL FOUNDATION
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>
          Public Knowledge, Verification &amp; Planning Portal
        </Typography>
        <Typography variant="body2" sx={{ color: dzfColors.navy[100], maxWidth: 760, lineHeight: 1.6 }}>
          Direct zero-authentication access to published leadership articles, official credential
          verification, live competition standings, and Admin-approved foundation planning reports.
        </Typography>
      </Card>

      {/* Public Services Section */}
      <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900], mb: 1.5 }}>
        Public Resources &amp; Live Services
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              p: 2.5,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRadius: '14px',
              border: `1px solid ${dzfColors.surfaces.border}`,
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                <BookIcon size={20} color={dzfColors.maroon[700]} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                  TransComm Knowledge Hub
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                DRNICER leadership essays, character building guides, and educational articles.
              </Typography>
            </Box>
            <Button
              component={Link}
              href="/public/transcomm"
              variant="contained"
              endIcon={<ExternalLinkIcon size={15} />}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: '10px',
                bgcolor: dzfColors.maroon[800],
                '&:hover': { bgcolor: dzfColors.maroon[900] },
              }}
            >
              Open TransComm Articles
            </Button>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              p: 2.5,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRadius: '14px',
              border: `1px solid ${dzfColors.surfaces.border}`,
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                <TrophyIcon size={20} color={dzfColors.gold[700]} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                  Reading Competition Results
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Live public standings and category podium rankings across Primary, JSS, and SS tiers.
              </Typography>
            </Box>
            <Button
              component={Link}
              href="/public/competitions/reading/result"
              variant="outlined"
              endIcon={<ExternalLinkIcon size={15} />}
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}
            >
              View Live Scoreboard
            </Button>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              p: 2.5,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRadius: '14px',
              border: `1px solid ${dzfColors.surfaces.border}`,
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                <AwardIcon size={20} color={dzfColors.navy[700]} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                  Verify a Certificate
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Enter an official certificate code to verify digital literacy or competition awards.
              </Typography>
            </Box>
            <Box component="form" onSubmit={handleCertSubmit} sx={{ display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. DZF-2026-..."
                value={certCode}
                onChange={(e) => setCertCode(e.target.value)}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!certCode.trim()}
                startIcon={<SearchIcon size={15} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '10px',
                  bgcolor: dzfColors.navy[700],
                  flexShrink: 0,
                }}
              >
                Verify
              </Button>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Admin-Configured Planning & Transparency Reports */}
      <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900], mb: 1.5 }}>
        Institutional Planning &amp; Transparency Reports
      </Typography>
      {pages.length === 0 ? (
        <Card
          sx={{
            p: 3,
            borderRadius: '14px',
            border: `1px solid ${dzfColors.surfaces.border}`,
            textAlign: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No public planning reports are currently published. Administrators can enable reports in
            /dashboard/admin.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {pages.map((p) => (
            <Grid size={{ xs: 12, md: 6 }} key={p.slug}>
              <Card
                sx={{
                  p: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '14px',
                  border: `1px solid ${dzfColors.surfaces.border}`,
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 0.75 }}>
                    <LayersIcon size={18} color={dzfColors.navy[700]} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                      {p.title}
                    </Typography>
                    <Chip
                      size="small"
                      label={p.isBuiltIn ? 'Core Report' : 'Custom Page'}
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {p.subtitle || 'PII-redacted foundation performance and cohort reporting view.'}
                  </Typography>
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', color: dzfColors.navy[700] }}>
                    /public/{p.slug} | Default:{' '}
                    {p.defaultMode === 'all_time' ? 'All-Time' : `Year ${p.defaultYear}`}
                  </Typography>
                </Box>

                <Box sx={{ mt: 2 }}>
                  <Button
                    component={Link}
                    href={`/public/${p.slug}`}
                    variant="contained"
                    endIcon={<ExternalLinkIcon size={15} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      borderRadius: '10px',
                      bgcolor: dzfColors.navy[700],
                      '&:hover': { bgcolor: dzfColors.navy[900] },
                    }}
                  >
                    Open Report
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default PublicPortalIndexClient;
