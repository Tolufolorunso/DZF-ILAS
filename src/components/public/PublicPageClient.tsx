'use client';

import * as React from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import {
  ClockIcon,
  LayersIcon,
  PrinterIcon,
  RefreshIcon,
} from '@/components/ui/DZFIcons';
import type { PublicPagePayloadDTO } from '@/lib/public/publicStatsService';
import type { PublicPageDefaultMode } from '@/models/PublicPageConfig';
import {
  EmptySectionNotice,
  PublicKpiTile,
  PublicSectionCard,
} from './PublicSharedUi';
import { PublicPatronsSection } from './PublicPatronsSection';
import {
  PublicCohortsSection,
  PublicWeeklyLiteracySection,
} from './PublicCohortsAndLiteracySections';
import { PublicDomainSections } from './PublicDomainSections';

interface PublicPageClientProps {
  initialPayload: PublicPagePayloadDTO;
}

export function PublicPageClient({ initialPayload }: PublicPageClientProps) {
  const [payload, setPayload] = React.useState<PublicPagePayloadDTO>(initialPayload);
  const [viewMode, setViewMode] = React.useState<'summary' | 'full'>(
    initialPayload.config.layoutMode === 'summary' ? 'summary' : 'full'
  );
  const [loadingPeriod, setLoadingPeriod] = React.useState(false);
  const [periodError, setPeriodError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPayload(initialPayload);
    setViewMode(initialPayload.config.layoutMode === 'summary' ? 'summary' : 'full');
  }, [initialPayload]);

  const { config, meta, wholeAppTotals } = payload;
  const isSummaryOnly = config.layoutMode === 'summary' || (config.layoutMode === 'both' && viewMode === 'summary');

  const fetchPeriod = async (nextMode: PublicPageDefaultMode, nextYear: number) => {
    setLoadingPeriod(true);
    setPeriodError(null);
    try {
      const params = new URLSearchParams({
        mode: nextMode,
        year: String(nextYear),
      });
      const res = await fetch(
        `/api/public/pages/${encodeURIComponent(config.slug)}?${params.toString()}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data.success || !data.payload) {
        throw new Error(data.error || 'Unable to load statistics for the selected period.');
      }
      setPayload(data.payload);
    } catch (err) {
      setPeriodError(
        err instanceof Error ? err.message : 'Unable to refresh public page statistics.'
      );
    } finally {
      setLoadingPeriod(false);
    }
  };

  const formattedAsOf = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(meta.asOfDate));
    } catch {
      return meta.asOfDate;
    }
  }, [meta.asOfDate]);

  const hasAnySection = Boolean(
    wholeAppTotals ||
      payload.patronsSection ||
      payload.cohortsSection ||
      payload.weeklyLiteracySection ||
      payload.catalogAndInventorySection ||
      payload.circulationSection ||
      payload.summariesAndTopReadersSection ||
      payload.certificatesAndCompetitionsSection ||
      payload.transcommAndEventsSection ||
      payload.staffAndGovernanceSection
  );

  return (
    <Stack spacing={3}>
      {/* Hero Banner */}
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${dzfColors.navy[950]} 0%, ${dzfColors.navy[700]} 65%, ${dzfColors.maroon[900]} 100%)`,
          color: '#ffffff',
          boxShadow: '0 8px 28px rgba(11, 29, 46, 0.14)',
        }}
      >
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2.5}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', lg: 'flex-end' } }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Stack
              direction="row"
              spacing={1}
              className="no-print"
              sx={{ flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}
            >
              <Button
                component={Link}
                href="/public/stats"
                size="small"
                variant={config.slug === 'stats' ? 'contained' : 'outlined'}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '8px',
                  ...(config.slug === 'stats'
                    ? { bgcolor: dzfColors.gold[500], color: dzfColors.navy[950], '&:hover': { bgcolor: dzfColors.gold[400] } }
                    : { color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }),
                }}
              >
                100% App Stats
              </Button>
              <Button
                component={Link}
                href="/public/legacy-cohorts"
                size="small"
                variant={config.slug === 'legacy-cohorts' ? 'contained' : 'outlined'}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '8px',
                  ...(config.slug === 'legacy-cohorts'
                    ? { bgcolor: dzfColors.gold[500], color: dzfColors.navy[950], '&:hover': { bgcolor: dzfColors.gold[400] } }
                    : { color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }),
                }}
              >
                Legacy Cohorts Archive
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
              <LayersIcon size={20} color={dzfColors.gold[400]} />
              <Typography variant="caption" sx={{ color: dzfColors.gold[200], fontWeight: 700, letterSpacing: '0.06em' }}>
                /public/{config.slug}
              </Typography>
            </Stack>

            <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.45rem', md: '1.95rem' }, mb: 0.75 }}>
              {config.title}
            </Typography>
            {config.subtitle && (
              <Typography variant="body2" sx={{ color: '#dbeafe', lineHeight: 1.55, mb: 1.5 }}>
                {config.subtitle}
              </Typography>
            )}

            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
              <Chip
                size="small"
                label={meta.periodLabel}
                sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#ffffff', fontWeight: 700 }}
              />
              <Chip
                size="small"
                icon={<ClockIcon size={14} color="#fde68a" />}
                label={`Data as of: ${formattedAsOf}`}
                sx={{ bgcolor: 'rgba(204, 163, 73, 0.2)', color: '#fef3c7', fontWeight: 600 }}
              />
            </Stack>
          </Box>

          {/* Visitor Controls */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            className="no-print"
            sx={{ alignItems: { xs: 'stretch', sm: 'center' }, flexWrap: 'wrap', width: { xs: '100%', lg: 'auto' } }}
          >
            {config.allowVisitorPeriodSwitch && (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={meta.effectiveMode}
                  disabled={loadingPeriod}
                  onChange={(_, val: PublicPageDefaultMode | null) => {
                    if (val) {
                      void fetchPeriod(val, meta.effectiveYear);
                    }
                  }}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.1)',
                    '& .MuiToggleButton-root': {
                      color: '#e2e8f0',
                      borderColor: 'rgba(255,255,255,0.25)',
                      textTransform: 'none',
                      fontWeight: 700,
                      px: 1.5,
                      '&.Mui-selected': {
                        bgcolor: '#ffffff',
                        color: dzfColors.navy[950],
                        '&:hover': { bgcolor: '#f8fafc' },
                      },
                    },
                  }}
                >
                  <ToggleButton value="all_time">All-Time</ToggleButton>
                  <ToggleButton value="year">Year</ToggleButton>
                </ToggleButtonGroup>

                {meta.effectiveMode === 'year' && (
                  <FormControl size="small" sx={{ minWidth: 100 }}>
                    <InputLabel sx={{ color: '#e2e8f0' }}>Year</InputLabel>
                    <Select
                      label="Year"
                      value={meta.effectiveYear}
                      disabled={loadingPeriod}
                      onChange={(e) => void fetchPeriod('year', Number(e.target.value))}
                      sx={{
                        color: '#ffffff',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                        '& .MuiSvgIcon-root': { color: '#ffffff' },
                      }}
                    >
                      {meta.availableYears.map((y) => (
                        <MenuItem key={y} value={y}>
                          {y}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Stack>
            )}

            {config.layoutMode === 'both' && (
              <ToggleButtonGroup
                size="small"
                exclusive
                value={viewMode}
                onChange={(_, val: 'summary' | 'full' | null) => {
                  if (val) setViewMode(val);
                }}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '& .MuiToggleButton-root': {
                    color: '#e2e8f0',
                    borderColor: 'rgba(255,255,255,0.25)',
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 1.5,
                    '&.Mui-selected': {
                      bgcolor: dzfColors.gold[500],
                      color: dzfColors.navy[950],
                      '&:hover': { bgcolor: dzfColors.gold[400] },
                    },
                  },
                }}
              >
                <ToggleButton value="summary">Summary</ToggleButton>
                <ToggleButton value="full">Full View</ToggleButton>
              </ToggleButtonGroup>
            )}

            <Button
              size="small"
              variant="outlined"
              startIcon={loadingPeriod ? <CircularProgress size={14} color="inherit" /> : <RefreshIcon size={15} />}
              disabled={loadingPeriod}
              onClick={() => void fetchPeriod(meta.effectiveMode, meta.effectiveYear)}
              sx={{
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.35)',
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Refresh
            </Button>

            <Button
              size="small"
              variant="contained"
              startIcon={<PrinterIcon size={15} />}
              onClick={() => window.print()}
              sx={{
                bgcolor: '#ffffff',
                color: dzfColors.navy[950],
                textTransform: 'none',
                fontWeight: 700,
                '&:hover': { bgcolor: '#f1f5f9' },
              }}
            >
              Print Report
            </Button>
          </Stack>
        </Stack>
      </Box>

      {periodError && (
        <Alert severity="error" onClose={() => setPeriodError(null)} sx={{ borderRadius: '12px' }}>
          {periodError}
        </Alert>
      )}

      {!hasAnySection && (
        <EmptySectionNotice message="No report sections or display modes are enabled for this public page." />
      )}

      {/* 100% App Totals (25-Collection Database Snapshot) */}
      {wholeAppTotals && (
        <PublicSectionCard
          title="100% Database Transparency Snapshot (All 25 Collections)"
          subtitle="Includes raw active, inactive, soft-deleted, removed, revoked, undone, archived, and legacy collection totals"
        >
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Patrons (Raw Total)"
                value={wholeAppTotals.patronsRawTotal}
                helper={`${wholeAppTotals.patronsActive} active, ${wholeAppTotals.patronsInactive} inactive, ${wholeAppTotals.patronsDeleted} deleted`}
                tone="navy"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Cohort Enrollments (Raw)"
                value={wholeAppTotals.cohortEnrollmentsRawTotal}
                helper={`${wholeAppTotals.cohortActiveStudents} active, ${wholeAppTotals.cohortInactiveStudents} inactive, ${wholeAppTotals.cohortRemovedStudents} removed`}
                tone="maroon"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Legacy Batches & ITD"
                value={wholeAppTotals.legacyUnregisteredBatchesCount}
                helper={`${wholeAppTotals.legacyItdRegistrationsCount} itdregistrations, ${wholeAppTotals.legacyRegistrationsCollectionCount} registrations`}
                tone="gold"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Catalog & Inventory"
                value={wholeAppTotals.catalogTitlesTotal}
                helper={`${wholeAppTotals.catalogCopiesTotal} copies, ${wholeAppTotals.inventoryUnitsTotal} inventory units`}
                tone="green"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Loans & Holds"
                value={wholeAppTotals.libraryLoansTotal}
                helper={`${wholeAppTotals.holdsTotal} holds, ${wholeAppTotals.libraryBranchDocsCount} branch docs`}
                tone="navy"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Attendance (Scanner + Cohort)"
                value={wholeAppTotals.attendanceScannerTotal + wholeAppTotals.cohortAttendanceMarksPresent}
                helper={`${wholeAppTotals.attendanceScannerTotal} scans, ${wholeAppTotals.cohortAttendanceMarksPresent} present / ${wholeAppTotals.cohortAttendanceMarksAbsent} absent`}
                tone="green"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Summaries, Certs & Comps"
                value={wholeAppTotals.bookSummariesTotal + wholeAppTotals.certificatesTotal + wholeAppTotals.competitionsTotal}
                helper={`${wholeAppTotals.bookSummariesTotal} summaries, ${wholeAppTotals.certificatesTotal} certs (${wholeAppTotals.certificatesRevoked} revoked), ${wholeAppTotals.competitionsTotal} comps`}
                tone="gold"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <PublicKpiTile
                label="Governance, Staff & Logs"
                value={wholeAppTotals.auditLogsTotal}
                helper={`${wholeAppTotals.staffUsersTotal} staff, ${wholeAppTotals.tasksTotal} tasks (${wholeAppTotals.tasksArchived} archived), ${wholeAppTotals.dailyActionsTotal} daily (${wholeAppTotals.dailyActionsUndone} undone)`}
                tone="slate"
              />
            </Grid>
          </Grid>
        </PublicSectionCard>
      )}

      {payload.patronsSection && (
        <PublicPatronsSection
          section={payload.patronsSection}
          showIndividualRecords={config.showIndividualRecords}
          showActiveTable={config.sections.patrons}
          showHiddenTable={config.sections.hiddenPatrons}
          isSummaryOnly={isSummaryOnly}
        />
      )}

      {payload.cohortsSection && (
        <PublicCohortsSection
          section={payload.cohortsSection}
          isLegacyPage={config.slug === 'legacy-cohorts'}
          showIndividualRecords={config.showIndividualRecords}
          showCohortsTable={config.sections.cohorts}
          showRemovedTable={config.sections.removedCohortStudents}
          showLegacyTable={config.sections.legacyCohorts}
          includeLegacyItd={config.hiddenRecordFlags.includeLegacyItdRegistrations}
          isSummaryOnly={isSummaryOnly}
        />
      )}

      {payload.weeklyLiteracySection && (
        <PublicWeeklyLiteracySection
          section={payload.weeklyLiteracySection}
          showIndividualRecords={config.showIndividualRecords}
          isSummaryOnly={isSummaryOnly}
        />
      )}

      <PublicDomainSections payload={payload} isSummaryOnly={isSummaryOnly} />
    </Stack>
  );
}
