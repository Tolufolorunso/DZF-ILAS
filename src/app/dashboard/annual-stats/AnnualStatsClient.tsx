'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { dzfColors } from '@/theme/colors';
import type { ITokenPayload } from '@/lib/auth/jwt';
import type {
  AnnualPeriodMode,
  AnnualStatsReportDTO,
  PeriodDeltaMetric,
} from '@/lib/stats/annualStatsService';
import { DZFStatCard } from '@/components/ui/DZFStatCard';
import { DZFButton } from '@/components/ui/DZFButton';
import { DZFBadge } from '@/components/ui/DZFBadge';
import {
  AwardIcon,
  BarcodeIcon,
  BookIcon,
  CalendarIcon,
  ClockIcon,
  DownloadIcon,
  PrinterIcon,
  RefreshIcon,
  SearchIcon,
  TrophyIcon,
  UsersIcon,
} from '@/components/ui/DZFIcons';
import {
  AnnualStatsPrintDialog,
  ReportDetailLevel,
} from '@/components/stats/AnnualStatsPrintDialog';

interface AnnualStatsClientProps {
  user: ITokenPayload;
  initialReport: AnnualStatsReportDTO;
}

function formatDeltaBadge(metric: PeriodDeltaMetric, prevLabel: string): {
  value: string;
  positive?: boolean;
  neutral?: boolean;
} {
  const sign = metric.delta > 0 ? '+' : '';
  const pctText =
    metric.deltaPercent !== null ? ` (${metric.deltaPercent > 0 ? '+' : ''}${metric.deltaPercent}%)` : '';
  return {
    value: `${sign}${metric.delta.toLocaleString()}${pctText} vs ${prevLabel}`,
    positive: metric.delta > 0,
    neutral: metric.delta === 0,
  };
}

function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      sx={{
        p: 2.5,
        borderRadius: '14px',
        border: `1px solid ${dzfColors.surfaces.border}`,
        boxShadow: '0 2px 10px rgba(23, 50, 77, 0.05)',
        height: '100%',
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {children}
    </Card>
  );
}

function PerformanceMeter({
  label,
  percent,
  detail,
  color = dzfColors.navy[700],
}: {
  label: string;
  percent: number;
  detail: string;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <Box
      sx={{
        p: 1.75,
        borderRadius: '10px',
        backgroundColor: dzfColors.surfaces.canvas,
        border: `1px solid ${dzfColors.surfaces.border}`,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.75 }}>
        <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
          {label}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 800, color }}>
          {percent}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={clamped}
        sx={{
          height: 7,
          borderRadius: 4,
          mb: 0.75,
          backgroundColor: '#e2e8f0',
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
            borderRadius: 4,
          },
        }}
      />
      <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
        {detail}
      </Typography>
    </Box>
  );
}

