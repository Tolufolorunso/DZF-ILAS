'use client';

import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Alert from '@mui/material/Alert';

import { dzfColors } from '@/theme/colors';
import { DZFButton } from '@/components/ui/DZFButton';
import { DZFBadge } from '@/components/ui/DZFBadge';
import { PrinterIcon, UsersIcon, CloseIcon } from '@/components/ui/DZFIcons';
import type { CohortGroupWithStats, OverallCohortStats } from '@/lib/cohorts/service';

export interface CohortStatsPrintDialogProps {
  open: boolean;
  onClose: () => void;
  cohorts: CohortGroupWithStats[];
  overallStats: OverallCohortStats;
  preparedBy: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function CohortStatsPrintDialog({
  open,
  onClose,
  cohorts,
  overallStats,
  preparedBy,
}: CohortStatsPrintDialogProps) {
  const [hideEmptyCohorts, setHideEmptyCohorts] = React.useState<boolean>(false);
  const [printing, setPrinting] = React.useState<boolean>(false);
  const [printError, setPrintError] = React.useState<string | null>(null);

  const visibleCohorts = React.useMemo(() => {
    if (!hideEmptyCohorts) return cohorts;
    return cohorts.filter((c) => c.stats.totalStudents > 0);
  }, [cohorts, hideEmptyCohorts]);

  const graduationRate =
    overallStats.totalEnrollments > 0
      ? Math.round((overallStats.certifiedStudents / overallStats.totalEnrollments) * 100)
      : 0;

  const generatedAtLabel = React.useMemo(() => {
    if (!open) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  }, [open]);

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    setPrinting(true);
    setPrintError(null);

    try {
      let iframe = document.getElementById('dzf-cohort-stats-print-iframe') as HTMLIFrameElement | null;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'dzf-cohort-stats-print-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0px';
        iframe.style.height = '0px';
        iframe.style.border = '0';
        iframe.style.visibility = 'hidden';
        iframe.setAttribute('aria-hidden', 'true');
        document.body.appendChild(iframe);
      }

      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        window.print();
        setPrinting(false);
        return;
      }

