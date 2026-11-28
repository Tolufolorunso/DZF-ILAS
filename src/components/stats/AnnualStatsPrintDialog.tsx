'use client';

import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Switch from '@mui/material/Switch';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import { dzfColors } from '@/theme/colors';
import { DZFButton } from '@/components/ui/DZFButton';
import { PrinterIcon, CloseIcon, ActivityIcon } from '@/components/ui/DZFIcons';
import type { AnnualStatsReportDTO } from '@/lib/stats/annualStatsService';

export type ReportDetailLevel = 'summary' | 'full';

export interface AnnualStatsPrintDialogProps {
  open: boolean;
  onClose: () => void;
  report: AnnualStatsReportDTO;
  initialDetailLevel: ReportDetailLevel;
  preparedBy: string;
}

interface PrintSectionOption {
  key: string;
  label: string;
  defaultSummary: boolean;
}

const PRINT_SECTIONS: PrintSectionOption[] = [
  { key: 'scorecard', label: 'Institutional Performance Scorecard & Rates', defaultSummary: true },
  { key: 'comparisons', label: 'Period Growth & Comparison Matrix', defaultSummary: true },
  { key: 'patrons', label: 'Patron Registrations, Schools & Demographics', defaultSummary: true },
  { key: 'attendance', label: 'Literacy Class & Facility Attendance', defaultSummary: true },
  { key: 'circulation', label: 'Book Circulation, Unique Titles & Holds', defaultSummary: true },
  { key: 'summaries', label: 'Book Summaries & Top 10 Reading Students', defaultSummary: true },
  { key: 'catalog', label: 'Library Catalog & Asset Inventory', defaultSummary: true },
  { key: 'cohorts', label: 'Digital Literacy Cohorts & Certificates', defaultSummary: true },
  { key: 'competitions', label: 'Reading & Academic Competitions', defaultSummary: false },
  { key: 'transcomm', label: 'TransComm Knowledge Hub & Events Calendar', defaultSummary: false },
  { key: 'operations', label: 'Staff Governance, Tasks & Requisitions', defaultSummary: false },
  { key: 'monthly', label: '12-Month Chronological Trend Matrix', defaultSummary: false },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtNum(n: number): string {
  return n.toLocaleString();
}

function fmtDelta(delta: number, pct: number | null): string {
  const sign = delta > 0 ? '+' : '';
  const pctStr = pct !== null ? ` (${pct > 0 ? '+' : ''}${pct}%)` : '';
  return `${sign}${fmtNum(delta)}${pctStr}`;
}

export function AnnualStatsPrintDialog({
  open,
  onClose,
  report,
  initialDetailLevel,
  preparedBy,
}: AnnualStatsPrintDialogProps) {
  const [detailLevel, setDetailLevel] = React.useState<ReportDetailLevel>(initialDetailLevel);
  const [hideEmptySections, setHideEmptySections] = React.useState<boolean>(true);
  const [selectedSections, setSelectedSections] = React.useState<string[]>(
    PRINT_SECTIONS.map((s) => s.key)
  );
  const [printing, setPrinting] = React.useState(false);
  const [printError, setPrintError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setDetailLevel(initialDetailLevel);
      setPrintError(null);
    }
  }, [open, initialDetailLevel]);

  const toggleSection = (key: string) => {
    setSelectedSections((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    setPrinting(true);
    setPrintError(null);

    try {
      let iframe = document.getElementById('dzf-annual-stats-print-iframe') as HTMLIFrameElement | null;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'dzf-annual-stats-print-iframe';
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

      const isIncluded = (key: string) => selectedSections.includes(key);
      const isFull = detailLevel === 'full';
      const nowLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(report.meta.asOfDate));

      const sectionsHtml: string[] = [];

      // 1. Performance Scorecard
      if (isIncluded('scorecard')) {
        sectionsHtml.push(`
          <div class="section-block">
            <h2 class="section-title">1. Institutional Performance Scorecard</h2>
            <div class="kpi-grid">
              <div class="kpi-box"><div class="kpi-val">${report.performance.onTimeReturnRate}%</div><div class="kpi-lbl">On-Time Loan Return Rate</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.summaryApprovalRate}%</div><div class="kpi-lbl">Book Summary Approval Rate</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.patronEngagementRate}%</div><div class="kpi-lbl">Active Patron Engagement</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.cohortCertificationRate}%</div><div class="kpi-lbl">Cohort Certification Rate</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.taskCompletionRate}%</div><div class="kpi-lbl">Staff Task Completion Rate</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.collectionTurnoverRate}x</div><div class="kpi-lbl">Collection Turnover Ratio</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.avgLoanDurationDays}d</div><div class="kpi-lbl">Avg Loan Duration</div></div>
              <div class="kpi-box"><div class="kpi-val">${report.performance.requisitionFulfillmentRate}%</div><div class="kpi-lbl">Requisition Fulfillment Rate</div></div>
            </div>
          </div>
        `);
      }

      // 2. Executive Cross-Domain Overview Table (Always helpful in Summary, also in Full)
      sectionsHtml.push(`
        <div class="section-block">
          <h2 class="section-title">2. Executive Cross-Domain Overview</h2>
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th class="num">Period Activity</th>
                <th class="num">Cumulative / Stock</th>
                <th>Key Performance Highlight</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Patrons & Beneficiaries</strong></td>
                <td class="num">+${fmtNum(report.patrons.newRegistrations)} registered</td>
                <td class="num">${fmtNum(report.patrons.cumulativeTotalAtCutoff)} total</td>
                <td>${fmtNum(report.patrons.activeTotalAtCutoff)} active (${fmtNum(report.patrons.cumulativeByType.student)} students)</td>
              </tr>
              <tr>
                <td><strong>Literacy & Facility Attendance</strong></td>
                <td class="num">${fmtNum(report.attendance.totalCheckIns)} check-ins</td>
                <td class="num">${fmtNum(report.attendance.uniquePatrons)} unique patrons</td>
                <td>Literacy: ${fmtNum(report.attendance.literacyCheckIns)} | Library Visits: ${fmtNum(report.attendance.libraryVisitCheckIns)} | Cohort Marks: ${fmtNum(report.attendance.cohortSessionAttendance.presentMarksInPeriod)}</td>
              </tr>
              <tr>
                <td><strong>Book Circulation & Loans</strong></td>
                <td class="num">${fmtNum(report.circulation.totalCheckouts)} loans (${fmtNum(report.circulation.uniqueBooksBorrowed)} unique titles)</td>
                <td class="num">${fmtNum(report.circulation.returnsProcessed)} returned</td>
                <td>${report.performance.onTimeReturnRate}% on-time returns | ${fmtNum(report.circulation.overdueCount)} overdue | ${fmtNum(report.circulation.returnPointsAwarded)} pts awarded</td>
              </tr>
              <tr>
                <td><strong>Book Summaries & Reading Awards</strong></td>
                <td class="num">${fmtNum(report.summaries.submitted)} submitted</td>
                <td class="num">${fmtNum(report.summaries.approved)} approved</td>
                <td>${report.summaries.approvalRate}% approval rate | ${fmtNum(report.summaries.totalPointsAwarded)} pts awarded</td>
              </tr>
              <tr>
                <td><strong>Library Catalog & Asset Inventory</strong></td>
                <td class="num">+${fmtNum(report.catalogAndInventory.titlesAddedInPeriod)} books | +${fmtNum(report.catalogAndInventory.inventory.itemsAddedInPeriod)} assets</td>
                <td class="num">${fmtNum(report.catalogAndInventory.cumulativeTitles)} titles (${fmtNum(report.catalogAndInventory.cumulativeCopiesTotal)} copies)</td>
                <td>${fmtNum(report.catalogAndInventory.cumulativeCopiesAvailable)} copies available | ${fmtNum(report.catalogAndInventory.inventory.totalUnitsCumulative)} inventory units</td>
              </tr>
              <tr>
                <td><strong>Digital Literacy Cohorts & Certificates</strong></td>
                <td class="num">+${fmtNum(report.cohortsAndCertificates.enrollmentsInPeriod)} enrolled | ${fmtNum(report.cohortsAndCertificates.certificatesIssuedInPeriod)} certs</td>
                <td class="num">${fmtNum(report.cohortsAndCertificates.cumulativeEnrolled)} cumulative</td>
                <td>${fmtNum(report.cohortsAndCertificates.cumulativeActiveStudents)} active | ${fmtNum(report.cohortsAndCertificates.cumulativeCertifiedStudents)} certified | ${fmtNum(report.cohortsAndCertificates.activeBatchesCumulative)} active batches</td>
              </tr>
              <tr>
                <td><strong>Reading Competitions</strong></td>
                <td class="num">${fmtNum(report.competitions.entriesInPeriod)} entries</td>
                <td class="num">${fmtNum(report.competitions.uniqueParticipants)} participants</td>
                <td>${fmtNum(report.competitions.teacherVerifiedCount)} verified | Avg score: ${report.competitions.averageGrade}</td>
              </tr>
              <tr>
                <td><strong>TransComm Hub & Calendar Events</strong></td>
                <td class="num">${fmtNum(report.transcommAndEvents.articlesPublishedInPeriod)} articles | ${fmtNum(report.transcommAndEvents.eventsInPeriod)} events</td>
                <td class="num">${fmtNum(report.transcommAndEvents.articlesTotalCumulative)} articles (${fmtNum(report.transcommAndEvents.articlesTotalViewsCumulative)} views)</td>
                <td>${fmtNum(report.transcommAndEvents.eventsTotalCumulative)} calendar milestones total</td>
              </tr>
              <tr>
                <td><strong>Staff Operations & Governance</strong></td>
                <td class="num">${fmtNum(report.operations.tasksCompletedInPeriod)}/${fmtNum(report.operations.tasksCreatedInPeriod)} tasks</td>
                <td class="num">${fmtNum(report.operations.staffActiveCumulative)} active staff</td>
                <td>${fmtNum(report.operations.requisitionsFulfilledInPeriod)}/${fmtNum(report.operations.requisitionsInPeriod)} requisitions fulfilled</td>
              </tr>
            </tbody>
          </table>
        </div>
      `);

      // 3. Period Comparison Deltas
      if (isIncluded('comparisons')) {
        const d = report.comparisons.deltas;
        sectionsHtml.push(`
          <div class="section-block">
            <h2 class="section-title">3. Period Growth Comparison (${escapeHtml(report.meta.comparisonLabel)})</h2>
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th class="num">Current Window</th>
                  <th class="num">Prior (${escapeHtml(report.comparisons.previousPeriodLabel)})</th>
                  <th class="num">Net Change</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>New Patrons Registered</td><td class="num">${fmtNum(d.newPatrons.current)}</td><td class="num">${fmtNum(d.newPatrons.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.newPatrons.delta, d.newPatrons.deltaPercent))}</td></tr>
                <tr><td>Catalog Books Acquired</td><td class="num">${fmtNum(d.booksAdded.current)}</td><td class="num">${fmtNum(d.booksAdded.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.booksAdded.delta, d.booksAdded.deltaPercent))}</td></tr>
                <tr><td>Book Loans Issued</td><td class="num">${fmtNum(d.totalCheckouts.current)}</td><td class="num">${fmtNum(d.totalCheckouts.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.totalCheckouts.delta, d.totalCheckouts.deltaPercent))}</td></tr>
                <tr><td>Unique Titles Borrowed</td><td class="num">${fmtNum(d.uniqueBooksBorrowed.current)}</td><td class="num">${fmtNum(d.uniqueBooksBorrowed.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.uniqueBooksBorrowed.delta, d.uniqueBooksBorrowed.deltaPercent))}</td></tr>
                <tr><td>Facility & Literacy Check-ins</td><td class="num">${fmtNum(d.totalCheckIns.current)}</td><td class="num">${fmtNum(d.totalCheckIns.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.totalCheckIns.delta, d.totalCheckIns.deltaPercent))}</td></tr>
                <tr><td>Approved Book Summaries</td><td class="num">${fmtNum(d.summariesApproved.current)}</td><td class="num">${fmtNum(d.summariesApproved.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.summariesApproved.delta, d.summariesApproved.deltaPercent))}</td></tr>
                <tr><td>Cohort Student Enrollments</td><td class="num">${fmtNum(d.cohortEnrollments.current)}</td><td class="num">${fmtNum(d.cohortEnrollments.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.cohortEnrollments.delta, d.cohortEnrollments.deltaPercent))}</td></tr>
                <tr><td>Certificates Issued</td><td class="num">${fmtNum(d.certificatesIssued.current)}</td><td class="num">${fmtNum(d.certificatesIssued.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.certificatesIssued.delta, d.certificatesIssued.deltaPercent))}</td></tr>
                <tr><td>Operational Calendar Events</td><td class="num">${fmtNum(d.eventsHeld.current)}</td><td class="num">${fmtNum(d.eventsHeld.previous)}</td><td class="num">${escapeHtml(fmtDelta(d.eventsHeld.delta, d.eventsHeld.deltaPercent))}</td></tr>
              </tbody>
            </table>
          </div>
        `);
      }

      // 4. Literacy Class & Student Attendance Breakdown (Summary + Full)
      if (isIncluded('attendance')) {
        const lit = report.attendance.literacySummary;
        const batchAttRows = report.attendance.cohortBatchBreakdown
          .map(
            (cb) => `
            <tr>
              <td><strong>${escapeHtml(cb.displayName)}</strong></td>
              <td class="num">${fmtNum(cb.uniqueStudentsPresent)}</td>
              <td class="num">${fmtNum(cb.presentMarks)}</td>
              <td class="num">${fmtNum(cb.absentMarks)}</td>
              <td class="num"><strong>${cb.attendanceRate}%</strong></td>
            </tr>
          `
          )
          .join('');
        const gradeRows = report.attendance.byStudentClassGrade
          .map(
            (gr) => `
            <tr>
              <td><strong>${escapeHtml(gr.classGrade)}</strong></td>
              <td class="num">${fmtNum(gr.uniqueStudents)}</td>
              <td class="num">${fmtNum(gr.literacyCheckIns)}</td>
              <td class="num">${fmtNum(gr.cohortPresentMarks)}</td>
              <td class="num">${fmtNum(gr.libraryVisits)}</td>
              <td class="num"><strong>${fmtNum(gr.totalAttended)}</strong></td>
            </tr>
          `
          )
          .join('');
        const typeRows = isFull
          ? report.attendance.byClassType
              .map(
                (t) =>
                  `<tr><td>${escapeHtml(t.label)}</td><td class="num">${fmtNum(t.count)}</td><td class="num">${fmtNum(t.uniquePatrons)}</td><td class="num">${fmtNum(t.points)}</td></tr>`
              )
              .join('')
          : '';
        const sessionRows = report.attendance.topSessions
          .map(
            (s) => `
            <tr>
              <td>${escapeHtml(s.className)}</td>
              <td>${escapeHtml(s.classType)}</td>
              <td class="num">${fmtNum(s.count)}</td>
              <td class="num">${fmtNum(s.uniquePatrons)}</td>
            </tr>
          `
          )
          .join('');
        const weeklyLimit = isFull ? 120 : 18;
        const weeklyRows = report.attendance.weeklyClasses
          .slice(-weeklyLimit)
          .map(
            (wk) => `
            <tr>
              <td><strong>${escapeHtml(wk.weekLabel)}</strong></td>
              <td>${escapeHtml(wk.date)}</td>
              <td>${escapeHtml(wk.programName)}</td>
              <td class="num">${fmtNum(wk.presentCount)}</td>
              <td class="num">${fmtNum(wk.absentCount)}</td>
              <td class="num">${fmtNum(wk.totalMarked)}</td>
              <td class="num"><strong>${wk.attendanceRate}%</strong></td>
            </tr>
          `
          )
          .join('');
        const studentRows = isFull
          ? report.attendance.studentBreakdown
              .slice(0, 100)
              .map(
                (stu, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong>${escapeHtml(stu.fullName)}</strong><br/><span style="color:#64748b;font-size:9px;">${escapeHtml(stu.patronBarcode)}</span></td>
                  <td>${escapeHtml(stu.classGrade)}${stu.schoolName ? `<br/><span style="color:#64748b;font-size:9px;">${escapeHtml(stu.schoolName)}</span>` : ''}</td>
                  <td class="num">${fmtNum(stu.literacyCheckIns)}</td>
                  <td class="num">${fmtNum(stu.cohortPresentMarks)} / ${fmtNum(stu.cohortPresentMarks + stu.cohortAbsentMarks)} (${stu.cohortAttendanceRate}%)</td>
                  <td class="num">${fmtNum(stu.libraryVisits)}</td>
                  <td class="num"><strong>${fmtNum(stu.totalAttended)}</strong></td>
                </tr>
              `
              )
              .join('')
          : '';

        const hasAttendanceActivity =
          report.attendance.totalCheckIns > 0 ||
          report.attendance.cohortSessionAttendance.totalMarksInPeriod > 0;

        if (!hideEmptySections || hasAttendanceActivity) {
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Literacy Class & Student Attendance Breakdown</h2>
              <p class="sub-line">
                Combined Literacy & Cohort Attendance: <strong>${fmtNum(lit.combinedLiteracyAttendance)}</strong> (${fmtNum(lit.combinedUniqueLiteracyStudents)} unique students)
                | Literacy Scanner Scans: <strong>${fmtNum(lit.literacyScannerCheckIns)}</strong> (${fmtNum(lit.literacyUniqueStudents)} students)
                | Cohort Academy Rate: <strong>${lit.cohortAttendanceRate}%</strong> (${fmtNum(lit.cohortPresentMarks)} present / ${fmtNum(lit.cohortPresentMarks + lit.cohortAbsentMarks)} marked)
                | All Unique Attending Patrons: <strong>${fmtNum(lit.totalUniqueAttendingPatrons)}</strong>
              </p>
              ${
                typeRows
                  ? `<p class="sub-line" style="margin-top:6px;"><strong>Attendance by Program Category:</strong></p>
                     <table><thead><tr><th>Program / Class Category</th><th class="num">Check-ins</th><th class="num">Unique Patrons</th><th class="num">Points Awarded</th></tr></thead><tbody>${typeRows}</tbody></table>`
                  : ''
              }
              ${
                sessionRows
                  ? `<p class="sub-line" style="margin-top:6px;"><strong>Literacy & Library Sessions:</strong></p>
                     <table><thead><tr><th>Session Name</th><th>Type</th><th class="num">Check-ins</th><th class="num">Unique Patrons</th></tr></thead><tbody>${sessionRows}</tbody></table>`
                  : ''
              }
              ${
                batchAttRows
                  ? `<p class="sub-line" style="margin-top:8px;"><strong>Digital Literacy Cohort Attendance by Batch:</strong></p>
                     <table><thead><tr><th>Cohort Batch</th><th class="num">Unique Students</th><th class="num">Present Marks</th><th class="num">Absent Marks</th><th class="num">Attendance Rate</th></tr></thead><tbody>${batchAttRows}</tbody></table>`
                  : ''
              }
              ${
                gradeRows
                  ? `<p class="sub-line" style="margin-top:8px;"><strong>Student Attendance by Class / Grade:</strong></p>
                     <table><thead><tr><th>Class / Grade</th><th class="num">Unique Students</th><th class="num">Literacy Scans</th><th class="num">Cohort Present</th><th class="num">Library Visits</th><th class="num">Total Attended</th></tr></thead><tbody>${gradeRows}</tbody></table>`
                  : ''
              }
              ${
                weeklyRows
                  ? `<p class="sub-line" style="margin-top:8px;"><strong>Weekly Literacy Class Schedule (${fmtNum(report.attendance.weeklySummary.totalSessions)} sessions | Avg ${report.attendance.weeklySummary.averagePresentPerSession} present / week | Weekly Rate: ${report.attendance.weeklySummary.averageAttendanceRate}%):</strong></p>
                     <table><thead><tr><th>Week</th><th>Date</th><th>Program / Cohort</th><th class="num">Present</th><th class="num">Absent</th><th class="num">Total</th><th class="num">Rate</th></tr></thead><tbody>${weeklyRows}</tbody></table>`
                  : `<p class="empty-note">No weekly literacy class sessions recorded in this period.</p>`
              }
              ${
                studentRows
                  ? `<p class="sub-line" style="margin-top:8px;"><strong>Student Attendance Breakdown (Top ${Math.min(100, report.attendance.studentBreakdown.length)} of ${fmtNum(lit.totalUniqueAttendingPatrons)}):</strong></p>
                     <table><thead><tr><th>#</th><th>Student Name & Barcode</th><th>Class & School</th><th class="num">Literacy</th><th class="num">Cohort Present/Marked</th><th class="num">Library</th><th class="num">Total</th></tr></thead><tbody>${studentRows}</tbody></table>`
                  : ''
              }
            </div>
          `);
        }
      }

      // 5. Top 10 Reading Students (Included in Summary + Full)
      if (isIncluded('summaries') && (!hideEmptySections || report.topReadingStudents.length > 0)) {
        const rows = report.topReadingStudents
          .map(
            (s) => `
            <tr>
              <td>#${s.rank}</td>
              <td><strong>${escapeHtml(s.fullName)}</strong></td>
              <td>${escapeHtml(s.patronBarcode)}</td>
              <td>${escapeHtml(s.classGrade || '-')}</td>
              <td class="num">${fmtNum(s.booksReturnedCount)} (${fmtNum(s.uniqueBooksCount)})</td>
              <td class="num">${fmtNum(s.summariesApprovedCount)}</td>
              <td class="num"><strong>${fmtNum(s.totalPoints)} pts</strong></td>
            </tr>
          `
          )
          .join('');
        sectionsHtml.push(`
          <div class="section-block">
            <h2 class="section-title">Top 10 Reading & Book Summary Students</h2>
            ${
              rows
                ? `<table>
                    <thead><tr><th>Rank</th><th>Student Name</th><th>Barcode</th><th>Class</th><th class="num">Returns (Unique)</th><th class="num">Summaries</th><th class="num">Total Reading Pts</th></tr></thead>
                    <tbody>${rows}</tbody>
                  </table>`
                : `<p class="empty-note">No qualifying student reading or book summary points recorded in this period.</p>`
            }
          </div>
        `);
      }

      // Detailed Sections for Full Report Mode
      if (isFull) {
        if (isIncluded('monthly')) {
          const monthRows = report.monthlyBreakdown
            .map(
              (m) => `
              <tr>
                <td>${escapeHtml(m.label)}</td>
                <td class="num">${fmtNum(m.newPatrons)}</td>
                <td class="num">${fmtNum(m.booksAdded)}</td>
                <td class="num">${fmtNum(m.checkouts)}</td>
                <td class="num">${fmtNum(m.uniqueBooks)}</td>
                <td class="num">${fmtNum(m.returns)}</td>
                <td class="num">${fmtNum(m.attendanceCheckIns)}</td>
                <td class="num">${fmtNum(m.cohortAttendanceMarks)}</td>
                <td class="num">${fmtNum(m.summariesApproved)}</td>
                <td class="num">${fmtNum(m.eventsHeld)}</td>
              </tr>
            `
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Monthly Activity Breakdown (12-Month Timeline)</h2>
              <table>
                <thead>
                  <tr>
                    <th>Month</th><th class="num">Patrons</th><th class="num">Books</th><th class="num">Loans</th><th class="num">Unique</th><th class="num">Returns</th><th class="num">Check-ins</th><th class="num">Cohort Att.</th><th class="num">Summaries</th><th class="num">Events</th>
                  </tr>
                </thead>
                <tbody>${monthRows}</tbody>
              </table>
            </div>
          `);
        }

        if (isIncluded('patrons') && (!hideEmptySections || report.patrons.cumulativeTotalAtCutoff > 0)) {
          const schoolRows = report.patrons.topSchools
            .map(
              (sc) =>
                `<tr><td>${escapeHtml(sc.name)}</td><td class="num">${fmtNum(sc.countInPeriod)}</td><td class="num">${fmtNum(sc.cumulativeCount)}</td></tr>`
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Patron Demographics & Partner Schools</h2>
              <p class="sub-line">New in period: <strong>${fmtNum(report.patrons.newRegistrations)}</strong> (Male: ${fmtNum(report.patrons.byGender.male)}, Female: ${fmtNum(report.patrons.byGender.female)}) | Cumulative active: <strong>${fmtNum(report.patrons.activeTotalAtCutoff)}</strong></p>
              ${
                schoolRows
                  ? `<table><thead><tr><th>Partner School</th><th class="num">New in Period</th><th class="num">Cumulative Patrons</th></tr></thead><tbody>${schoolRows}</tbody></table>`
                  : `<p class="empty-note">No school breakdown recorded.</p>`
              }
            </div>
          `);
        }

        if (isIncluded('circulation') && (!hideEmptySections || report.circulation.totalCheckouts > 0)) {
          const bookRows = report.circulation.topBorrowedBooks
            .map(
              (b) =>
                `<tr><td>${escapeHtml(b.title)}</td><td>${escapeHtml(b.barcode || '-')}</td><td class="num">${fmtNum(b.count)}</td><td class="num">${fmtNum(b.uniqueBorrowers)}</td></tr>`
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Top Borrowed Books & Circulation Health</h2>
              <p class="sub-line">Returns: ${fmtNum(report.circulation.returnsProcessed)} (On-time: ${fmtNum(report.circulation.onTimeReturns)}, Grace: ${fmtNum(report.circulation.graceReturns)}, Late: ${fmtNum(report.circulation.lateOrZeroPointReturns)}) | Holds Placed: ${fmtNum(report.circulation.holds.placedInPeriod)}</p>
              ${
                bookRows
                  ? `<table><thead><tr><th>Monograph Title</th><th>Barcode</th><th class="num">Loans</th><th class="num">Unique Readers</th></tr></thead><tbody>${bookRows}</tbody></table>`
                  : `<p class="empty-note">No circulation loans recorded in this period.</p>`
              }
            </div>
          `);
        }

        if (isIncluded('catalog') && (!hideEmptySections || report.catalogAndInventory.cumulativeTitles > 0)) {
          const deweyRows = report.catalogAndInventory.topDeweyCategories
            .map(
              (d) =>
                `<tr><td>${escapeHtml(d.category)}</td><td class="num">${fmtNum(d.titles)}</td><td class="num">${fmtNum(d.copies)}</td></tr>`
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Library Catalog & Equipment Inventory</h2>
              <p class="sub-line">Cataloged Titles: ${fmtNum(report.catalogAndInventory.cumulativeTitles)} (${fmtNum(report.catalogAndInventory.cumulativeCopiesTotal)} copies) | Equipment & Assets: ${fmtNum(report.catalogAndInventory.inventory.totalItemsCumulative)} items (${fmtNum(report.catalogAndInventory.inventory.totalUnitsCumulative)} units)</p>
              ${
                deweyRows
                  ? `<table><thead><tr><th>Dewey Classification</th><th class="num">Titles</th><th class="num">Copies</th></tr></thead><tbody>${deweyRows}</tbody></table>`
                  : ''
              }
            </div>
          `);
        }

        if (
          isIncluded('cohorts') &&
          (!hideEmptySections ||
            report.cohortsAndCertificates.enrollmentsInPeriod > 0 ||
            report.cohortsAndCertificates.certificatesIssuedInPeriod > 0 ||
            report.cohortsAndCertificates.cumulativeEnrolled > 0)
        ) {
          const batchRows = report.cohortsAndCertificates.batchBreakdown
            .map(
              (b) =>
                `<tr><td>${escapeHtml(b.displayName)}</td><td class="num">${fmtNum(b.enrolledInPeriod)}</td><td class="num">${fmtNum(b.totalStudents)}</td><td class="num">${fmtNum(b.activeStudents)}</td><td class="num">${fmtNum(b.certifiedStudents)}</td></tr>`
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Digital Literacy Cohorts & Certificates</h2>
              <p class="sub-line">Batches Created: ${fmtNum(report.cohortsAndCertificates.batchesCreatedInPeriod)} | Enrollments in Period: ${fmtNum(report.cohortsAndCertificates.enrollmentsInPeriod)} | Active Laptops Assigned: ${fmtNum(report.cohortsAndCertificates.laptopsAssignedCumulative)} | Certificates Issued: ${fmtNum(report.cohortsAndCertificates.certificatesIssuedInPeriod)}</p>
              ${
                batchRows
                  ? `<table><thead><tr><th>Cohort Batch</th><th class="num">Enrolled (Period)</th><th class="num">Total Enrolled</th><th class="num">Active</th><th class="num">Certified</th></tr></thead><tbody>${batchRows}</tbody></table>`
                  : ''
              }
            </div>
          `);
        }

        if (isIncluded('competitions') && (!hideEmptySections || report.competitions.entriesInPeriod > 0)) {
          const catRows = report.competitions.byCategory
            .map(
              (c) =>
                `<tr><td>${escapeHtml(c.category)}</td><td class="num">${fmtNum(c.count)}</td><td class="num">${c.avgGrade}</td></tr>`
            )
            .join('');
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Reading & Academic Competitions</h2>
              <p class="sub-line">Total Entries: ${fmtNum(report.competitions.entriesInPeriod)} | Graded: ${fmtNum(report.competitions.gradedCount)} | Teacher Verified: ${fmtNum(report.competitions.teacherVerifiedCount)} | Avg Score: ${report.competitions.averageGrade}</p>
              ${
                catRows
                  ? `<table><thead><tr><th>Category</th><th class="num">Entries</th><th class="num">Average Score</th></tr></thead><tbody>${catRows}</tbody></table>`
                  : `<p class="empty-note">No competition entries recorded in this period.</p>`
              }
            </div>
          `);
        }

        if (
          isIncluded('transcomm') &&
          (!hideEmptySections ||
            report.transcommAndEvents.articlesPublishedInPeriod > 0 ||
            report.transcommAndEvents.eventsInPeriod > 0)
        ) {
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">TransComm Knowledge Hub & Operational Calendar</h2>
              <p class="sub-line">Articles Published: ${fmtNum(report.transcommAndEvents.articlesPublishedInPeriod)} (Cumulative Views: ${fmtNum(report.transcommAndEvents.articlesTotalViewsCumulative)}) | Calendar Events in Period: ${fmtNum(report.transcommAndEvents.eventsInPeriod)}</p>
            </div>
          `);
        }

        if (
          isIncluded('operations') &&
          (!hideEmptySections ||
            report.operations.tasksCreatedInPeriod > 0 ||
            report.operations.requisitionsInPeriod > 0)
        ) {
          sectionsHtml.push(`
            <div class="section-block">
              <h2 class="section-title">Staff & Administrative Governance</h2>
              <p class="sub-line">Active Staff Accounts: ${fmtNum(report.operations.staffActiveCumulative)} | Tasks Created: ${fmtNum(report.operations.tasksCreatedInPeriod)}, Completed: ${fmtNum(report.operations.tasksCompletedInPeriod)} (${report.performance.taskCompletionRate}%) | Requisitions: ${fmtNum(report.operations.requisitionsInPeriod)} submitted, ${fmtNum(report.operations.requisitionsFulfilledInPeriod)} fulfilled</p>
            </div>
          `);
        }
      }

      const modeTitle = isFull ? 'FULL COMPREHENSIVE PERFORMANCE REPORT' : 'EXECUTIVE SUMMARY REPORT';

      const htmlDoc = `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <title>DZF-ILAS - ${escapeHtml(modeTitle)} - ${escapeHtml(report.meta.periodLabel)}</title>
            <style>
              @page { size: A4 portrait; margin: 12mm; }
              * { box-sizing: border-box; }
              body {
                margin: 0;
                padding: 0;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                color: #0f172a;
                font-size: 11px;
                line-height: 1.4;
              }
              .header {
                border-bottom: 3px solid #6f1111;
                padding-bottom: 10px;
                margin-bottom: 12px;
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
              }
              .brand-kicker {
                color: #6f1111;
                font-weight: 800;
                font-size: 9px;
                letter-spacing: 0.1em;
                text-transform: uppercase;
              }
              .doc-title {
                margin: 3px 0 2px;
                font-size: 17px;
                font-weight: 800;
                color: #17324d;
              }
              .doc-sub {
                font-size: 11px;
                font-weight: 600;
                color: #475569;
              }
              .meta-box {
                text-align: right;
                font-size: 10px;
                color: #334155;
              }
              .mode-pill {
                display: inline-block;
                padding: 2px 7px;
                border-radius: 4px;
                background: #17324d;
                color: #ffffff;
                font-size: 9px;
                font-weight: 700;
                letter-spacing: 0.05em;
                margin-bottom: 3px;
              }
              .section-block {
                margin-bottom: 12px;
                break-inside: avoid;
              }
              .section-title {
                margin: 0 0 6px;
                font-size: 12px;
                font-weight: 800;
                color: #17324d;
                border-left: 3px solid #cca349;
                padding-left: 7px;
                text-transform: uppercase;
                letter-spacing: 0.03em;
              }
              .sub-line {
                margin: 0 0 6px;
                font-size: 10.5px;
                color: #334155;
              }
              .kpi-grid {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 7px;
              }
              .kpi-box {
                border: 1px solid #cbd5e1;
                border-top: 2.5px solid #17324d;
                border-radius: 5px;
                padding: 7px 8px;
                background: #f8fafc;
              }
              .kpi-val {
                font-size: 15px;
                font-weight: 800;
                color: #17324d;
              }
              .kpi-lbl {
                font-size: 9px;
                font-weight: 600;
                color: #475569;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                font-size: 10px;
              }
              th {
                text-align: left;
                background: #17324d;
                color: #ffffff;
                padding: 5px 7px;
                font-weight: 700;
                font-size: 9px;
                text-transform: uppercase;
                letter-spacing: 0.03em;
              }
              td {
                padding: 4.5px 7px;
                border-bottom: 1px solid #e2e8f0;
              }
              tr:nth-child(even) td {
                background: #f8fafc;
              }
              .num {
                text-align: right;
                font-variant-numeric: tabular-nums;
              }
              .empty-note {
                font-style: italic;
                color: #64748b;
                font-size: 10px;
              }
              .footer {
                margin-top: 14px;
                padding-top: 8px;
                border-top: 1px solid #cbd5e1;
                display: flex;
                justify-content: space-between;
                font-size: 9.5px;
                color: #475569;
                break-inside: avoid;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="brand-kicker">Dzuels Educational Foundation | DZF-ILAS</div>
                <div class="doc-title">${escapeHtml(modeTitle)}</div>
                <div class="doc-sub">${escapeHtml(report.meta.periodLabel)}</div>
              </div>
              <div class="meta-box">
                <div class="mode-pill">${isFull ? 'FULL REPORT' : 'EXECUTIVE SUMMARY'}</div>
                <div><strong>Data Cut-Off:</strong> ${escapeHtml(nowLabel)}</div>
                <div><strong>Prepared By:</strong> ${escapeHtml(preparedBy)}</div>
              </div>
            </div>

            ${sectionsHtml.join('\n')}

            <div class="footer">
              <div><strong>For Executive & Leadership Review</strong> | Generated directly from live DZF-ILAS operational collections</div>
              <div>Ref: DZF-PERF-${escapeHtml(report.meta.mode === 'uptodate' ? 'UPTODATE' : String(report.meta.year))}-${isFull ? 'FULL' : 'SUM'}</div>
            </div>
          </body>
        </html>
      `;

      iframeDoc.open();
      iframeDoc.write(htmlDoc);
      iframeDoc.close();

      setTimeout(() => {
        try {
          iframe?.contentWindow?.focus();
          iframe?.contentWindow?.print();
        } catch {
          setPrintError('Browser print dialog could not open. Please allow print popups.');
        } finally {
          setPrinting(false);
        }
      }, 250);
    } catch (err) {
      setPrinting(false);
      setPrintError(err instanceof Error ? err.message : 'Failed to prepare print report.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${dzfColors.surfaces.border}`,
          pb: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <ActivityIcon size={20} color={dzfColors.maroon[900]} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: dzfColors.navy[900], lineHeight: 1.2 }}>
              Print or Save Leadership Performance Report
            </Typography>
            <Typography variant="caption" sx={{ color: dzfColors.surfaces.textMuted }}>
              {report.meta.periodLabel}
            </Typography>
          </Box>
        </Box>
        <DZFButton variant="soft" size="small" onClick={onClose} sx={{ minWidth: 36, px: 1 }}>
          <CloseIcon size={16} />
        </DZFButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        {printError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {printError}
          </Alert>
        )}

        <Box sx={{ mb: 2.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900], mb: 1 }}>
            1. Select Report Detail Level for Bosses / Leadership
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            value={detailLevel}
            onChange={(_e, val) => {
              if (val === 'summary' || val === 'full') {
                setDetailLevel(val);
              }
            }}
          >
            <ToggleButton value="summary" sx={{ textTransform: 'none', fontWeight: 700, py: 1 }}>
              Executive Summary (Concise 1-2 Page Brief)
            </ToggleButton>
            <ToggleButton value="full" sx={{ textTransform: 'none', fontWeight: 700, py: 1 }}>
              Full Report (All Modules, Monthly Trends & Details)
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box
          sx={{
            p: 2,
            borderRadius: '10px',
            backgroundColor: dzfColors.surfaces.canvas,
            border: `1px solid ${dzfColors.surfaces.border}`,
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: dzfColors.navy[900] }}>
              2. Included Report Sections
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={hideEmptySections}
                  onChange={(e) => setHideEmptySections(e.target.checked)}
                />
              }
              label={<Typography variant="caption">Hide empty sections</Typography>}
            />
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {PRINT_SECTIONS.map((sec) => {
              const disabledInSummary = detailLevel === 'summary' && !sec.defaultSummary;
              return (
                <FormControlLabel
                  key={sec.key}
                  sx={{ width: { xs: '100%', sm: '48%' }, m: 0 }}
                  control={
                    <Checkbox
                      size="small"
                      disabled={disabledInSummary}
                      checked={!disabledInSummary && selectedSections.includes(sec.key)}
                      onChange={() => toggleSection(sec.key)}
                    />
                  }
                  label={
                    <Typography
                      variant="caption"
                      sx={{
                        color: disabledInSummary
                          ? dzfColors.surfaces.textMuted
                          : dzfColors.navy[900],
                      }}
                    >
                      {sec.label}
                    </Typography>
                  }
                />
              );
            })}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Chip
            size="small"
            label={`Mode: ${detailLevel === 'summary' ? 'Executive Summary' : 'Full Comprehensive'}`}
            sx={{ backgroundColor: dzfColors.navy[50], color: dzfColors.navy[900], fontWeight: 600 }}
          />
          <Chip
            size="small"
            label={`On-Time Return: ${report.performance.onTimeReturnRate}%`}
            sx={{ backgroundColor: dzfColors.gold[100], color: dzfColors.navy[900], fontWeight: 600 }}
          />
          <Chip
            size="small"
            label={`Loans: ${fmtNum(report.circulation.totalCheckouts)} | Attendance: ${fmtNum(report.attendance.totalCheckIns)}`}
            sx={{ backgroundColor: dzfColors.maroon[50], color: dzfColors.maroon[900], fontWeight: 600 }}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${dzfColors.surfaces.border}` }}>
        <DZFButton variant="secondary" onClick={onClose}>
          Cancel
        </DZFButton>
        <DZFButton
          variant="primary"
          loading={printing}
          startIcon={<PrinterIcon size={16} />}
          onClick={handlePrint}
        >
          Print / Save PDF ({detailLevel === 'summary' ? 'Summary' : 'Full'})
        </DZFButton>
      </DialogActions>
    </Dialog>
  );
}