export default function AnnualStatsClient({ user, initialReport }: AnnualStatsClientProps) {
  const [report, setReport] = React.useState<AnnualStatsReportDTO>(initialReport);
  const [mode, setMode] = React.useState<AnnualPeriodMode>(initialReport.meta.mode);
  const [selectedYear, setSelectedYear] = React.useState<number>(initialReport.meta.year);
  const [viewMode, setViewMode] = React.useState<ReportDetailLevel>('summary');
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [printOpen, setPrintOpen] = React.useState<boolean>(false);
  const [weeklyProgramFilter, setWeeklyProgramFilter] = React.useState<string>('all');
  const [studentAttSearch, setStudentAttSearch] = React.useState<string>('');
  const [studentAttFilter, setStudentAttFilter] = React.useState<'all' | 'literacy' | 'library'>('all');

  const loadReport = React.useCallback(async (nextMode: AnnualPeriodMode, nextYear: number) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        mode: nextMode,
        year: String(nextYear),
      });
      const res = await fetch(`/api/stats/annual?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success || !data.report) {
        throw new Error(data.error || 'Failed to load performance statistics.');
      }
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch report data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleModeChange = (_e: React.MouseEvent<HTMLElement>, next: AnnualPeriodMode | null) => {
    if (!next) return;
    setMode(next);
    loadReport(next, selectedYear);
  };

  const handleYearChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextYear = Number(event.target.value);
    setSelectedYear(nextYear);
    setMode('year');
    loadReport('year', nextYear);
  };

  const handleExportCsv = () => {
    const lines: string[] = [];
    lines.push(['Section', 'Metric', 'Value', 'Notes'].map(escapeCsvCell).join(','));
    lines.push(
      ['Period', 'Report Scope', report.meta.periodLabel, `As of ${report.meta.asOfDate}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Performance', 'On-Time Return Rate (%)', report.performance.onTimeReturnRate, `${report.circulation.onTimeReturns}/${report.circulation.returnsProcessed} returned`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Performance', 'Book Summary Approval Rate (%)', report.performance.summaryApprovalRate, `${report.summaries.approved}/${report.summaries.submitted} submitted`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Performance', 'Active Patron Engagement Rate (%)', report.performance.patronEngagementRate, 'Unique active readers/visitors vs active patrons']
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Performance', 'Cohort Certification Rate (%)', report.performance.cohortCertificationRate, `${report.cohortsAndCertificates.cumulativeCertifiedStudents}/${report.cohortsAndCertificates.cumulativeEnrolled} enrolled`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Performance', 'Staff Task Completion Rate (%)', report.performance.taskCompletionRate, `${report.operations.tasksCompletedInPeriod} completed`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Patrons', 'New Registrations', report.patrons.newRegistrations, `Cumulative: ${report.patrons.cumulativeTotalAtCutoff}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Catalog', 'Books Added in Period', report.catalogAndInventory.titlesAddedInPeriod, `Cumulative Titles: ${report.catalogAndInventory.cumulativeTitles}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Circulation', 'Loans Issued', report.circulation.totalCheckouts, `Unique Titles Borrowed: ${report.circulation.uniqueBooksBorrowed}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Attendance', 'Scanner Check-ins', report.attendance.totalCheckIns, `Literacy: ${report.attendance.literacyCheckIns}, Cohort Present: ${report.attendance.cohortSessionAttendance.presentMarksInPeriod}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Literacy Attendance', 'Combined Literacy & Cohort Marks', report.attendance.literacySummary.combinedLiteracyAttendance, `Unique Students: ${report.attendance.literacySummary.combinedUniqueLiteracyStudents}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Competitions', 'Competition Entries', report.competitions.entriesInPeriod, `Teacher Verified: ${report.competitions.teacherVerifiedCount}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['Certificates', 'Certificates Issued', report.cohortsAndCertificates.certificatesIssuedInPeriod, `Cumulative Non-Revoked: ${report.cohortsAndCertificates.certificatesCumulativeNonRevoked}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push(
      ['TransComm & Events', 'Events Held in Period', report.transcommAndEvents.eventsInPeriod, `Articles Published: ${report.transcommAndEvents.articlesPublishedInPeriod}`]
        .map(escapeCsvCell)
        .join(',')
    );
    lines.push('');
    lines.push(
      ['Month', 'New Patrons', 'Books Added', 'Loans Issued', 'Unique Books', 'Returns', 'Attendance Check-ins', 'Cohort Present Marks', 'Summaries Approved', 'Events']
        .map(escapeCsvCell)
        .join(',')
    );
    for (const m of report.monthlyBreakdown) {
      lines.push(
        [
          m.label,
          m.newPatrons,
          m.booksAdded,
          m.checkouts,
          m.uniqueBooks,
          m.returns,
          m.attendanceCheckIns,
          m.cohortAttendanceMarks,
          m.summariesApproved,
          m.eventsHeld,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    lines.push('');
    lines.push(
      ['Cohort Batch', 'Unique Students Present', 'Present Marks', 'Absent Marks', 'Total Marks', 'Attendance Rate (%)']
        .map(escapeCsvCell)
        .join(',')
    );
    for (const cb of report.attendance.cohortBatchBreakdown) {
      lines.push(
        [
          cb.displayName,
          cb.uniqueStudentsPresent,
          cb.presentMarks,
          cb.absentMarks,
          cb.totalMarks,
          cb.attendanceRate,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    lines.push('');
    lines.push(
      ['Student Grade/Class', 'Unique Students', 'Literacy Scans', 'Cohort Present', 'Library Visits', 'Other Sessions', 'Total Attended']
        .map(escapeCsvCell)
        .join(',')
    );
    for (const gr of report.attendance.byStudentClassGrade) {
      lines.push(
        [
          gr.classGrade,
          gr.uniqueStudents,
          gr.literacyCheckIns,
          gr.cohortPresentMarks,
          gr.libraryVisits,
          gr.otherSessions,
          gr.totalAttended,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    lines.push('');
    lines.push(
      ['Week', 'Date', 'Program / Cohort Batch', 'Source', 'Present', 'Absent', 'Total Marked', 'Attendance Rate (%)']
        .map(escapeCsvCell)
        .join(',')
    );
    for (const wk of report.attendance.weeklyClasses) {
      lines.push(
        [
          wk.weekLabel,
          wk.date,
          wk.programName,
          wk.source,
          wk.presentCount,
          wk.absentCount,
          wk.totalMarked,
          wk.attendanceRate,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    lines.push('');
    lines.push(
      ['Barcode', 'Student Name', 'Patron Type', 'Class/Grade', 'School', 'Literacy Classes', 'Cohort Present', 'Cohort Absent', 'Cohort Rate (%)', 'Library Visits', 'Other Sessions', 'Total Attended', 'Points', 'Programs']
        .map(escapeCsvCell)
        .join(',')
    );
    for (const stu of report.attendance.studentBreakdown) {
      lines.push(
        [
          stu.patronBarcode,
          stu.fullName,
          stu.patronType,
          stu.classGrade,
          stu.schoolName,
          stu.literacyCheckIns,
          stu.cohortPresentMarks,
          stu.cohortAbsentMarks,
          stu.cohortAttendanceRate,
          stu.libraryVisits,
          stu.otherAcademySessions,
          stu.totalAttended,
          stu.pointsAwarded,
          stu.programs.join(' | '),
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const tag = report.meta.mode === 'uptodate' ? 'up-to-date' : String(report.meta.year);
    link.download = `dzf-performance-stats-${tag}-${viewMode}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formattedAsOf = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(report.meta.asOfDate));

  const prevLabel = report.comparisons.previousPeriodLabel;
  const maxMonthActivity = Math.max(
    1,
    ...report.monthlyBreakdown.map(
      (m) => m.checkouts + m.attendanceCheckIns + m.cohortAttendanceMarks + m.newPatrons
    )
  );

  const deltaRows = [
    { label: 'New Patrons Registered', data: report.comparisons.deltas.newPatrons },
    { label: 'Library Books Acquired', data: report.comparisons.deltas.booksAdded },
    { label: 'Book Loans Issued', data: report.comparisons.deltas.totalCheckouts },
    { label: 'Unique Books Borrowed', data: report.comparisons.deltas.uniqueBooksBorrowed },
    { label: 'Literacy & Facility Check-ins', data: report.comparisons.deltas.totalCheckIns },
    { label: 'Approved Book Summaries', data: report.comparisons.deltas.summariesApproved },
    { label: 'Cohort Academy Enrollments', data: report.comparisons.deltas.cohortEnrollments },
    { label: 'Certificates Issued', data: report.comparisons.deltas.certificatesIssued },
    { label: 'Operational Calendar Events', data: report.comparisons.deltas.eventsHeld },
  ];

  const searchLower = studentAttSearch.trim().toLowerCase();
  const weeklyPrograms = Array.from(
    new Set(report.attendance.weeklyClasses.map((w) => w.programName))
  ).sort();
  const filteredWeeklyClasses =
    weeklyProgramFilter === 'all'
      ? report.attendance.weeklyClasses
      : report.attendance.weeklyClasses.filter((w) => w.programName === weeklyProgramFilter);
  const filteredStudentAttendance = report.attendance.studentBreakdown.filter((stu) => {
    if (studentAttFilter === 'literacy' && stu.literacyCheckIns + stu.cohortPresentMarks + stu.cohortAbsentMarks === 0) {
      return false;
    }
    if (studentAttFilter === 'library' && stu.libraryVisits === 0) {
      return false;
    }
    if (!searchLower) return true;
    return (
      stu.fullName.toLowerCase().includes(searchLower) ||
      stu.patronBarcode.toLowerCase().includes(searchLower) ||
      stu.classGrade.toLowerCase().includes(searchLower) ||
      stu.schoolName.toLowerCase().includes(searchLower) ||
      stu.programs.some((p) => p.toLowerCase().includes(searchLower))
    );
  });

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto', pb: 4 }}>
      {/* Executive Hero Header */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 3,
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${dzfColors.navy[900]} 0%, ${dzfColors.navy[700]} 58%, ${dzfColors.maroon[900]} 100%)`,
          color: '#ffffff',
          border: `1px solid ${dzfColors.gold[400]}40`,
          boxShadow: '0 10px 28px rgba(23, 50, 77, 0.16)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', lg: 'center' },
            flexDirection: { xs: 'column', lg: 'row' },
            gap: 2.5,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75, flexWrap: 'wrap' }}>
              <DZFBadge variant="top10" label="Executive Analytics" />
              <Chip
                size="small"
                label={`Data Cut-Off: ${formattedAsOf}`}
                sx={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  fontWeight: 600,
                }}
              />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.02em', mb: 0.5 }}>
              Annual & Up-to-Date Performance Statistics
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
              {report.meta.periodLabel}
            </Typography>
          </Box>

          {/* Controls */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, alignItems: 'center' }}>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={mode}
              onChange={handleModeChange}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.12)',
                borderRadius: '8px',
                '& .MuiToggleButton-root': {
                  color: '#e2e8f0',
                  borderColor: 'rgba(255,255,255,0.2)',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 1.75,
                  '&.Mui-selected': {
                    backgroundColor: dzfColors.gold[400],
                    color: dzfColors.navy[950],
                    '&:hover': { backgroundColor: dzfColors.gold[200] },
                  },
                },
              }}
            >
              <ToggleButton value="year">By Calendar Year</ToggleButton>
              <ToggleButton value="uptodate">Up to Date (All-Time)</ToggleButton>
            </ToggleButtonGroup>

            {mode === 'year' && (
              <TextField
                select
                size="small"
                value={selectedYear}
                onChange={handleYearChange}
                sx={{
                  minWidth: 112,
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                }}
              >
                {report.meta.availableYears.map((yr) => (
                  <MenuItem key={yr} value={yr}>
                    {yr}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <ToggleButtonGroup
              size="small"
              exclusive
              value={viewMode}
              onChange={(_e, next) => {
                if (next === 'summary' || next === 'full') setViewMode(next);
              }}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.12)',
                borderRadius: '8px',
                '& .MuiToggleButton-root': {
                  color: '#e2e8f0',
                  borderColor: 'rgba(255,255,255,0.2)',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 1.5,
                  '&.Mui-selected': {
                    backgroundColor: '#ffffff',
                    color: dzfColors.navy[900],
                    '&:hover': { backgroundColor: '#f8fafc' },
                  },
                },
              }}
            >
              <ToggleButton value="summary">Summary Report</ToggleButton>
              <ToggleButton value="full">Full Report</ToggleButton>
            </ToggleButtonGroup>

            <DZFButton
              variant="secondary"
              size="small"
              startIcon={<RefreshIcon size={15} />}
              onClick={() => loadReport(mode, selectedYear)}
              disabled={loading}
            >
              Refresh
            </DZFButton>

            <DZFButton
              variant="secondary"
              size="small"
              startIcon={<DownloadIcon size={15} />}
              onClick={handleExportCsv}
              disabled={loading}
            >
              CSV
            </DZFButton>

            <DZFButton
              variant="primary"
              size="small"
              startIcon={<PrinterIcon size={15} />}
              onClick={() => setPrintOpen(true)}
              sx={{
                backgroundColor: dzfColors.gold[400],
                color: dzfColors.navy[950],
                fontWeight: 800,
                '&:hover': { backgroundColor: dzfColors.gold[200] },
              }}
            >
              Print / PDF Report
            </DZFButton>
          </Box>
        </Box>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" sx={{ color: dzfColors.navy[700], fontWeight: 600 }}>
            Aggregating live operational statistics across DZF-ILAS collections...
          </Typography>
        </Box>
      )}

      {/* Headline KPI Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DZFStatCard
            title={mode === 'uptodate' ? 'Total Patrons (Up to Date)' : `New Patrons (${selectedYear})`}
            value={(mode === 'uptodate'
              ? report.patrons.cumulativeTotalAtCutoff
              : report.patrons.newRegistrations
            ).toLocaleString()}
            subtitle={
              mode === 'uptodate'
                ? `${report.patrons.activeTotalAtCutoff.toLocaleString()} active beneficiaries`
                : `Cumulative by Dec 31: ${report.patrons.cumulativeTotalAtCutoff.toLocaleString()}`
            }
            trend={formatDeltaBadge(report.comparisons.deltas.newPatrons, prevLabel)}
            accentColor="navy"
            icon={<UsersIcon size={22} color={dzfColors.navy[700]} />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DZFStatCard
            title="Loans Issued & Unique Titles"
            value={`${report.circulation.totalCheckouts.toLocaleString()} / ${report.circulation.uniqueBooksBorrowed.toLocaleString()}`}
            subtitle={`${report.circulation.returnsProcessed.toLocaleString()} returns processed (${report.performance.onTimeReturnRate}% on time)`}
            trend={formatDeltaBadge(report.comparisons.deltas.totalCheckouts, prevLabel)}
            accentColor="maroon"
            icon={<ClockIcon size={22} color={dzfColors.maroon[900]} />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DZFStatCard
            title="Literacy & Facility Attendance"
            value={(
              report.attendance.totalCheckIns +
              report.attendance.cohortSessionAttendance.presentMarksInPeriod
            ).toLocaleString()}
            subtitle={`Scanner: ${report.attendance.totalCheckIns.toLocaleString()} | Cohort Roster: ${report.attendance.cohortSessionAttendance.presentMarksInPeriod.toLocaleString()}`}
            trend={formatDeltaBadge(report.comparisons.deltas.totalCheckIns, prevLabel)}
            accentColor="success"
            icon={<BarcodeIcon size={22} color={dzfColors.status.success.badge} />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DZFStatCard
            title="Cataloged Books & Copies"
            value={`${report.catalogAndInventory.cumulativeTitles.toLocaleString()}`}
            subtitle={`+${report.catalogAndInventory.titlesAddedInPeriod.toLocaleString()} added in period (${report.catalogAndInventory.cumulativeCopiesTotal.toLocaleString()} total copies)`}
            trend={formatDeltaBadge(report.comparisons.deltas.booksAdded, prevLabel)}
            accentColor="gold"
            icon={<BookIcon size={22} color={dzfColors.gold[700]} />}
          />
        </Grid>
      </Grid>

      {/* Performance Scorecard (Always Visible for Leadership) */}
      <Box sx={{ mb: 3 }}>
        <SectionCard
          title="Institutional Performance Scorecard"
          subtitle={`Operational effectiveness rates and ratios (${report.meta.periodLabel})`}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="On-Time Return Rate"
                percent={report.performance.onTimeReturnRate}
                detail={`${report.circulation.onTimeReturns} on-time / ${report.circulation.returnsProcessed} returns (with grace: ${report.performance.timelyWithGraceRate}%)`}
                color={dzfColors.status.success.badge}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Summary Approval Rate"
                percent={report.performance.summaryApprovalRate}
                detail={`${report.summaries.approved} approved / ${report.summaries.submitted} submitted (${report.summaries.totalPointsAwarded} pts)`}
                color={dzfColors.navy[700]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Active Patron Engagement"
                percent={report.performance.patronEngagementRate}
                detail={`Active readers/attendees vs ${report.patrons.activeTotalAtCutoff} active patrons`}
                color={dzfColors.maroon[800]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Cohort Certification Rate"
                percent={report.performance.cohortCertificationRate}
                detail={`${report.cohortsAndCertificates.cumulativeCertifiedStudents} certified / ${report.cohortsAndCertificates.cumulativeEnrolled} enrolled`}
                color={dzfColors.gold[700]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Staff Task Completion"
                percent={report.performance.taskCompletionRate}
                detail={`${report.operations.tasksCompletedInPeriod} completed (${report.operations.tasksHighPriorityCompletedInPeriod} high-priority)`}
                color={dzfColors.navy[900]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Requisition Fulfillment"
                percent={report.performance.requisitionFulfillmentRate}
                detail={`${report.operations.requisitionsFulfilledInPeriod} fulfilled / ${report.operations.requisitionsInPeriod} submitted`}
                color={dzfColors.navy[700]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <PerformanceMeter
                label="Competition Verification"
                percent={report.performance.competitionVerificationRate}
                detail={`${report.competitions.teacherVerifiedCount} verified / ${report.competitions.entriesInPeriod} entries`}
                color={dzfColors.maroon[900]}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: '10px',
                  backgroundColor: dzfColors.surfaces.canvas,
                  border: `1px solid ${dzfColors.surfaces.border}`,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
                  Collection Velocity & Duration
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', my: 0.5 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                    {report.performance.collectionTurnoverRate}x
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.maroon[900] }}>
                    {report.performance.avgLoanDurationDays} days
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                  Turnover ratio vs average days per returned loan
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </SectionCard>
      </Box>

      {/* Executive Comparison & Top 10 Reading Students (Visible in BOTH Summary and Full) */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <SectionCard
            title="Executive Growth Comparison Matrix"
            subtitle={`Comparing ${report.meta.comparisonLabel}`}
          >
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Indicator</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Current</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{prevLabel}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Growth</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {deltaRows.map((row) => (
                    <TableRow key={row.label} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{row.label}</TableCell>
                      <TableCell align="right">{row.data.current.toLocaleString()}</TableCell>
                      <TableCell align="right" sx={{ color: dzfColors.surfaces.textMuted }}>
                        {row.data.previous.toLocaleString()}
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={`${row.data.delta > 0 ? '+' : ''}${row.data.delta.toLocaleString()}${
                            row.data.deltaPercent !== null
                              ? ` (${row.data.deltaPercent > 0 ? '+' : ''}${row.data.deltaPercent}%)`
                              : ''
                          }`}
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            backgroundColor:
                              row.data.delta > 0
                                ? dzfColors.status.success.bg
                                : row.data.delta < 0
                                  ? dzfColors.status.error.bg
                                  : '#f1f5f9',
                            color:
                              row.data.delta > 0
                                ? dzfColors.status.success.text
                                : row.data.delta < 0
                                  ? dzfColors.status.error.text
                                  : dzfColors.navy[700],
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <SectionCard
            title="Top 10 Reading & Summary Students"
            subtitle="Ranked by borrowing return points + approved book summary points"
          >
            {report.topReadingStudents.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <TrophyIcon size={32} color={dzfColors.surfaces.textMuted} />
                <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mt: 1 }}>
                  No student reading or summary points recorded in this period.
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Rank</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Books (Unique)</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Summaries</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Points</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {report.topReadingStudents.map((stu) => (
                      <TableRow key={stu.patronBarcode || stu.patronId} hover>
                        <TableCell sx={{ fontWeight: 700 }}>#{stu.rank}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {stu.fullName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                            {stu.patronBarcode}
                          </Typography>
                        </TableCell>
                        <TableCell>{stu.classGrade || '-'}</TableCell>
                        <TableCell align="right">
                          {stu.booksReturnedCount} ({stu.uniqueBooksCount})
                        </TableCell>
                        <TableCell align="right">{stu.summariesApprovedCount}</TableCell>
                        <TableCell align="right">
                          <DZFBadge variant={stu.rank <= 3 ? 'top10' : 'primary'} label={`${stu.totalPoints} pts`} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      {/* Dedicated Literacy Class & Student Attendance Summary (Visible in BOTH Summary & Full) */}
      <Box sx={{ mb: 3 }}>
        <SectionCard
          title="Literacy Class & Student Attendance Summary"
          subtitle={`Combined Literacy & Cohort Attendance: ${report.attendance.literacySummary.combinedLiteracyAttendance.toLocaleString()} sessions (${report.attendance.literacySummary.combinedUniqueLiteracyStudents.toLocaleString()} unique students)`}
        >
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 1.5, borderRadius: '10px', backgroundColor: dzfColors.surfaces.canvas, border: `1px solid ${dzfColors.surfaces.border}` }}>
                <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
                  Combined Literacy Sessions
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.maroon[900] }}>
                  {report.attendance.literacySummary.combinedLiteracyAttendance.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: dzfColors.navy[700] }}>
                  {report.attendance.literacySummary.combinedUniqueLiteracyStudents.toLocaleString()} unique students
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 1.5, borderRadius: '10px', backgroundColor: dzfColors.surfaces.canvas, border: `1px solid ${dzfColors.surfaces.border}` }}>
                <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
                  Literacy Class Scanner Scans
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                  {report.attendance.literacySummary.literacyScannerCheckIns.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: dzfColors.navy[700] }}>
                  {report.attendance.literacySummary.literacyUniqueStudents.toLocaleString()} unique students
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 1.5, borderRadius: '10px', backgroundColor: dzfColors.surfaces.canvas, border: `1px solid ${dzfColors.surfaces.border}` }}>
                <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
                  Cohort Literacy Marks (Present)
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.status.success.badge }}>
                  {report.attendance.literacySummary.cohortPresentMarks.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: dzfColors.navy[700] }}>
                  {report.attendance.literacySummary.cohortAttendanceRate}% attendance rate ({report.attendance.literacySummary.cohortAbsentMarks} absent)
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 1.5, borderRadius: '10px', backgroundColor: dzfColors.surfaces.canvas, border: `1px solid ${dzfColors.surfaces.border}` }}>
                <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
                  Total Unique Attending Patrons
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                  {report.attendance.literacySummary.totalUniqueAttendingPatrons.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: dzfColors.navy[700] }}>
                  Across all library & literacy sessions
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900], mb: 1 }}>
                Cohort Batch Literacy Attendance
              </Typography>
              {report.attendance.cohortBatchBreakdown.length === 0 ? (
                <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mb: 2 }}>
                  No cohort literacy attendance marks recorded in this period.
                </Typography>
              ) : (
                <TableContainer sx={{ mb: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Cohort Batch</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Students</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Present</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Absent</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.attendance.cohortBatchBreakdown.map((cb) => (
                        <TableRow key={cb.cohortType} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{cb.displayName}</TableCell>
                          <TableCell align="right">{cb.uniqueStudentsPresent}</TableCell>
                          <TableCell align="right">{cb.presentMarks}</TableCell>
                          <TableCell align="right">{cb.absentMarks}</TableCell>
                          <TableCell align="right">
                            <Chip size="small" label={`${cb.attendanceRate}%`} sx={{ fontWeight: 700 }} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900], mb: 1 }}>
                Student Attendance by Class / Grade
              </Typography>
              {report.attendance.byStudentClassGrade.length === 0 ? (
                <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted }}>
                  No student grade attendance breakdown recorded in this period.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Class / Grade</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Students</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Literacy</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Cohort</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Library</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.attendance.byStudentClassGrade.map((gr) => (
                        <TableRow key={gr.classGrade} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{gr.classGrade}</TableCell>
                          <TableCell align="right">{gr.uniqueStudents}</TableCell>
                          <TableCell align="right">{gr.literacyCheckIns}</TableCell>
                          <TableCell align="right">{gr.cohortPresentMarks}</TableCell>
                          <TableCell align="right">{gr.libraryVisits}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>{gr.totalAttended}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1,
                  mb: 1,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
                  Weekly Literacy Class Breakdown
                </Typography>
                {weeklyPrograms.length > 1 && (
                  <TextField
                    select
                    size="small"
                    value={weeklyProgramFilter}
                    onChange={(e) => setWeeklyProgramFilter(e.target.value)}
                    sx={{ minWidth: 160 }}
                  >
                    <MenuItem value="all">All Programs ({report.attendance.weeklyClasses.length} wks)</MenuItem>
                    {weeklyPrograms.map((prog) => (
                      <MenuItem key={prog} value={prog}>
                        {prog}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Box>

              {report.attendance.weeklySummary.totalSessions > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.25 }}>
                  <Chip
                    size="small"
                    label={`${report.attendance.weeklySummary.totalSessions} weekly sessions`}
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    size="small"
                    label={`Avg ${report.attendance.weeklySummary.averagePresentPerSession} present / week`}
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    size="small"
                    label={`Weekly Rate: ${report.attendance.weeklySummary.averageAttendanceRate}%`}
                    sx={{ fontWeight: 700, backgroundColor: dzfColors.gold[100], color: dzfColors.navy[900] }}
                  />
                </Box>
              )}

              {filteredWeeklyClasses.length === 0 ? (
                <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted }}>
                  No weekly literacy class sessions recorded in this period.
                </Typography>
              ) : (
                <TableContainer sx={{ maxHeight: 360 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Week</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Program / Cohort</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Present</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Absent</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredWeeklyClasses.map((wk) => (
                        <TableRow key={wk.sessionKey} hover>
                          <TableCell sx={{ fontWeight: 700 }}>{wk.weekLabel}</TableCell>
                          <TableCell>{wk.date}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{wk.programName}</TableCell>
                          <TableCell align="right" sx={{ color: dzfColors.status.success.text, fontWeight: 700 }}>
                            {wk.presentCount}
                          </TableCell>
                          <TableCell align="right">{wk.absentCount}</TableCell>
                          <TableCell align="right">
                            <Chip size="small" label={`${wk.attendanceRate}%`} sx={{ fontWeight: 700 }} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Grid>
          </Grid>
        </SectionCard>
      </Box>

      {/* Summary Quick Domain Snapshot Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SectionCard title="Cohorts & Certificates">
            <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              {report.cohortsAndCertificates.enrollmentsInPeriod.toLocaleString()} enrolled
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mt: 0.5 }}>
              Cumulative: {report.cohortsAndCertificates.cumulativeEnrolled.toLocaleString()} ({report.cohortsAndCertificates.cumulativeActiveStudents} active, {report.cohortsAndCertificates.activeBatchesCumulative} batches)
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.maroon[900], fontWeight: 700, mt: 0.75 }}>
              Certificates Issued: {report.cohortsAndCertificates.certificatesIssuedInPeriod.toLocaleString()}
            </Typography>
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SectionCard title="Reading Competitions">
            <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              {report.competitions.entriesInPeriod.toLocaleString()} entries
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mt: 0.5 }}>
              Participants: {report.competitions.uniqueParticipants} | Graded: {report.competitions.gradedCount}
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.maroon[900], fontWeight: 700, mt: 0.75 }}>
              Teacher Verified: {report.competitions.teacherVerifiedCount} (Avg: {report.competitions.averageGrade})
            </Typography>
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SectionCard title="TransComm & Events">
            <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              {report.transcommAndEvents.eventsInPeriod.toLocaleString()} events
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mt: 0.5 }}>
              Published Articles: {report.transcommAndEvents.articlesPublishedInPeriod} (Total library: {report.transcommAndEvents.articlesTotalCumulative})
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.maroon[900], fontWeight: 700, mt: 0.75 }}>
              Article Reads: {report.transcommAndEvents.articlesTotalViewsCumulative.toLocaleString()} views
            </Typography>
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SectionCard title="Staff & Operations">
            <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              {report.operations.tasksCompletedInPeriod.toLocaleString()} / {report.operations.tasksCreatedInPeriod.toLocaleString()} tasks
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mt: 0.5 }}>
              Active Staff: {report.operations.staffActiveCumulative} | Open Backlog: {report.operations.tasksTodoNow + report.operations.tasksInProgressNow}
            </Typography>
            <Typography variant="body2" sx={{ color: dzfColors.maroon[900], fontWeight: 700, mt: 0.75 }}>
              Requisitions Fulfilled: {report.operations.requisitionsFulfilledInPeriod} / {report.operations.requisitionsInPeriod}
            </Typography>
          </SectionCard>
        </Grid>
      </Grid>

      {/* Full Report Detailed Breakdowns */}
      {viewMode === 'full' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* 12-Month Timeline */}
          <SectionCard
            title="12-Month Chronological Activity Breakdown"
            subtitle={
              mode === 'year'
                ? `January to December ${selectedYear}`
                : 'Trailing 12 months through current cut-off date'
            }
          >
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Month</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 140 }}>Activity Pulse</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Patrons</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Books</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Loans</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Unique</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Returns</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Check-ins</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Cohort Att.</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Summaries</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Events</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {report.monthlyBreakdown.map((m) => {
                    const pulse =
                      m.checkouts + m.attendanceCheckIns + m.cohortAttendanceMarks + m.newPatrons;
                    const widthPct = Math.round((pulse / maxMonthActivity) * 100);
                    return (
                      <TableRow key={m.monthKey} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{m.label}</TableCell>
                        <TableCell>
                          <LinearProgress
                            variant="determinate"
                            value={widthPct}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: '#f1f5f9',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: dzfColors.maroon[800],
                                borderRadius: 4,
                              },
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">{m.newPatrons}</TableCell>
                        <TableCell align="right">{m.booksAdded}</TableCell>
                        <TableCell align="right">{m.checkouts}</TableCell>
                        <TableCell align="right">{m.uniqueBooks}</TableCell>
                        <TableCell align="right">{m.returns}</TableCell>
                        <TableCell align="right">{m.attendanceCheckIns}</TableCell>
                        <TableCell align="right">{m.cohortAttendanceMarks}</TableCell>
                        <TableCell align="right">{m.summariesApproved}</TableCell>
                        <TableCell align="right">{m.eventsHeld}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>

          {/* Literacy & Attendance + Patron Schools */}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title="Literacy Classes & Facility Attendance Detail"
                subtitle={`Scanner points: ${report.attendance.totalPointsAwarded.toLocaleString()} pts | Cohort attendance rate: ${report.attendance.cohortSessionAttendance.cohortAttendanceRate}%`}
              >
                {report.attendance.byClassType.length === 0 ? (
                  <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, mb: 2 }}>
                    No barcode attendance sessions recorded in this period.
                  </Typography>
                ) : (
                  <TableContainer sx={{ mb: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Session Type</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Check-ins</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Unique Patrons</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Points</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {report.attendance.byClassType.map((ct) => (
                          <TableRow key={ct.classType} hover>
                            <TableCell sx={{ fontWeight: 600 }}>{ct.label}</TableCell>
                            <TableCell align="right">{ct.count.toLocaleString()}</TableCell>
                            <TableCell align="right">{ct.uniquePatrons.toLocaleString()}</TableCell>
                            <TableCell align="right">{ct.points.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {report.attendance.topSessions.length > 0 && (
                  <>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900], mb: 1 }}>
                      Named Literacy & Library Sessions
                    </Typography>
                    <TableContainer sx={{ mb: 2 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Class / Session Name</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Check-ins</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Students</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {report.attendance.topSessions.map((sess) => (
                            <TableRow key={`${sess.classType}-${sess.className}`} hover>
                              <TableCell sx={{ fontWeight: 600 }}>{sess.className}</TableCell>
                              <TableCell>{sess.classType}</TableCell>
                              <TableCell align="right">{sess.count}</TableCell>
                              <TableCell align="right">{sess.uniquePatrons}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </>
                )}

                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '8px',
                    backgroundColor: dzfColors.surfaces.canvas,
                    border: `1px solid ${dzfColors.surfaces.border}`,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.navy[900], display: 'block' }}>
                    Digital Literacy Cohort Roster Attendance (In-App + API Marks)
                  </Typography>
                  <Typography variant="body2" sx={{ color: dzfColors.navy[700] }}>
                    Present: <strong>{report.attendance.cohortSessionAttendance.presentMarksInPeriod}</strong> | Absent:{' '}
                    <strong>{report.attendance.cohortSessionAttendance.absentMarksInPeriod}</strong> | Total Marks:{' '}
                    <strong>{report.attendance.cohortSessionAttendance.totalMarksInPeriod}</strong> (
                    {report.attendance.cohortSessionAttendance.cohortAttendanceRate}%)
                  </Typography>
                </Box>
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title="Patron Directory & Partner Schools"
                subtitle={`Types (Cumulative): Students ${report.patrons.cumulativeByType.student}, Teachers ${report.patrons.cumulativeByType.teacher}, Staff ${report.patrons.cumulativeByType.staff}, Guests ${report.patrons.cumulativeByType.guest}`}
              >
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>School Name</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>New in Period</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Cumulative Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.patrons.topSchools.map((sc) => (
                        <TableRow key={sc.name} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{sc.name}</TableCell>
                          <TableCell align="right">{sc.countInPeriod}</TableCell>
                          <TableCell align="right">{sc.cumulativeCount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </SectionCard>
            </Grid>
          </Grid>

          {/* Complete Student Attendance Breakdown Ledger (Searchable & Filterable) */}
          <SectionCard
            title="Student Attendance Breakdown (Literacy Classes, Cohorts & Library)"
            subtitle={`Showing ${filteredStudentAttendance.length} of ${report.attendance.studentBreakdown.length} listed students (${report.attendance.literacySummary.totalUniqueAttendingPatrons} total unique attendees)`}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <TextField
                size="small"
                placeholder="Search student name, barcode, school, class, or cohort..."
                value={studentAttSearch}
                onChange={(e) => setStudentAttSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <Box sx={{ mr: 1, display: 'flex', color: dzfColors.surfaces.textMuted }}>
                        <SearchIcon size={16} />
                      </Box>
                    ),
                  },
                }}
                sx={{ minWidth: { xs: '100%', sm: 320 } }}
              />

              <ToggleButtonGroup
                size="small"
                exclusive
                value={studentAttFilter}
                onChange={(_e, val) => {
                  if (val === 'all' || val === 'literacy' || val === 'library') {
                    setStudentAttFilter(val);
                  }
                }}
              >
                <ToggleButton value="all" sx={{ textTransform: 'none', fontWeight: 600 }}>
                  All Attendees
                </ToggleButton>
                <ToggleButton value="literacy" sx={{ textTransform: 'none', fontWeight: 600 }}>
                  Literacy & Cohorts Only
                </ToggleButton>
                <ToggleButton value="library" sx={{ textTransform: 'none', fontWeight: 600 }}>
                  Library Visits Only
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {filteredStudentAttendance.length === 0 ? (
              <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, py: 2 }}>
                No matching student attendance records for this filter/period.
              </Typography>
            ) : (
              <TableContainer sx={{ maxHeight: 460 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Student & Barcode</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Class & School</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Literacy Scans</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Cohort Present / Marked</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Library Visits</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Total Attended</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Programs Attended</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudentAttendance.map((stu, idx) => (
                      <TableRow key={`${stu.patronBarcode}-full-${idx}`} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {stu.fullName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                            {stu.patronBarcode} ({stu.patronType})
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{stu.classGrade}</Typography>
                          {stu.schoolName && (
                            <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                              {stu.schoolName}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">{stu.literacyCheckIns}</TableCell>
                        <TableCell align="right">
                          {stu.cohortPresentMarks + stu.cohortAbsentMarks > 0
                            ? `${stu.cohortPresentMarks} / ${stu.cohortPresentMarks + stu.cohortAbsentMarks} (${stu.cohortAttendanceRate}%)`
                            : '-'}
                        </TableCell>
                        <TableCell align="right">{stu.libraryVisits}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
                          {stu.totalAttended}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {stu.programs.map((prog) => (
                              <Chip key={prog} size="small" label={prog} sx={{ fontSize: '0.7rem' }} />
                            ))}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </SectionCard>

          {/* Circulation Books + Catalog Dewey & Inventory */}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title="Most Borrowed Monographs & Holds"
                subtitle={`Holds placed: ${report.circulation.holds.placedInPeriod} | Overdue loans: ${report.circulation.overdueCount} | Active loans: ${report.circulation.currentlyBorrowed}`}
              >
                {report.circulation.topBorrowedBooks.length === 0 ? (
                  <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted }}>
                    No books borrowed in this selected period.
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Loans</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Unique Readers</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {report.circulation.topBorrowedBooks.map((b) => (
                          <TableRow key={`${b.barcode}-${b.title}`} hover>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {b.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                                {b.barcode || 'No barcode'}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">{b.count}</TableCell>
                            <TableCell align="right">{b.uniqueBorrowers}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title="Catalog Dewey Distribution & Equipment Inventory"
                subtitle={`Inventory Cumulative: ${report.catalogAndInventory.inventory.totalItemsCumulative} records (${report.catalogAndInventory.inventory.totalUnitsCumulative} total units)`}
              >
                <TableContainer sx={{ mb: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Dewey Classification</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Titles</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Copies</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.catalogAndInventory.topDeweyCategories.map((d) => (
                        <TableRow key={d.category} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{d.category}</TableCell>
                          <TableCell align="right">{d.titles}</TableCell>
                          <TableCell align="right">{d.copies}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </SectionCard>
            </Grid>
          </Grid>

          {/* Cohorts + Competitions + Certificates + Events */}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 7 }}>
              <SectionCard
                title="Digital Literacy Cohort Batches"
                subtitle={`Laptops assigned to active learners: ${report.cohortsAndCertificates.laptopsAssignedCumulative}`}
              >
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Cohort Batch</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Enrolled (Period)</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Active</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Certified</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.cohortsAndCertificates.batchBreakdown.map((b) => (
                        <TableRow key={b.cohortType} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{b.displayName}</TableCell>
                          <TableCell align="right">{b.enrolledInPeriod}</TableCell>
                          <TableCell align="right">{b.totalStudents}</TableCell>
                          <TableCell align="right">{b.activeStudents}</TableCell>
                          <TableCell align="right">{b.certifiedStudents}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <SectionCard
                title="Certificates, Competitions & Events Breakdown"
                subtitle="Period breakdown across academic programs"
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AwardIcon size={18} color={dzfColors.gold[700]} />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Certificates Issued: {report.cohortsAndCertificates.certificatesIssuedInPeriod}
                    </Typography>
                  </Box>
                  {report.cohortsAndCertificates.certificatesByTemplate.map((ct) => (
                    <Typography key={ct.templateType} variant="caption" sx={{ pl: 3.25, color: dzfColors.surfaces.textMuted }}>
                      {ct.label}: {ct.count}
                    </Typography>
                  ))}

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <TrophyIcon size={18} color={dzfColors.maroon[800]} />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Competition Categories ({report.competitions.entriesInPeriod} entries)
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pl: 3.25 }}>
                    {report.competitions.byCategory.length === 0 ? (
                      <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                        No competition entries in period
                      </Typography>
                    ) : (
                      report.competitions.byCategory.map((c) => (
                        <Chip key={c.category} size="small" label={`${c.category}: ${c.count} (Avg ${c.avgGrade})`} />
                      ))
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <CalendarIcon size={18} color={dzfColors.navy[700]} />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Calendar Events ({report.transcommAndEvents.eventsInPeriod} in period)
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pl: 3.25 }}>
                    {report.transcommAndEvents.eventsByCategory.map((ev) => (
                      <Chip key={ev.category} size="small" label={`${ev.category}: ${ev.count}`} />
                    ))}
                  </Box>
                </Box>
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Boss-Ready Print / PDF Customization Dialog */}
      <AnnualStatsPrintDialog
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        report={report}
        initialDetailLevel={viewMode}
        preparedBy={user.name || user.username}
      />
    </Box>
  );
}
