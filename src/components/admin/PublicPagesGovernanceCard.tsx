'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  CheckCircleIcon,
  CopyIcon,
  ExternalLinkIcon,
  LayersIcon,
  PlusIcon,
  RefreshIcon,
  SettingsIcon,
  ShieldIcon,
  TrashIcon,
} from '@/components/ui/DZFIcons';
import { dzfColors } from '@/theme/colors';
import type {
  IPublicPageHiddenFlags,
  IPublicPageSections,
  PublicPageDefaultMode,
  PublicPageLayoutMode,
} from '@/models/PublicPageConfig';
import type { PublicPageConfigDTO } from '@/lib/public/publicStatsService';

interface FormConfigState {
  slug: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  defaultMode: PublicPageDefaultMode;
  defaultYear: number;
  allowVisitorPeriodSwitch: boolean;
  layoutMode: PublicPageLayoutMode;
  showAggregateStats: boolean;
  showIndividualRecords: boolean;
  sections: IPublicPageSections;
  hiddenRecordFlags: IPublicPageHiddenFlags;
}

const DEFAULT_SECTIONS: IPublicPageSections = {
  executiveKpis: true,
  patrons: true,
  hiddenPatrons: true,
  cohorts: true,
  removedCohortStudents: true,
  legacyCohorts: true,
  weeklyLiteracy: true,
  catalogAndInventory: true,
  circulation: true,
  summariesAndTopReaders: true,
  certificates: true,
  competitions: true,
  transcommAndEvents: true,
  staffAndGovernance: true,
};

const DEFAULT_HIDDEN_FLAGS: IPublicPageHiddenFlags = {
  includeDeletedPatrons: true,
  includeInactivePatrons: true,
  includeRemovedCohortStudents: true,
  includeInactiveCohortStudents: true,
  includeLegacyCohorts: true,
  includeRevokedCertificates: true,
  includeArchivedTasks: true,
  includeUndoneDailyActions: true,
  includeLegacyItdRegistrations: true,
};

const SECTION_LABELS: Array<{ key: keyof IPublicPageSections; label: string; helper: string }> = [
  { key: 'executiveKpis', label: '100% App Totals & KPIs', helper: '25-collection database snapshot & health' },
  { key: 'patrons', label: 'Patrons Registry Breakdown', helper: 'Types, gender, schools, active vs inactive' },
  { key: 'hiddenPatrons', label: 'Hidden & Deleted Patrons', helper: 'Soft-deleted (isDeleted) and inactive patrons' },
  { key: 'cohorts', label: 'Active Cohort Programs', helper: 'Registered CohortGroups and enrollments' },
  { key: 'removedCohortStudents', label: 'Removed Cohort Students', helper: 'Students flagged isRemoved: true with status' },
  { key: 'legacyCohorts', label: 'Legacy Cohort Batches', helper: 'Unregistered cohorts & legacy ITD classes' },
  { key: 'weeklyLiteracy', label: 'Weekly Literacy Class Schedule', helper: 'Weekly cohort sessions and patron library visits' },
  { key: 'catalogAndInventory', label: 'Catalog & Equipment Inventory', helper: 'Titles, genres, stock items, book holds' },
  { key: 'circulation', label: 'Circulation & Monthly Activity', helper: 'Loans, renewals, returns, monthly snapshots' },
  { key: 'summariesAndTopReaders', label: 'Book Summaries & Top Readers', helper: 'Approved summaries & leaderboard counts' },
  { key: 'certificates', label: 'Certificates Issued & Revoked', helper: 'Cohort and reading certificates ledger' },
  { key: 'competitions', label: 'Literacy Competitions', helper: 'Competitions & registrant counts' },
  { key: 'transcommAndEvents', label: 'TransComm & Events Calendar', helper: 'Published articles & foundation events' },
  { key: 'staffAndGovernance', label: 'Staff, Tasks, Requisitions & Audit', helper: 'Operational totals (strictly redacted)' },
];

