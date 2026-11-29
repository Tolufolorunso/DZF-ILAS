'use client';

import * as React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import { AlertTriangleIcon } from '@/components/ui/DZFIcons';

export default function PublicPlanningError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
      <Card
        sx={{
          maxWidth: 520,
          width: '100%',
          p: 4,
          textAlign: 'center',
          borderRadius: '16px',
          border: `1px solid ${dzfColors.maroon[200]}`,
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '12px',
            bgcolor: dzfColors.maroon[50],
            color: dzfColors.maroon[700],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <AlertTriangleIcon size={26} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, color: dzfColors.navy[900], mb: 1 }}>
          Unable to Load Planning Report
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          A temporary error occurred while retrieving the public planning statistics.
        </Typography>
        <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'center' }}>
          <Button
            variant="contained"
            onClick={reset}
            sx={{ textTransform: 'none', fontWeight: 700, bgcolor: dzfColors.navy[700] }}
          >
            Try Again
          </Button>
          <Button component={Link} href="/public" variant="outlined" sx={{ textTransform: 'none' }}>
            Portal Directory
          </Button>
          <Button component={Link} href="/public/transcomm" variant="outlined" sx={{ textTransform: 'none' }}>
            Knowledge Hub
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}
