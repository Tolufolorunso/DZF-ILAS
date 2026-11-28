'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { SearchIcon } from '@/components/ui/DZFIcons';
import type {
  PublicCohortStudentRow,
  PublicPagePayloadDTO,
} from '@/lib/public/publicStatsService';
import {
  EmptySectionNotice,
  PublicKpiTile,
  PublicSectionCard,
  TruncationBanner,
} from './PublicSharedUi';

interface CohortStudentTableProps {
  title: string;
  subtitle: string;
  rows: PublicCohortStudentRow[];
  totalAvailable: number;
  emptyMessage: string;
  showRemovedAt?: boolean;
}

function CohortStudentTable({
  title,
  subtitle,
  rows,
  totalAvailable,
  emptyMessage,
  showRemovedAt = false,
}: CohortStudentTableProps) {
  const [query, setQuery] = React.useState('');
  const [batchFilter, setBatchFilter] = React.useState('all');

  const batches = React.useMemo(
    () => Array.from(new Set(rows.map((r) => r.cohortType))).sort(),
    [rows]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (batchFilter !== 'all' && r.cohortType !== batchFilter) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.barcode.toLowerCase().includes(q) ||
        r.displayName.toLowerCase().includes(q) ||
        r.cohortType.toLowerCase().includes(q) ||
        r.schoolClass.toLowerCase().includes(q)
      );
    });
  }, [rows, query, batchFilter]);

  return (
    <PublicSectionCard
      title={title}
      subtitle={subtitle}
      actions={
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          {batches.length > 1 && (
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Cohort Batch</InputLabel>
              <Select
                label="Cohort Batch"
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
              >
                <MenuItem value="all">All Batches ({batches.length})</MenuItem>
                {batches.map((b) => (
                  <MenuItem key={b} value={b}>
                    {b}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <TextField
            size="small"
            placeholder="Search student or barcode..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon size={15} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ width: { xs: '100%', sm: 220 } }}
          />
        </Stack>
      }
    >
      <TruncationBanner shown={rows.length} total={totalAvailable} label="cohort records" />
      {filtered.length === 0 ? (
        <EmptySectionNotice message={emptyMessage} />
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto', maxHeight: 440 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Batch</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Laptop</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Cert</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Attendance</TableCell>
                {showRemovedAt && <TableCell sx={{ fontWeight: 700 }}>Removed Date</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={`${r.cohortType}-${r.barcode}-${r.enrolledAt}`} hover>
                  <TableCell>
                    <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                      {r.displayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {r.cohortType}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{r.barcode}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{r.fullName}</TableCell>
                  <TableCell>{r.schoolClass}</TableCell>
                  <TableCell>
                    {r.isRemoved ? (
                      <Chip size="small" label="Removed" color="error" variant="outlined" />
                    ) : r.active ? (
                      <Chip size="small" label="Active" color="success" variant="outlined" />
                    ) : (
                      <Chip size="small" label="Inactive" color="warning" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {r.assignedLaptop ? `Laptop ${r.assignedLaptop}` : '-'}
                  </TableCell>
                  <TableCell align="center">
                    {r.receivedCertificate ? (
                      <Chip size="small" label="Yes" color="success" variant="outlined" />
                    ) : (
                      'No'
                    )}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {r.presentCount}/{r.totalMarked} ({r.attendanceRate}%)
                  </TableCell>
                  {showRemovedAt && (
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{r.removedAt || '-'}</TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </PublicSectionCard>
  );
}

interface PublicCohortsSectionProps {
  section: NonNullable<PublicPagePayloadDTO['cohortsSection']>;
  isLegacyPage: boolean;
  showIndividualRecords: boolean;
  showCohortsTable: boolean;
  showRemovedTable: boolean;
  showLegacyTable: boolean;
  includeLegacyItd: boolean;
  isSummaryOnly: boolean;
}

export function PublicCohortsSection({
  section,
  isLegacyPage,
  showIndividualRecords,
  showCohortsTable,
  showRemovedTable,
  showLegacyTable,
  includeLegacyItd,
  isSummaryOnly,
}: PublicCohortsSectionProps) {
  const [itdQuery, setItdQuery] = React.useState('');

  const filteredItd = React.useMemo(() => {
    const q = itdQuery.trim().toLowerCase();
    if (!q) return section.legacyItdRows;
    return section.legacyItdRows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.barcode.toLowerCase().includes(q) ||
        r.classLevel.toLowerCase().includes(q) ||
        r.member.toLowerCase().includes(q)
    );
  }, [section.legacyItdRows, itdQuery]);

  return (
    <Stack spacing={2.5}>
      {isLegacyPage && (
        <Alert severity="info" sx={{ borderRadius: '12px' }}>
          Dedicated historical literacy archive covering unregistered legacy batches
          (<code>doherty-cohort-1</code>, <code>doherty-cohort-2</code>, <code>outOfClass</code>),
          legacy <code>itdregistrations</code>, removed/inactive learner flags, and weekly session history.
        </Alert>
      )}

      {section.aggregates && (
        <PublicSectionCard
          title="Cohort Batches & Legacy Academy Overview"
          subtitle="Registered CohortGroups alongside unregistered legacy cohort batches"
        >
          <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile label="Batches Shown" value={section.aggregates.totalBatchesShown} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile label="Legacy Batches" value={section.aggregates.legacyBatchesCount} tone="maroon" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile label="Enrollments" value={section.aggregates.totalEnrollmentsShown} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile label="Active" value={section.aggregates.activeCount} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Removed / Inactive"
                value={section.aggregates.removedCount + section.aggregates.inactiveCount}
                helper={`${section.aggregates.removedCount} removed, ${section.aggregates.inactiveCount} inactive`}
                tone="gold"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Certified"
                value={section.aggregates.certifiedCount}
                helper={`${section.aggregates.laptopsAssignedCount} laptops assigned`}
                tone="slate"
              />
            </Grid>
          </Grid>

          {section.aggregates.batches.length === 0 ? (
            <EmptySectionNotice message="No cohort batches enabled for the current view." />
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Cohort Batch</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Classification</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Enrolled</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Active</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Inactive</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Removed</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Certified</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Laptops</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Attendance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {section.aggregates.batches.map((b) => (
                    <TableRow key={b.cohortType} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {b.displayName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                          {b.cohortType}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {b.isLegacyBatch ? (
                          <Chip size="small" label="Legacy Unregistered" color="secondary" variant="outlined" />
                        ) : (
                          <Chip size="small" label="Registered Group" color="primary" variant="outlined" />
                        )}
                      </TableCell>
                      <TableCell align="right">{b.totalEnrolled.toLocaleString()}</TableCell>
                      <TableCell align="right">{b.activeStudents.toLocaleString()}</TableCell>
                      <TableCell align="right">{b.inactiveStudents.toLocaleString()}</TableCell>
                      <TableCell align="right">{b.removedStudents.toLocaleString()}</TableCell>
                      <TableCell align="right">{b.certifiedStudents.toLocaleString()}</TableCell>
                      <TableCell align="right">{b.laptopsAssigned.toLocaleString()}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {b.presentMarks}/{b.totalMarks} ({b.attendanceRate}%)
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </PublicSectionCard>
      )}

      {!isSummaryOnly && showIndividualRecords && showLegacyTable && (
        <CohortStudentTable
          title="Legacy Unregistered Cohort Batch Rosters"
          subtitle="Learners enrolled in unregistered historical batches (such as doherty-cohort-1, doherty-cohort-2, outOfClass)"
          rows={section.legacyBatchStudentRows}
          totalAvailable={section.totalLegacyRowsAvailable}
          emptyMessage="No legacy cohort student rows match the current filter."
        />
      )}

      {!isSummaryOnly && showIndividualRecords && showRemovedTable && (
        <CohortStudentTable
          title="Removed & Inactive Cohort Learners"
          subtitle="Students marked isRemoved: true or active: false across cohorts"
          rows={section.removedStudentRows}
          totalAvailable={section.totalRemovedRowsAvailable}
          emptyMessage="No removed or inactive cohort learners match the current filter."
          showRemovedAt
        />
      )}

      {!isSummaryOnly && showIndividualRecords && showCohortsTable && (
        <CohortStudentTable
          title="Active Registered Cohort Roster"
          subtitle="Active learners in registered CohortGroup programs"
          rows={section.studentRows}
          totalAvailable={section.totalStudentRowsAvailable}
          emptyMessage="No active registered cohort students match the current filter."
        />
      )}

      {!isSummaryOnly && showIndividualRecords && showLegacyTable && includeLegacyItd && (
        <PublicSectionCard
          title="Legacy ITD Registrations Collection (itdregistrations)"
          subtitle="Historical ITD archive rows (non-PII fields only)"
          actions={
            <TextField
              size="small"
              placeholder="Search legacy ITD..."
              value={itdQuery}
              onChange={(e) => setItdQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon size={15} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ width: { xs: '100%', sm: 220 } }}
            />
          }
        >
          <TruncationBanner
            shown={section.legacyItdRows.length}
            total={section.totalLegacyItdAvailable}
            label="legacy ITD records"
          />
          {filteredItd.length === 0 ? (
            <EmptySectionNotice message="No legacy ITD registration rows found." />
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto', maxHeight: 380 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Gender</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Class Level</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Member</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItd.map((r, idx) => (
                    <TableRow key={`itd-${r.barcode}-${idx}`} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{r.barcode || '-'}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{r.name}</TableCell>
                      <TableCell>{r.gender}</TableCell>
                      <TableCell>{r.classLevel}</TableCell>
                      <TableCell>{r.member}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{r.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </PublicSectionCard>
      )}
    </Stack>
  );
}

interface PublicWeeklyLiteracySectionProps {
  section: NonNullable<PublicPagePayloadDTO['weeklyLiteracySection']>;
  showIndividualRecords: boolean;
  isSummaryOnly: boolean;
}

export function PublicWeeklyLiteracySection({
  section,
  showIndividualRecords,
  isSummaryOnly,
}: PublicWeeklyLiteracySectionProps) {
  const [programFilter, setProgramFilter] = React.useState('all');

  const programs = React.useMemo(
    () => Array.from(new Set(section.weeklyRows.map((r) => r.programName))).sort(),
    [section.weeklyRows]
  );

  const filteredRows = React.useMemo(
    () =>
      programFilter === 'all'
        ? section.weeklyRows
        : section.weeklyRows.filter((r) => r.programName === programFilter),
    [section.weeklyRows, programFilter]
  );

  return (
    <PublicSectionCard
      title="Weekly Literacy Class Breakdown"
      subtitle="Chronological cohort weekly marks and scanner literacy sessions"
      actions={
        !isSummaryOnly && showIndividualRecords && programs.length > 1 ? (
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Program / Batch</InputLabel>
            <Select
              label="Program / Batch"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <MenuItem value="all">All Programs ({programs.length})</MenuItem>
              {programs.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        ) : undefined
      }
    >
      {section.aggregates && (
        <>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Weekly Sessions" value={section.aggregates.totalWeeklySessions} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Present Marks" value={section.aggregates.totalPresentMarks} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Absent Marks" value={section.aggregates.totalAbsentMarks} tone="maroon" />
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 2.4 }}>
              <PublicKpiTile
                label="Avg Present / Session"
                value={section.aggregates.averagePresentPerSession}
                tone="gold"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <PublicKpiTile
                label="Attendance Rate"
                value={`${section.aggregates.attendanceRate}%`}
                tone="slate"
              />
            </Grid>
          </Grid>

          {section.aggregates.scannerClassBreakdown.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
              {section.aggregates.scannerClassBreakdown.map((sc) => (
                <Chip
                  key={sc.classType}
                  size="small"
                  variant="outlined"
                  label={`${sc.classType}: ${sc.count.toLocaleString()} scans (${sc.uniquePatrons.toLocaleString()} unique)`}
                />
              ))}
            </Stack>
          )}
        </>
      )}

      {!isSummaryOnly && showIndividualRecords && (
        <>
          <TruncationBanner
            shown={section.weeklyRows.length}
            total={section.totalWeeklyRowsAvailable}
            label="weekly literacy sessions"
          />
          {filteredRows.length === 0 ? (
            <EmptySectionNotice message="No weekly literacy sessions found in this period." />
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto', maxHeight: 440 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Week</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Session Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Cohort Batch / Program</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Source</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Present</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Absent</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Rate %</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRows.map((w) => (
                    <TableRow key={w.sessionKey} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{w.weekLabel}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{w.date}</TableCell>
                      <TableCell>{w.programName}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={w.source === 'cohort' ? 'Cohort Roll' : 'Scanner'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">{w.presentCount.toLocaleString()}</TableCell>
                      <TableCell align="right">{w.absentCount.toLocaleString()}</TableCell>
                      <TableCell align="right">{w.totalMarked.toLocaleString()}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{w.attendanceRate}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}
    </PublicSectionCard>
  );
}