      const rowsHtml = visibleCohorts
        .map(
          (c, idx) => `
          <tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
            <td>
              <div style="font-weight:700;color:#17324d;">${escapeHtml(c.displayName || c.cohortType)}</div>
              <div style="font-size:10px;color:#64748b;font-family:monospace;">${escapeHtml(c.cohortType)}</div>
            </td>
            <td style="text-align:center;">
              <span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;background:${c.active ? '#dcfce7' : '#fee2e2'};color:${c.active ? '#166534' : '#991b1b'};">
                ${c.active ? 'Active' : 'Ended'}
              </span>
            </td>
            <td style="text-align:right;font-weight:700;color:#17324d;">${c.stats.totalStudents}</td>
            <td style="text-align:right;color:#166534;font-weight:600;">${c.stats.activeStudents}</td>
            <td style="text-align:right;color:#8b5e0b;font-weight:600;">${c.stats.certifiedStudents}</td>
            <td style="text-align:right;color:#64748b;">${c.stats.removedStudents}</td>
            <td style="text-align:right;font-weight:600;">${c.stats.attendanceRate}% <span style="font-size:10px;color:#64748b;font-weight:400;">(${c.stats.totalAttendanceRecords})</span></td>
          </tr>`
        )
        .join('');

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>All Cohorts Student &amp; Attendance Statistics - DZF-ILAS</title>
            <style>
              @page {
                size: A4 portrait;
                margin: 14mm;
              }
              *, *::before, *::after {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              body {
                margin: 0;
                padding: 0;
                font-family: 'Segoe UI', Roboto, Arial, sans-serif;
                color: #0f172a;
                background: #ffffff;
                font-size: 12px;
                line-height: 1.45;
              }
              .header {
                text-align: center;
                border-bottom: 2px solid #6f1111;
                padding-bottom: 12px;
                margin-bottom: 16px;
              }
              .org {
                font-size: 18px;
                font-weight: 800;
                color: #6f1111;
                letter-spacing: 1px;
              }
              .sub {
                font-size: 11px;
                font-weight: 700;
                color: #17324d;
                letter-spacing: 1.5px;
                margin-top: 2px;
              }
              .title {
                font-size: 14px;
                font-weight: 800;
                color: #0b1d2e;
                margin-top: 8px;
              }
              .meta {
                display: flex;
                justify-content: space-between;
                font-size: 10.5px;
                color: #475569;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 6px;
                padding: 8px 12px;
                margin-bottom: 14px;
              }
              .kpis {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 10px;
                margin-bottom: 18px;
              }
              .kpi {
                border: 1px solid #cbd5e1;
                border-top: 3px solid #17324d;
                border-radius: 6px;
                padding: 10px;
                background: #ffffff;
              }
              .kpi.maroon { border-top-color: #6f1111; }
              .kpi.green { border-top-color: #16a34a; }
              .kpi.gold { border-top-color: #cca349; }
              .kpi-label {
                font-size: 9.5px;
                font-weight: 700;
                color: #64748b;
                text-transform: uppercase;
              }
              .kpi-val {
                font-size: 20px;
                font-weight: 800;
                color: #17324d;
                margin: 4px 0 2px;
              }
              .kpi.maroon .kpi-val { color: #6f1111; }
              .kpi-sub {
                font-size: 9.5px;
                color: #64748b;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                border: 1px solid #cbd5e1;
              }
              th {
                background: #17324d;
                color: #ffffff;
                font-size: 10.5px;
                font-weight: 700;
                padding: 8px 10px;
                text-align: left;
              }
              td {
                padding: 7px 10px;
                border-bottom: 1px solid #e2e8f0;
                font-size: 11px;
              }
              tfoot td {
                background: #f1f5f9;
                font-weight: 800;
                border-top: 2px solid #17324d;
                color: #0b1d2e;
              }
              .footer {
                margin-top: 22px;
                padding-top: 10px;
                border-top: 1px solid #e2e8f0;
                display: flex;
                justify-content: space-between;
                font-size: 10px;
                color: #64748b;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="org">DZUELS EDUCATIONAL FOUNDATION</div>
              <div class="sub">INTEGRATED LIBRARY &amp; ADMINISTRATIVE SYSTEM (DZF-ILAS)</div>
              <div class="title">ACADEMY COHORTS - STUDENT TOTALS &amp; PERFORMANCE SUMMARY</div>
            </div>

            <div class="meta">
              <div><strong>Prepared By:</strong> ${escapeHtml(preparedBy)}</div>
              <div><strong>Scope:</strong> ${visibleCohorts.length} of ${overallStats.totalCohorts} Cohorts (${overallStats.cohortsWithStudents} with Students)</div>
              <div><strong>Generated:</strong> ${escapeHtml(generatedAtLabel)}</div>
            </div>

            <div class="kpis">
              <div class="kpi maroon">
                <div class="kpi-label">Total Students (All)</div>
                <div class="kpi-val">${overallStats.totalEnrollments}</div>
                <div class="kpi-sub">${overallStats.uniqueStudents} unique students</div>
              </div>
              <div class="kpi green">
                <div class="kpi-label">Active Learners</div>
                <div class="kpi-val">${overallStats.activeStudents}</div>
                <div class="kpi-sub">${overallStats.removedStudents} removed / inactive</div>
              </div>
              <div class="kpi gold">
                <div class="kpi-label">Certified Graduates</div>
                <div class="kpi-val">${overallStats.certifiedStudents}</div>
                <div class="kpi-sub">${graduationRate}% graduation rate</div>
              </div>
              <div class="kpi">
                <div class="kpi-label">Attendance Rate</div>
                <div class="kpi-val">${overallStats.attendanceRate}%</div>
                <div class="kpi-sub">${overallStats.totalAttendanceRecords} session check-ins</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Cohort Batch</th>
                  <th style="text-align:center;">Status</th>
                  <th style="text-align:right;">Total Students</th>
                  <th style="text-align:right;">Active</th>
                  <th style="text-align:right;">Certified</th>
                  <th style="text-align:right;">Removed</th>
                  <th style="text-align:right;">Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2">TOTAL ACROSS ALL COHORTS (${overallStats.uniqueStudents} unique students)</td>
                  <td style="text-align:right;">${overallStats.totalEnrollments}</td>
                  <td style="text-align:right;">${overallStats.activeStudents}</td>
                  <td style="text-align:right;">${overallStats.certifiedStudents}</td>
                  <td style="text-align:right;">${overallStats.removedStudents}</td>
                  <td style="text-align:right;">${overallStats.attendanceRate}% (${overallStats.totalAttendanceRecords})</td>
                </tr>
              </tfoot>
            </table>

            <div class="footer">
              <div>Dzuels Educational Foundation - Digital Literacy Academy</div>
              <div>Official Institutional Statistics Printout</div>
            </div>
          </body>
        </html>
      `;

      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      setTimeout(() => {
        try {
          const iframeWin = iframe?.contentWindow;
          if (iframeWin) {
            iframeWin.focus();
            iframeWin.print();
          } else {
            window.print();
          }
        } catch (printErr) {
          console.error('Error invoking cohort stats print:', printErr);
          window.print();
        } finally {
          setPrinting(false);
        }
      }, 250);
    } catch (err) {
      console.error('Failed to print cohort stats:', err);
      setPrintError('Could not initialize print preview. Please try again.');
      setPrinting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 2.5,
          border: `1px solid ${dzfColors.surfaces.border}`,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1.5, pt: 2.5, px: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <UsersIcon size={22} color={dzfColors.maroon[900]} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
              All Cohorts Statistics &amp; Student Totals Report
            </Typography>
          </Box>
          <DZFBadge variant="info" label={`${overallStats.totalEnrollments} Total Enrollments`} size="small" />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mt: 0.75,
          }}
        >
          <Typography variant="body2" sx={{ color: dzfColors.surfaces.textMuted }}>
            Complete student counts, active learners, certifications, and attendance breakdown across all {overallStats.totalCohorts} cohorts.
          </Typography>
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={hideEmptyCohorts}
                onChange={(e) => setHideEmptyCohorts(e.target.checked)}
              />
            }
            label={
              <Typography variant="caption" sx={{ fontWeight: 600, color: dzfColors.navy[900] }}>
                Hide empty batches (0 students)
              </Typography>
            }
          />
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 3, backgroundColor: '#f8fafc', overflowY: 'auto' }}>
        {printError && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }} onClose={() => setPrintError(null)}>
            {printError}
          </Alert>
        )}

        {/* Executive Printable Preview Surface */}
        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            backgroundColor: '#ffffff',
            borderRadius: 2,
            border: `1px solid ${dzfColors.surfaces.border}`,
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
          }}
        >
          {/* Institutional Header */}
          <Box sx={{ textAlign: 'center', pb: 2, mb: 2.5, borderBottom: `2px solid ${dzfColors.maroon[900]}` }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.maroon[900], letterSpacing: '0.06em' }}>
              DZUELS EDUCATIONAL FOUNDATION
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.navy[700], letterSpacing: '0.08em', display: 'block' }}>
              DIGITAL LITERACY ACADEMY - COHORT SUMMARY REPORT
            </Typography>
            <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
              Prepared by {preparedBy} • {generatedAtLabel}
            </Typography>
          </Box>

          {/* 4 Headline Stat Boxes */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
              gap: 1.5,
              mb: 3,
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: `1px solid ${dzfColors.maroon[200]}`,
                borderTop: `3px solid ${dzfColors.maroon[900]}`,
                backgroundColor: '#fdf9f9',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.surfaces.textSecondary, display: 'block' }}>
                TOTAL STUDENTS (ALL)
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.maroon[900], my: 0.3 }}>
                {overallStats.totalEnrollments}
              </Typography>
              <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                {overallStats.uniqueStudents} unique students
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: `1px solid ${dzfColors.surfaces.border}`,
                borderTop: `3px solid ${dzfColors.status.success.button}`,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.surfaces.textSecondary, display: 'block' }}>
                ACTIVE LEARNERS
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900], my: 0.3 }}>
                {overallStats.activeStudents}
              </Typography>
              <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                {overallStats.removedStudents} removed / inactive
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: `1px solid ${dzfColors.surfaces.border}`,
                borderTop: `3px solid ${dzfColors.gold[500]}`,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.surfaces.textSecondary, display: 'block' }}>
                CERTIFIED GRADUATES
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.gold[700], my: 0.3 }}>
                {overallStats.certifiedStudents}
              </Typography>
              <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                {graduationRate}% graduation rate
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: `1px solid ${dzfColors.surfaces.border}`,
                borderTop: `3px solid ${dzfColors.navy[700]}`,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: dzfColors.surfaces.textSecondary, display: 'block' }}>
                OVERALL ATTENDANCE
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[700], my: 0.3 }}>
                {overallStats.attendanceRate}%
              </Typography>
              <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
                {overallStats.totalAttendanceRecords} session check-ins
              </Typography>
            </Box>
          </Box>

          {/* Detailed Breakdown Table */}
          <TableContainer sx={{ border: `1px solid ${dzfColors.surfaces.border}`, borderRadius: 1.5 }}>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: dzfColors.navy[700],
                    '& th': { color: '#ffffff', fontWeight: 700, fontSize: '0.75rem', py: 1.1 },
                  }}
                >
                  <TableCell>Cohort Batch</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="right">Total Students</TableCell>
                  <TableCell align="right">Active</TableCell>
                  <TableCell align="right">Certified</TableCell>
                  <TableCell align="right">Removed</TableCell>
                  <TableCell align="right">Attendance Rate</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleCohorts.map((c) => (
                  <TableRow key={c.cohortType} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: dzfColors.navy[900], lineHeight: 1.2 }}>
                        {c.displayName || c.cohortType}
                      </Typography>
                      <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted, fontFamily: 'monospace' }}>
                        {c.cohortType}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        size="small"
                        label={c.active ? 'Active' : 'Ended'}
                        sx={{
                          height: 20,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          backgroundColor: c.active ? 'rgba(46, 125, 50, 0.12)' : 'rgba(198, 40, 40, 0.12)',
                          color: c.active ? '#1b5e20' : '#b71c1c',
                        }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                      {c.stats.totalStudents}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#166534' }}>
                      {c.stats.activeStudents}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: dzfColors.gold[700] }}>
                      {c.stats.certifiedStudents}
                    </TableCell>
                    <TableCell align="right" sx={{ color: dzfColors.surfaces.textMuted }}>
                      {c.stats.removedStudents}
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" component="span" sx={{ fontWeight: 700, color: dzfColors.navy[700] }}>
                        {c.stats.attendanceRate}%
                      </Typography>{' '}
                      <Typography variant="caption" component="span" sx={{ color: dzfColors.surfaces.textMuted }}>
                        ({c.stats.totalAttendanceRecords})
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}

                {/* Grand Totals Footer Row */}
                <TableRow
                  sx={{
                    backgroundColor: '#f1f5f9',
                    '& td': {
                      fontWeight: 800,
                      color: dzfColors.navy[900],
                      borderTop: `2px solid ${dzfColors.navy[700]}`,
                      py: 1.2,
                    },
                  }}
                >
                  <TableCell colSpan={2}>
                    TOTAL ACROSS ALL COHORTS ({overallStats.uniqueStudents} unique students)
                  </TableCell>
                  <TableCell align="right">{overallStats.totalEnrollments}</TableCell>
                  <TableCell align="right">{overallStats.activeStudents}</TableCell>
                  <TableCell align="right">{overallStats.certifiedStudents}</TableCell>
                  <TableCell align="right">{overallStats.removedStudents}</TableCell>
                  <TableCell align="right">
                    {overallStats.attendanceRate}% ({overallStats.totalAttendanceRecords})
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, px: 3, justifyContent: 'space-between', backgroundColor: '#ffffff' }}>
        <Button variant="text" onClick={onClose} startIcon={<CloseIcon size={16} />} sx={{ color: dzfColors.surfaces.textSecondary }}>
          Close
        </Button>

        <DZFButton
          variant="primary"
          size="small"
          onClick={handlePrint}
          loading={printing}
          startIcon={<PrinterIcon size={16} />}
        >
          Print / Save PDF Report
        </DZFButton>
      </DialogActions>
    </Dialog>
  );
}

export default CohortStatsPrintDialog;
