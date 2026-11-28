'use client';

import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { PublicPagePayloadDTO } from '@/lib/public/publicStatsService';
import {
  EmptySectionNotice,
  PublicKpiTile,
  PublicSectionCard,
} from './PublicSharedUi';

export function PublicDomainSections({
  payload,
  isSummaryOnly,
}: {
  payload: PublicPagePayloadDTO;
  isSummaryOnly: boolean;
}) {
  const {
    catalogAndInventorySection: catInv,
    circulationSection: circ,
    summariesAndTopReadersSection: sums,
    certificatesAndCompetitionsSection: certsComp,
    transcommAndEventsSection: transEv,
    staffAndGovernanceSection: gov,
  } = payload;

  return (
    <Stack spacing={2.5}>
      {catInv && (
        <PublicSectionCard
          title="Catalog & Equipment Inventory"
          subtitle="Monograph titles, available copies, Dewey Decimal classes, and inventory units"
        >
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Catalog Titles" value={catInv.titlesCount} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Total Copies" value={catInv.copiesTotal} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Copies Available" value={catInv.copiesAvailable} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 2.4 }}>
              <PublicKpiTile label="Inventory Items" value={catInv.inventoryItemsCount} tone="gold" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <PublicKpiTile label="Inventory Units" value={catInv.inventoryUnitsCount} tone="slate" />
            </Grid>
          </Grid>

          {!isSummaryOnly && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                  Top Dewey Classifications
                </Typography>
                {catInv.topDewey.length === 0 ? (
                  <EmptySectionNotice message="No catalog classifications recorded." />
                ) : (
                  <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead sx={{ bgcolor: '#f8fafc' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Dewey Class</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Titles</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Copies</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {catInv.topDewey.map((d) => (
                          <TableRow key={d.category}>
                            <TableCell>{d.category}</TableCell>
                            <TableCell align="right">{d.titles.toLocaleString()}</TableCell>
                            <TableCell align="right">{d.copies.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                  Inventory by Department &amp; Status
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
                  {catInv.inventoryByStatus.map((st) => (
                    <Chip
                      key={st.status}
                      size="small"
                      variant="outlined"
                      label={`${st.status}: ${st.count} items (${st.units} units)`}
                    />
                  ))}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                  {catInv.inventoryByDepartment.map((dept) => (
                    <Chip
                      key={dept.department}
                      size="small"
                      color="primary"
                      variant="outlined"
                      label={`${dept.department}: ${dept.count} (${dept.units} units)`}
                    />
                  ))}
                </Stack>
              </Grid>
            </Grid>
          )}
        </PublicSectionCard>
      )}

      {circ && (
        <PublicSectionCard
          title="Circulation & Top Borrowed Books"
          subtitle="Unified Library loans and historical Cataloging checkout metrics"
        >
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Checkouts" value={circ.totalCheckouts} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Unique Books" value={circ.uniqueBooksBorrowed} tone="gold" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Returns" value={circ.returnsProcessed} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="On-Time" value={circ.onTimeReturns} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="On-Time Rate" value={`${circ.onTimeReturnRate}%`} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Active" value={circ.activeLoans} tone="slate" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Overdue" value={circ.overdueLoans} tone="maroon" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
              <PublicKpiTile label="Holds" value={circ.holdsTotal} tone="slate" />
            </Grid>
          </Grid>

          {!isSummaryOnly && circ.topBorrowedBooks.length > 0 && (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Book Title</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Loans</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {circ.topBorrowedBooks.map((b, idx) => (
                    <TableRow key={`${b.barcode}-${idx}`}>
                      <TableCell sx={{ fontWeight: 600 }}>{b.title}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{b.barcode || '-'}</TableCell>
                      <TableCell align="right">{b.count.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </PublicSectionCard>
      )}

      {sums && (
        <PublicSectionCard
          title="Book Summaries & Top 10 Reading Students"
          subtitle="Summary moderation totals and student ranking strictly by borrowing + summary points"
        >
          {sums.aggregates && (
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Submitted" value={sums.aggregates.submitted} tone="navy" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Approved" value={sums.aggregates.approved} tone="green" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Pending" value={sums.aggregates.pending} tone="gold" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Rejected" value={sums.aggregates.rejected} tone="maroon" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Approval Rate" value={`${sums.aggregates.approvalRate}%`} tone="navy" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <PublicKpiTile label="Points Awarded" value={sums.aggregates.pointsAwarded} tone="gold" />
              </Grid>
            </Grid>
          )}

          {!isSummaryOnly && payload.config.showIndividualRecords && (
            sums.topReadingStudents.length === 0 ? (
              <EmptySectionNotice message="No student reading points recorded for this period." />
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Rank</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>School</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Borrow Pts</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Summary Pts</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Total Pts</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sums.topReadingStudents.map((st) => (
                      <TableRow key={st.patronId} hover>
                        <TableCell sx={{ fontWeight: 800 }}>#{st.rank}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{st.patronBarcode}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{st.fullName}</TableCell>
                        <TableCell>{st.classGrade || '-'}</TableCell>
                        <TableCell>{st.schoolName || '-'}</TableCell>
                        <TableCell align="right">{st.borrowingPoints}</TableCell>
                        <TableCell align="right">{st.summaryPoints}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800 }}>{st.totalPoints}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          )}
        </PublicSectionCard>
      )}

      {certsComp && (certsComp.certificates || certsComp.competitions) && (
        <Grid container spacing={2.5}>
          {certsComp.certificates && (
            <Grid size={{ xs: 12, md: certsComp.competitions ? 6 : 12 }}>
              <PublicSectionCard title="Certificates Ledger">
                <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                  <Grid size={{ xs: 6 }}>
                    <PublicKpiTile label="Issued (Valid)" value={certsComp.certificates.certificatesIssued} tone="green" />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <PublicKpiTile label="Revoked" value={certsComp.certificates.certificatesRevoked} tone="maroon" />
                  </Grid>
                </Grid>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                  {certsComp.certificates.certificatesByTemplate.map((t) => (
                    <Chip
                      key={t.templateType}
                      size="small"
                      variant="outlined"
                      label={`${t.templateType}: ${t.count.toLocaleString()}`}
                    />
                  ))}
                </Stack>
              </PublicSectionCard>
            </Grid>
          )}
          {certsComp.competitions && (
            <Grid size={{ xs: 12, md: certsComp.certificates ? 6 : 12 }}>
              <PublicSectionCard title="Reading & Literacy Competitions">
                <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                  <Grid size={{ xs: 6 }}>
                    <PublicKpiTile label="Total Entries" value={certsComp.competitions.competitionEntries} tone="navy" />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <PublicKpiTile
                      label="Teacher Verified"
                      value={certsComp.competitions.competitionTeacherVerified}
                      tone="gold"
                    />
                  </Grid>
                </Grid>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                  {certsComp.competitions.competitionByCategory.map((c) => (
                    <Chip
                      key={c.category}
                      size="small"
                      variant="outlined"
                      label={`${c.category}: ${c.count.toLocaleString()}`}
                    />
                  ))}
                </Stack>
              </PublicSectionCard>
            </Grid>
          )}
        </Grid>
      )}

      {transEv && (
        <PublicSectionCard title="TransComm Knowledge Hub & Foundation Events">
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Total Articles" value={transEv.articlesTotal} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Active Articles" value={transEv.articlesActive} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
              <PublicKpiTile label="Inactive Articles" value={transEv.articlesInactive} tone="slate" />
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 2.4 }}>
              <PublicKpiTile label="Total Article Views" value={transEv.articlesViewsTotal} tone="gold" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <PublicKpiTile label="Calendar Events" value={transEv.eventsCount} tone="maroon" />
            </Grid>
          </Grid>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
            {transEv.eventsByCategory.map((ev) => (
              <Chip
                key={ev.category}
                size="small"
                variant="outlined"
                label={`${ev.category}: ${ev.count.toLocaleString()}`}
              />
            ))}
          </Stack>
        </PublicSectionCard>
      )}

      {gov && (
        <PublicSectionCard
          title="Staff, Tasks, Requisitions & Audit Governance (Redacted Totals)"
          subtitle="Aggregated operational counts only; private task titles, comments, staff identities, and secrets excluded"
        >
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Staff Accounts"
                value={gov.staffTotal}
                helper={`${gov.staffActive} active, ${gov.staffInactive} inactive`}
                tone="navy"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Staff Tasks"
                value={gov.tasksTotal}
                helper={`${gov.tasksCompleted} done, ${gov.tasksArchived} archived`}
                tone="green"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile label="Private Tasks" value={gov.tasksPrivateCount} tone="slate" />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Requisitions"
                value={gov.requisitionsTotal}
                helper={`Est. ${gov.requisitionsEstimatedCostTotal.toLocaleString()}`}
                tone="gold"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Daily Actions"
                value={gov.dailyActionsTotal}
                helper={`${gov.dailyActionsUndone} undone`}
                tone="maroon"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <PublicKpiTile
                label="Audit / Presets"
                value={gov.auditLogsTotal}
                helper={`${gov.presetsTotal} presets, ${gov.notificationsTotal} alerts`}
                tone="slate"
              />
            </Grid>
          </Grid>
        </PublicSectionCard>
      )}
    </Stack>
  );
}