const HIDDEN_FLAG_LABELS: Array<{ key: keyof IPublicPageHiddenFlags; label: string }> = [
  { key: 'includeDeletedPatrons', label: 'Include soft-deleted patrons (isDeleted: true)' },
  { key: 'includeInactivePatrons', label: 'Include inactive patrons (active: false)' },
  { key: 'includeRemovedCohortStudents', label: 'Include removed cohort students (isRemoved: true)' },
  { key: 'includeInactiveCohortStudents', label: 'Include inactive cohort students (active: false)' },
  { key: 'includeLegacyCohorts', label: 'Include unregistered legacy cohort batches' },
  { key: 'includeLegacyItdRegistrations', label: 'Include legacy itdregistrations records' },
  { key: 'includeRevokedCertificates', label: 'Include revoked certificates (isRevoked: true)' },
  { key: 'includeArchivedTasks', label: 'Include archived administrative tasks' },
  { key: 'includeUndoneDailyActions', label: 'Include undone daily actions (isUndone: true)' },
];

function createEmptyFormState(): FormConfigState {
  return {
    slug: '',
    title: '',
    subtitle: '',
    enabled: true,
    defaultMode: 'all_time',
    defaultYear: new Date().getFullYear(),
    allowVisitorPeriodSwitch: true,
    layoutMode: 'both',
    showAggregateStats: true,
    showIndividualRecords: true,
    sections: { ...DEFAULT_SECTIONS },
    hiddenRecordFlags: { ...DEFAULT_HIDDEN_FLAGS },
  };
}

function formStateFromConfig(page: PublicPageConfigDTO): FormConfigState {
  return {
    slug: page.slug,
    title: page.title,
    subtitle: page.subtitle || '',
    enabled: page.enabled,
    defaultMode: page.defaultMode,
    defaultYear: page.defaultYear,
    allowVisitorPeriodSwitch: page.allowVisitorPeriodSwitch,
    layoutMode: page.layoutMode,
    showAggregateStats: page.showAggregateStats,
    showIndividualRecords: page.showIndividualRecords,
    sections: { ...DEFAULT_SECTIONS, ...page.sections },
    hiddenRecordFlags: { ...DEFAULT_HIDDEN_FLAGS, ...page.hiddenRecordFlags },
  };
}

interface PageConfigFormFieldsProps {
  mode: 'create' | 'edit';
  form: FormConfigState;
  onChange: (next: FormConfigState) => void;
}

