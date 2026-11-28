'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import { SearchIcon } from '@/components/ui/DZFIcons';
import type { PublicPagePayloadDTO, PublicPatronRow } from '@/lib/public/publicStatsService';
import {
  EmptySectionNotice,
  PublicKpiTile,
  PublicSectionCard,
  TruncationBanner,
} from './PublicSharedUi';

interface PublicPatronsSectionProps {
  section: NonNullable<PublicPagePayloadDTO['patronsSection']>;
  showIndividualRecords: boolean;
  showActiveTable: boolean;
  showHiddenTable: boolean;
  isSummaryOnly: boolean;
}

function filterPatronRows(rows: PublicPatronRow[], query: string): PublicPatronRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(
    (r) =>
      r.fullName.toLowerCase().includes(q) ||
      r.barcode.toLowerCase().includes(q) ||
      r.schoolName.toLowerCase().includes(q) ||
      r.classGrade.toLowerCase().includes(q) ||
      r.patronType.toLowerCase().includes(q)
  );
}

export function PublicPatronsSection({
  section,
  showIndividualRecords,
  showActiveTable,
  showHiddenTable,
  isSummaryOnly,
}: PublicPatronsSectionProps) {
  const [activeQuery, setActiveQuery] = React.useState('');
  const [hiddenQuery, setHiddenQuery] = React.useState('');

  const filteredActive = React.useMemo(
    () => filterPatronRows(section.rows, activeQuery),
    [section.rows, activeQuery]
  );
  const filteredHidden = React.useMemo(
    () => filterPatronRows(section.hiddenRows, hiddenQuery),
    [section.hiddenRows, hiddenQuery]
  );

  return (
    <Stack spacing={2.5}>
      {section.aggregates && (
        <PublicSectionCard
          title="Patrons Registry Breakdown"
          subtitle="Non-PII patron distribution across active, inactive, and soft-deleted accounts"
        >
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <PublicKpiTile label="Shown Patrons" value={section.aggregates.totalShown} tone="navy" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <PublicKpiTile label="Active" value={section.aggregates.activeCount} tone="green" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <PublicKpiTile label="Inactive" value={section.aggregates.inactiveCount} tone="gold" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <PublicKpiTile label="Soft-Deleted" value={section.aggregates.deletedCount} tone="maroon" />
            </Grid>
          </Grid>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
            {section.aggregates.byType.map((item) => (
              <Chip
                key={`type-${item.type}`}
                size="small"
                variant="outlined"
                label={`${item.type}: ${item.count.toLocaleString()}`}
              />
            ))}
            {section.aggregates.byGender.map((item) => (
              <Chip
                key={`gender-${item.gender}`}
                size="small"
                color="primary"
                variant="outlined"
                label={`${item.gender}: ${item.count.toLocaleString()}`}
              />
            ))}
          </Stack>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                Top Schools
              </Typography>
              {section.aggregates.topSchools.length === 0 ? (
                <EmptySectionNotice message="No school records in selected window." />
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>School Name</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Patrons</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {section.aggregates.topSchools.map((s) => (
                        <TableRow key={s.name}>
                          <TableCell>{s.name}</TableCell>
                          <TableCell align="right">{s.count.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                Top Class / Grade Levels
              </Typography>
              {section.aggregates.topClasses.length === 0 ? (
                <EmptySectionNotice message="No class records in selected window." />
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Class / Grade</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Patrons</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {section.aggregates.topClasses.map((c) => (
                        <TableRow key={c.classGrade}>
                          <TableCell>{c.classGrade}</TableCell>
                          <TableCell align="right">{c.count.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Grid>
          </Grid>
        </PublicSectionCard>
      )}

      {!isSummaryOnly && showIndividualRecords && showActiveTable && (
        <PublicSectionCard
          title="Active Patrons Roster (Non-PII)"
          subtitle="Name, barcode, grade, school, and points only (all contact and guardian fields stripped)"
          actions={
            <TextField
              size="small"
              placeholder="Search name, barcode, school..."
              value={activeQuery}
              onChange={(e) => setActiveQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon size={15} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ width: { xs: '100%', sm: 260 } }}
            />
          }
        >
          <TruncationBanner
            shown={section.rows.length}
            total={section.totalRowsAvailable}
            label="active patrons"
          />
          {filteredActive.length === 0 ? (
            <EmptySectionNotice message="No active patrons match the current filters." />
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto', maxHeight: 420 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>School</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Points</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Registered</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredActive.map((r) => (
                    <TableRow key={`act-${r.barcode}-${r.fullName}`} hover>
                      <TableCell sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{r.barcode}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{r.fullName}</TableCell>
                      <TableCell>{r.patronType}</TableCell>
                      <TableCell>{r.classGrade}</TableCell>
                      <TableCell>{r.schoolName}</TableCell>
                      <TableCell align="right">{r.points.toLocaleString()}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{r.registeredDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </PublicSectionCard>
      )}

      {!isSummaryOnly && showIndividualRecords && showHiddenTable && (
        <PublicSectionCard
          title="Hidden & Soft-Deleted Patrons (Non-PII)"
          subtitle="Patrons flagged isDeleted or inactive (active: false)"
          actions={
            <TextField
              size="small"
              placeholder="Search hidden patrons..."
              value={hiddenQuery}
              onChange={(e) => setHiddenQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon size={15} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ width: { xs: '100%', sm: 260 } }}
            />
          }
        >
          <TruncationBanner
            shown={section.hiddenRows.length}
            total={section.totalHiddenRowsAvailable}
            label="hidden/deleted patrons"
          />
          {filteredHidden.length === 0 ? (
            <EmptySectionNotice message="No hidden or soft-deleted patrons enabled or matching search." />
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px', overflowX: 'auto', maxHeight: 420 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Barcode</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>School</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Flag</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Registered</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredHidden.map((r) => (
                    <TableRow key={`hid-${r.barcode}-${r.fullName}`} hover>
                      <TableCell sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{r.barcode}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{r.fullName}</TableCell>
                      <TableCell>{r.patronType}</TableCell>
                      <TableCell>{r.classGrade}</TableCell>
                      <TableCell>{r.schoolName}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {r.isDeleted ? (
                            <Chip size="small" label="Deleted" color="error" variant="outlined" />
                          ) : (
                            <Chip size="small" label="Inactive" color="warning" variant="outlined" />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{r.registeredDate}</TableCell>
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
