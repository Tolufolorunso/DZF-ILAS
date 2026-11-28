'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';

type AccentTone = 'navy' | 'maroon' | 'gold' | 'green' | 'slate';

const ACCENT_MAP: Record<AccentTone, { border: string; value: string; bg: string }> = {
  navy: { border: dzfColors.navy[700], value: dzfColors.navy[900], bg: '#f4f8fc' },
  maroon: { border: dzfColors.maroon[900], value: dzfColors.maroon[900], bg: '#fdf5f5' },
  gold: { border: dzfColors.gold[500], value: dzfColors.gold[900], bg: '#fefcf3' },
  green: { border: '#16a34a', value: '#14532d', bg: '#f0fdf4' },
  slate: { border: '#475569', value: '#1e293b', bg: '#f8fafc' },
};

interface PublicSectionCardProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function PublicSectionCard({
  title,
  subtitle,
  actions,
  children,
}: PublicSectionCardProps) {
  return (
    <Card
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: '14px',
        border: `1px solid ${dzfColors.surfaces.border}`,
        boxShadow: '0 2px 10px rgba(23, 50, 77, 0.04)',
        bgcolor: '#ffffff',
        height: '100%',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: dzfColors.navy[900] }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions}
      </Stack>
      {children}
    </Card>
  );
}

interface PublicKpiTileProps {
  label: string;
  value: string | number;
  helper?: string;
  tone?: AccentTone;
}

export function PublicKpiTile({
  label,
  value,
  helper,
  tone = 'navy',
}: PublicKpiTileProps) {
  const palette = ACCENT_MAP[tone];
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: '12px',
        border: `1px solid ${dzfColors.surfaces.border}`,
        borderLeft: `4px solid ${palette.border}`,
        bgcolor: palette.bg,
        height: '100%',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: dzfColors.surfaces.textSecondary,
          fontWeight: 700,
          display: 'block',
          lineHeight: 1.25,
        }}
      >
        {label}
      </Typography>
      <Typography variant="h6" sx={{ fontWeight: 800, color: palette.value, mt: 0.4 }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Typography>
      {helper && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
          {helper}
        </Typography>
      )}
    </Box>
  );
}

interface TruncationBannerProps {
  shown: number;
  total: number;
  label: string;
}

export function TruncationBanner({ shown, total, label }: TruncationBannerProps) {
  if (total <= shown) return null;
  return (
    <Alert severity="info" sx={{ mb: 1.5, borderRadius: '10px', py: 0.25 }}>
      Showing {shown.toLocaleString()} of {total.toLocaleString()} {label} (row cap applied for fast
      mobile loading). Use search/filters to narrow records.
    </Alert>
  );
}

export function EmptySectionNotice({ message }: { message: string }) {
  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: '10px',
        bgcolor: dzfColors.surfaces.canvas,
        border: `1px dashed ${dzfColors.surfaces.border}`,
        textAlign: 'center',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
}