function PageConfigFormFields({ mode, form, onChange }: PageConfigFormFieldsProps) {
  const currentYear = new Date().getFullYear();
  const yearOptions = React.useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear + 1; y >= 2022; y -= 1) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  const handleToggleSection = (key: keyof IPublicPageSections, checked: boolean) => {
    onChange({
      ...form,
      sections: { ...form.sections, [key]: checked },
    });
  };

  const handleToggleHiddenFlag = (key: keyof IPublicPageHiddenFlags, checked: boolean) => {
    onChange({
      ...form,
      hiddenRecordFlags: { ...form.hiddenRecordFlags, [key]: checked },
    });
  };

  const setAllSections = (value: boolean) => {
    const updated = { ...form.sections };
    (Object.keys(DEFAULT_SECTIONS) as Array<keyof IPublicPageSections>).forEach((k) => {
      updated[k] = value;
    });
    onChange({ ...form, sections: updated });
  };

  return (
    <Stack spacing={2.5} sx={{ mt: 1 }}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="URL Slug"
            fullWidth
            size="small"
            required
            disabled={mode === 'edit'}
            value={form.slug}
            onChange={(e) =>
              onChange({
                ...form,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
              })
            }
            helperText={
              mode === 'edit'
                ? `Published path: /public/${form.slug}`
                : 'Lowercase letters, numbers, and hyphens only (e.g. board-review-2026)'
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="Page Title"
            fullWidth
            size="small"
            required
            value={form.title}
            onChange={(e) => onChange({ ...form, title: e.target.value })}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Subtitle / Planning Description"
            fullWidth
            size="small"
            multiline
            rows={2}
            value={form.subtitle}
            onChange={(e) => onChange({ ...form, subtitle: e.target.value })}
          />
        </Grid>
      </Grid>

      <Divider />

      <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700 }}>
        Period & View Configuration
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Default Period Mode</InputLabel>
            <Select
              label="Default Period Mode"
              value={form.defaultMode}
              onChange={(e) =>
                onChange({
                  ...form,
                  defaultMode: e.target.value === 'year' ? 'year' : 'all_time',
                })
              }
            >
              <MenuItem value="all_time">All-Time Up to Date (100%)</MenuItem>
              <MenuItem value="year">Specific Calendar Year</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Default Year</InputLabel>
            <Select
              label="Default Year"
              value={form.defaultYear}
              onChange={(e) =>
                onChange({ ...form, defaultYear: Number(e.target.value) })
              }
            >
              {yearOptions.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Layout Mode</InputLabel>
            <Select
              label="Layout Mode"
              value={form.layoutMode}
              onChange={(e) => {
                const v = e.target.value;
                onChange({
                  ...form,
                  layoutMode:
                    v === 'summary' || v === 'full' || v === 'both' ? v : 'both',
                });
              }}
            >
              <MenuItem value="both">Both (Summary + Full Toggle)</MenuItem>
              <MenuItem value="summary">Executive Summary Only</MenuItem>
              <MenuItem value="full">Full Breakdown Only</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ flexWrap: 'wrap' }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={form.enabled}
              onChange={(e) => onChange({ ...form, enabled: e.target.checked })}
            />
          }
          label="Page Enabled (Public Live)"
        />
        <FormControlLabel
          control={
            <Switch
              checked={form.allowVisitorPeriodSwitch}
              onChange={(e) =>
                onChange({ ...form, allowVisitorPeriodSwitch: e.target.checked })
              }
            />
          }
          label="Allow Visitor Year / All-Time Switch"
        />
        <FormControlLabel
          control={
            <Switch
              checked={form.showAggregateStats}
              onChange={(e) =>
                onChange({ ...form, showAggregateStats: e.target.checked })
              }
            />
          }
          label="Show Aggregate Counts & Charts"
        />
        <FormControlLabel
          control={
            <Switch
              checked={form.showIndividualRecords}
              onChange={(e) =>
                onChange({ ...form, showIndividualRecords: e.target.checked })
              }
            />
          }
          label="Show Individual Non-PII Student/Patron Rows"
        />
      </Stack>

      <Divider />

      <Box>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
        >
          <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700 }}>
            Visible Report Sections
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button size="small" onClick={() => setAllSections(true)}>
              Select All
            </Button>
            <Button size="small" color="inherit" onClick={() => setAllSections(false)}>
              Clear All
            </Button>
          </Stack>
        </Stack>
        <Grid container spacing={1}>
          {SECTION_LABELS.map((item) => (
            <Grid size={{ xs: 12, sm: 6 }} key={item.key}>
              <Paper
                variant="outlined"
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: '10px',
                  borderColor: form.sections[item.key] ? `${dzfColors.navy[500]}40` : 'divider',
                  bgcolor: form.sections[item.key] ? `${dzfColors.navy[500]}06` : 'transparent',
                }}
              >
                <FormControlLabel
                  sx={{ width: '100%', m: 0, justifyContent: 'space-between' }}
                  labelPlacement="start"
                  control={
                    <Switch
                      size="small"
                      checked={Boolean(form.sections[item.key])}
                      onChange={(e) => handleToggleSection(item.key, e.target.checked)}
                    />
                  }
                  label={
                    <Box sx={{ pr: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.helper}
                      </Typography>
                    </Box>
                  }
                />
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Divider />

      <Box>
        <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700, mb: 1 }}>
          Hidden, Removed & Legacy Record Inclusion Flags
        </Typography>
        <Grid container spacing={1}>
          {HIDDEN_FLAG_LABELS.map((flag) => (
            <Grid size={{ xs: 12, sm: 6 }} key={flag.key}>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={Boolean(form.hiddenRecordFlags[flag.key])}
                    onChange={(e) => handleToggleHiddenFlag(flag.key, e.target.checked)}
                  />
                }
                label={<Typography variant="body2">{flag.label}</Typography>}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Stack>
  );
}

