'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

import { dzfColors } from '@/theme/colors';
import {
  DZFBadge,
  DZFButton,
  DZFEmptyState,
  AwardIcon,
  RefreshIcon,
} from '@/components';
import type {
  TopReadingStudentsMode,
  TopReadingStudentsResult,
} from '@/lib/circulations/topReadingStudents';

export interface TopReadingStudentsCardProps {
  /** Optional ISO start date synced from an enclosing period analytics view */
  periodFromDate?: string;
  /** Optional ISO end date synced from an enclosing period analytics view */
  periodToDate?: string;
  /** Optional human-readable window description for the synced period */
  periodLabel?: string;
}

export function TopReadingStudentsCard({
  periodFromDate,
  periodToDate,
  periodLabel,
}: TopReadingStudentsCardProps) {
  const currentYear = new Date().getFullYear();
  const [mode, setMode] = React.useState<TopReadingStudentsMode>('calendar_year');
  const [selectedYear, setSelectedYear] = React.useState<number>(currentYear);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<TopReadingStudentsResult | null>(null);

  const hasSyncedPeriod = Boolean(periodFromDate && periodToDate);

  const fetchTopStudents = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('mode', mode);
      params.set('limit', '10');

      if (mode === 'calendar_year') {
        params.set('year', String(selectedYear));
      } else if (periodFromDate && periodToDate) {
        params.set('startDate', periodFromDate);
        params.set('endDate', periodToDate);
      }

      const res = await fetch(`/api/circulations/top-reading-students?${params.toString()}`);
      const json = await res.json();

      if (res.ok && json.success && json.data) {
        setResult(json.data);
      } else {
        setError(json.error || 'Failed to load top reading students.');
      }
    } catch (err) {
      console.error('Error fetching top reading students:', err);
      setError('Network error while loading top reading students.');
    } finally {
      setLoading(false);
    }
  }, [mode, selectedYear, periodFromDate, periodToDate]);

  React.useEffect(() => {
    fetchTopStudents();
  }, [fetchTopStudents]);

  const yearOptions = React.useMemo(() => {
    if (result && result.availableYears && result.availableYears.length > 0) {
      return result.availableYears;
    }
    return [currentYear, currentYear - 1, currentYear - 2];
  }, [result, currentYear]);

  const windowCaption = React.useMemo(() => {
    if (mode === 'calendar_year') {
      return `Calendar Year: Jan 1, ${selectedYear} - Dec 31, ${selectedYear}`;
    }
    if (periodLabel) {
      return `Selected Period: ${periodLabel}`;
    }
    if (result) {
      const from = new Date(result.fromDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const to = new Date(result.toDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `Selected Period: ${from} - ${to}`;
    }
    return 'Selected Period';
  }, [mode, selectedYear, periodLabel, result]);

  const getRankBadgeColors = (rank: number) => {
    if (rank === 1) {
      return { bg: dzfColors.gold[100], color: dzfColors.gold[900], border: dzfColors.gold[400] };
    }
    if (rank === 2) {
      return { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1' };
    }
    if (rank === 3) {
      return { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' };
    }
    return { bg: '#fafbfc', color: dzfColors.surfaces.textSecondary, border: dzfColors.surfaces.border };
  };

  return (
    <Card
      sx={{
        p: { xs: 2, md: 2.5 },
        mt: 3,
        borderRadius: 2.5,
        border: `1px solid ${dzfColors.surfaces.border}`,
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
        backgroundColor: '#ffffff',
      }}
    >
      {/* Header & Controls */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          alignItems: { xs: 'flex-start', lg: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 2.5,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
            <AwardIcon size={20} color={dzfColors.gold[700]} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              Top 10 Students - Book Borrowing &amp; Summary Points
            </Typography>
            <DZFBadge label="Reading & Summary Points" variant="top10" size="small" />
          </Box>
          <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, display: 'block' }}>
            Students ranked solely by accumulated timely book return points (+3 / +1) and approved book summary points (+2 to +10), separate from attendance leaderboard.
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: dzfColors.maroon[900], fontWeight: 700, mt: 0.4, display: 'inline-block' }}
          >
            {windowCaption}
          </Typography>
        </Box>

        {/* Mode & Year Controls */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              backgroundColor: '#f1f4f8',
              p: 0.4,
              borderRadius: 1.8,
            }}
          >
            <Chip
              label="Calendar Year (Jan-Dec)"
              size="small"
              clickable
              onClick={() => setMode('calendar_year')}
              sx={{
                fontWeight: 700,
                fontSize: '0.75rem',
                cursor: 'pointer',
                borderRadius: 1.4,
                height: 26,
                backgroundColor: mode === 'calendar_year' ? dzfColors.maroon[900] : 'transparent',
                color: mode === 'calendar_year' ? '#ffffff' : dzfColors.navy[900],
                '&:hover': {
                  backgroundColor: mode === 'calendar_year' ? dzfColors.maroon[700] : '#e2e7ef',
                },
              }}
            />
            {hasSyncedPeriod && (
              <Chip
                label="Match Borrowing Period"
                size="small"
                clickable
                onClick={() => setMode('period')}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  borderRadius: 1.4,
                  height: 26,
                  backgroundColor: mode === 'period' ? dzfColors.navy[900] : 'transparent',
                  color: mode === 'period' ? '#ffffff' : dzfColors.navy[900],
                  '&:hover': {
                    backgroundColor: mode === 'period' ? dzfColors.navy[700] : '#e2e7ef',
                  },
                }}
              />
            )}
          </Box>

          {mode === 'calendar_year' && (
            <TextField
              select
              size="small"
              label="Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              sx={{
                minWidth: 100,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1.5,
                  backgroundColor: '#fafbfc',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                },
              }}
            >
              {yearOptions.map((yr) => (
                <MenuItem key={yr} value={yr}>
                  {yr}
                </MenuItem>
              ))}
            </TextField>
          )}

          <DZFButton
            variant="secondary"
            size="small"
            onClick={fetchTopStudents}
            loading={loading}
            startIcon={<RefreshIcon size={16} />}
            sx={{ minWidth: 38, px: 1.2 }}
          >
            Refresh
          </DZFButton>
        </Box>
      </Box>

      {/* Error State */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: 2 }}
          action={
            <DZFButton size="small" variant="secondary" onClick={fetchTopStudents}>
              Retry
            </DZFButton>
          }
        >
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading && !result && (
        <Box sx={{ py: 5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <CircularProgress size={32} sx={{ color: dzfColors.maroon[900], mb: 1.5 }} />
          <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
            Calculating student borrowing and book summary points...
          </Typography>
        </Box>
      )}

      {/* Loaded Content */}
      {result && result.students.length === 0 && !loading && (
        <Box sx={{ py: 3 }}>
          <DZFEmptyState
            icon={<AwardIcon size={40} color={dzfColors.surfaces.textMuted} />}
            title="No Student Reading Points Recorded"
            description="No student patrons earned book return points or approved book summary points during this window."
          />
        </Box>
      )}

      {result && result.students.length > 0 && (
        <>
          <TableContainer sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s ease' }}>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: '#f8fafc',
                    '& th': {
                      fontWeight: 800,
                      color: dzfColors.surfaces.textSecondary,
                      fontSize: '0.75rem',
                      py: 1.2,
                    },
                  }}
                >
                  <TableCell sx={{ width: 64 }}>Rank</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell align="right">Borrowing Pts</TableCell>
                  <TableCell align="right">Summary Pts</TableCell>
                  <TableCell align="right">Total Points</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result.students.map((student) => {
                  const badgeStyle = getRankBadgeColors(student.rank);
                  return (
                    <TableRow key={student.patronId} hover sx={{ '& td': { py: 1.25 } }}>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 30,
                            height: 26,
                            borderRadius: 1.5,
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            backgroundColor: badgeStyle.bg,
                            color: badgeStyle.color,
                            border: `1px solid ${badgeStyle.border}`,
                          }}
                        >
                          #{student.rank}
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.navy[900], lineHeight: 1.2 }}>
                          {student.fullName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            {student.patronBarcode || 'N/A'}
                          </span>
                          {student.schoolName ? ` • ${student.schoolName}` : ''}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <DZFBadge
                          label={student.classGrade || 'Student'}
                          variant={student.classGrade ? 'info' : 'default'}
                          size="small"
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.navy[700] }}>
                          {student.borrowingPoints} pts
                        </Typography>
                        <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                          {student.booksReturnedCount} {student.booksReturnedCount === 1 ? 'return' : 'returns'}
                          {student.uniqueBooksCount > 0 ? ` (${student.uniqueBooksCount} books)` : ''}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.gold[700] }}>
                          {student.summaryPoints} pts
                        </Typography>
                        <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                          {student.summariesApprovedCount}{' '}
                          {student.summariesApprovedCount === 1 ? 'summary' : 'summaries'}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Chip
                          label={`${student.totalPoints} pts`}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.8125rem',
                            backgroundColor: student.rank <= 3 ? dzfColors.maroon[900] : dzfColors.navy[50],
                            color: student.rank <= 3 ? '#ffffff' : dzfColors.navy[900],
                            height: 26,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              mt: 1.5,
              pt: 1.5,
              borderTop: `1px solid ${dzfColors.surfaces.border}`,
            }}
          >
            <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
              Showing top {result.students.length} of {result.totalStudentsWithPoints} student{' '}
              {result.totalStudentsWithPoints === 1 ? 'patron' : 'patrons'} with borrowing or summary points in this window.
            </Typography>
            <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontWeight: 600 }}>
              Points = Book Return Points + Approved Summary Points
            </Typography>
          </Box>
        </>
      )}
    </Card>
  );
}

export default TopReadingStudentsCard;
