import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';

export default function AnnualStatsLoading() {
  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto', py: 2 }}>
      <Skeleton variant="rounded" height={124} sx={{ borderRadius: '16px', mb: 3 }} />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[1, 2, 3, 4].map((idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
            <Skeleton variant="rounded" height={110} sx={{ borderRadius: '12px' }} />
          </Grid>
        ))}
      </Grid>
      <Skeleton variant="rounded" height={280} sx={{ borderRadius: '12px', mb: 3 }} />
      <Grid container spacing={2.5}>
        {[1, 2].map((idx) => (
          <Grid key={idx} size={{ xs: 12, md: 6 }}>
            <Skeleton variant="rounded" height={240} sx={{ borderRadius: '12px' }} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