export function PublicPagesGovernanceCard() {
  const [pages, setPages] = React.useState<PublicPageConfigDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<FormConfigState>(() =>
    createEmptyFormState()
  );

  const [editingPage, setEditingPage] = React.useState<PublicPageConfigDTO | null>(null);
  const [editForm, setEditForm] = React.useState<FormConfigState | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<PublicPageConfigDTO | null>(null);

  const loadPages = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/public-pages', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load public page configurations.');
      }
      setPages(Array.isArray(data.pages) ? data.pages : []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load public page configurations.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadPages();
  }, [loadPages]);

  const handleToggleEnabled = async (page: PublicPageConfigDTO) => {
    const nextEnabled = !page.enabled;
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/public-pages/${encodeURIComponent(page.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextEnabled }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update page visibility.');
      }
      setPages((prev) =>
        prev.map((item) => (item.slug === page.slug ? data.page : item))
      );
      setFeedback({
        type: 'success',
        message: `Public page /public/${page.slug} is now ${nextEnabled ? 'live' : 'disabled'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to toggle page status.',
      });
    }
  };

  const handleCreateSubmit = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/public-pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create public page.');
      }
      setPages((prev) => [...prev, data.page]);
      setCreateOpen(false);
      setCreateForm(createEmptyFormState());
      setFeedback({
        type: 'success',
        message: `Created custom public report page /public/${data.page.slug}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to create public page.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEdit = (page: PublicPageConfigDTO) => {
    setEditingPage(page);
    setEditForm(formStateFromConfig(page));
  };

  const handleEditSubmit = async () => {
    if (!editingPage || !editForm) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/public-pages/${encodeURIComponent(editingPage.slug)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editForm.title,
            subtitle: editForm.subtitle,
            enabled: editForm.enabled,
            defaultMode: editForm.defaultMode,
            defaultYear: editForm.defaultYear,
            allowVisitorPeriodSwitch: editForm.allowVisitorPeriodSwitch,
            layoutMode: editForm.layoutMode,
            showAggregateStats: editForm.showAggregateStats,
            showIndividualRecords: editForm.showIndividualRecords,
            sections: editForm.sections,
            hiddenRecordFlags: editForm.hiddenRecordFlags,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save configuration.');
      }
      setPages((prev) =>
        prev.map((item) => (item.slug === editingPage.slug ? data.page : item))
      );
      setEditingPage(null);
      setEditForm(null);
      setFeedback({
        type: 'success',
        message: `Saved configuration for /public/${editingPage.slug}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update page configuration.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/public-pages/${encodeURIComponent(deleteTarget.slug)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete public page.');
      }
      setPages((prev) => prev.filter((item) => item.slug !== deleteTarget.slug));
      setFeedback({
        type: 'success',
        message: `Deleted custom public page /public/${deleteTarget.slug}.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete page.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = async (slug: string) => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/public/${slug}`
        : `/public/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({
        type: 'success',
        message: `Copied public link: ${url}`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: `Unable to access clipboard. Copy manually: ${url}`,
      });
    }
  };

  return (
    <Box>
      <Card
        sx={{
          p: 3,
          borderRadius: '16px',
          border: `1px solid ${dzfColors.navy[500]}25`,
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          bgcolor: '#ffffff',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            mb: 2.5,
          }}
        >
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
              <LayersIcon size={20} color={dzfColors.navy[700]} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
                Public Planning & Transparency Pages Control
              </Typography>
              <Chip
                size="small"
                icon={<ShieldIcon size={14} />}
                label="Admin Role Only"
                sx={{
                  bgcolor: `${dzfColors.gold[500]}20`,
                  color: dzfColors.gold[700],
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Configure zero-auth planning pages under <strong>/public/[slug]</strong> showing
              100% operational telemetry, legacy cohorts, and hidden or removed student flags.
              Search engine indexing is blocked (<code>noindex, nofollow</code>) and private PII
              (phones, emails, addresses, guardians, passwords) is strictly excluded.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon size={16} />}
              onClick={loadPages}
              disabled={loading}
              sx={{ textTransform: 'none', borderRadius: '10px', fontWeight: 600 }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<PlusIcon size={16} />}
              onClick={() => {
                setCreateForm(createEmptyFormState());
                setCreateOpen(true);
              }}
              sx={{
                textTransform: 'none',
                borderRadius: '10px',
                fontWeight: 700,
                bgcolor: dzfColors.navy[700],
                '&:hover': { bgcolor: dzfColors.navy[900] },
              }}
            >
              Create Custom Public Page
            </Button>
          </Stack>
        </Stack>

        {feedback && (
          <Alert
            severity={feedback.type}
            onClose={() => setFeedback(null)}
            sx={{ mb: 2, borderRadius: '10px' }}
          >
            {feedback.message}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: '12px', overflowX: 'auto' }}
          >
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Public Page & URL</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Period & Layout</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Disclosure</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Sections & Hidden</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pages.map((page) => {
                  const enabledSectionsCount = Object.values(page.sections || {}).filter(
                    Boolean
                  ).length;
                  const totalSectionsCount = Object.keys(DEFAULT_SECTIONS).length;
                  const enabledHiddenCount = Object.values(
                    page.hiddenRecordFlags || {}
                  ).filter(Boolean).length;
                  const totalHiddenCount = Object.keys(DEFAULT_HIDDEN_FLAGS).length;

                  return (
                    <TableRow key={page.slug} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                            {page.title}
                          </Typography>
                          <Chip
                            size="small"
                            label={page.isBuiltIn ? 'Built-in' : 'Custom'}
                            color={page.isBuiltIn ? 'primary' : 'default'}
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                          />
                        </Stack>
                        <Typography
                          variant="caption"
                          sx={{ fontFamily: 'monospace', color: dzfColors.navy[700] }}
                        >
                          /public/{page.slug}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <FormControlLabel
                          control={
                            <Switch
                              size="small"
                              checked={page.enabled}
                              onChange={() => handleToggleEnabled(page)}
                            />
                          }
                          label={
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>
                              {page.enabled ? 'Live' : 'Disabled'}
                            </Typography>
                          }
                        />
                      </TableCell>

                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {page.defaultMode === 'all_time'
                              ? 'All-Time'
                              : `Year ${page.defaultYear}`}{' '}
                            | Layout: {page.layoutMode}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Visitor switch: {page.allowVisitorPeriodSwitch ? 'Allowed' : 'Locked'}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                          <Chip
                            size="small"
                            label={page.showAggregateStats ? 'Aggregates On' : 'Aggregates Off'}
                            color={page.showAggregateStats ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.7rem' }}
                          />
                          <Chip
                            size="small"
                            label={
                              page.showIndividualRecords
                                ? 'Rows On (Non-PII)'
                                : 'Rows Off'
                            }
                            color={page.showIndividualRecords ? 'info' : 'default'}
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.7rem' }}
                          />
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                          <CheckCircleIcon size={14} color="#16a34a" />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {enabledSectionsCount}/{totalSectionsCount} sections,{' '}
                            {enabledHiddenCount}/{totalHiddenCount} hidden flags
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                          <Tooltip title="Configure Sections & Hidden Flags">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenEdit(page)}
                            >
                              <SettingsIcon size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Copy Public URL">
                            <IconButton
                              size="small"
                              onClick={() => handleCopyUrl(page.slug)}
                            >
                              <CopyIcon size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={`Open /public/${page.slug} in new tab`}>
                            <IconButton
                              size="small"
                              component="a"
                              href={`/public/${page.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLinkIcon size={16} />
                            </IconButton>
                          </Tooltip>
                          {!page.isBuiltIn && (
                            <Tooltip title="Delete Custom Page">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleteTarget(page)}
                              >
                                <TrashIcon size={16} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {pages.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No public planning pages found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Create Custom Public Page Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => !saving && setCreateOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Create Custom Public Planning Page
        </DialogTitle>
        <DialogContent dividers>
          <PageConfigFormFields
            mode="create"
            form={createForm}
            onChange={setCreateForm}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setCreateOpen(false)}
            disabled={saving}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateSubmit}
            disabled={saving || !createForm.slug.trim() || !createForm.title.trim()}
            sx={{ textTransform: 'none', fontWeight: 700, bgcolor: dzfColors.navy[700] }}
          >
            {saving ? 'Creating...' : 'Create Public Page'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Configuration Dialog */}
      <Dialog
        open={Boolean(editingPage && editForm)}
        onClose={() => {
          if (!saving) {
            setEditingPage(null);
            setEditForm(null);
          }
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Configure Public Page: /public/{editingPage?.slug}
        </DialogTitle>
        <DialogContent dividers>
          {editForm && (
            <PageConfigFormFields
              mode="edit"
              form={editForm}
              onChange={setEditForm}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => {
              setEditingPage(null);
              setEditForm(null);
            }}
            disabled={saving}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleEditSubmit}
            disabled={saving || !editForm?.title.trim()}
            sx={{ textTransform: 'none', fontWeight: 700, bgcolor: dzfColors.navy[700] }}
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !saving && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Custom Public Page</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to delete{' '}
            <strong>/public/{deleteTarget?.slug}</strong> ({deleteTarget?.title})? Built-in
            pages cannot be deleted and visitors hitting this URL will receive a 404.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={saving}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={saving}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {saving ? 'Deleting...' : 'Delete Page'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default PublicPagesGovernanceCard;
