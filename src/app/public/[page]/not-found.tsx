import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import { ShieldIcon } from '@/components/ui/DZFIcons';

export default function PublicPageNotFound() {
  return (
    <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
      <Card
        sx={{
          maxWidth: 560,
          width: '100%',
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
          borderRadius: '16px',
          border: `1px solid ${dzfColors.surfaces.border}`,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '14px',
            bgcolor: `${dzfColors.navy[500]}15`,
            color: dzfColors.navy[700],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <ShieldIcon size={28} />
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 800, color: dzfColors.navy[900], mb: 1 }}>
          Planning Page Unavailable
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
          The requested planning report does not exist or has been disabled by the Foundation
          Administrator.
        </Typography>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'center' }}
        >
          <Button
            component={Link}
            href="/public/stats"
            variant="contained"
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              bgcolor: dzfColors.navy[700],
              '&:hover': { bgcolor: dzfColors.navy[900] },
            }}
          >
            Open Foundation Stats
          </Button>
          <Button
            component={Link}
            href="/public/legacy-cohorts"
            variant="outlined"
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Legacy Cohorts Archive
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}
