'use client';

import * as React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { dzfColors } from '@/theme/colors';
import { DZFButton } from '@/components/ui/DZFButton';
import { DZFBadge } from '@/components/ui/DZFBadge';
import { LaptopIcon, BookIcon, RefreshIcon } from '@/components/ui/DZFIcons';

export function DesktopWorkstationSplash() {
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    window.location.reload();
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 4 },
        bgcolor: '#f8fafc',
        backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(111, 17, 17, 0.04) 0%, transparent 60%)',
      }}
    >
      <Card
        sx={{
          maxWidth: 560,
          width: '100%',
          p: { xs: 3.5, sm: 5 },
          borderRadius: '24px',
          border: `1px solid ${dzfColors.maroon[500]}25`,
          boxShadow: '0 24px 50px rgba(15, 23, 42, 0.08)',
          textAlign: 'center',
          bgcolor: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top maroon header bar */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            bgcolor: dzfColors.maroon[600],
          }}
        />

        {/* Icon & Badge */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2.5 }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '20px',
              bgcolor: `${dzfColors.maroon[600]}10`,
              color: dzfColors.maroon[600],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              border: `1px solid ${dzfColors.maroon[600]}20`,
            }}
          >
            <LaptopIcon size={38} />
          </Box>
          <DZFBadge
            variant="warning"
            label="INSTITUTIONAL POLICY • DESKTOP ONLY"
            size="medium"
          />
        </Box>

        {/* Heading */}
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            color: dzfColors.navy[900],
            fontSize: { xs: '1.4rem', sm: '1.65rem' },
            letterSpacing: '-0.02em',
            mb: 1.5,
          }}
        >
          Desktop Workstation Required
        </Typography>

        {/* Description */}
        <Typography
          sx={{
            fontSize: '0.95rem',
            color: '#475569',
            lineHeight: 1.65,
            mb: 3,
          }}
        >
          DZF-ILAS is an institutional digital workspace designed for high-density academic operations.
          Mobile phone and tablet access to staff operational workspaces and login portals has been restricted
          by the system administrator.
        </Typography>

        {/* Advisory Box */}
        <Box
          sx={{
            p: 2.5,
            borderRadius: '16px',
            bgcolor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            mb: 3.5,
            textAlign: 'left',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: dzfColors.navy[900],
              mb: 0.75,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <BookIcon size={16} color={dzfColors.maroon[600]} />
            Public Leadership Hub is Accessible on Mobile
          </Typography>
          <Typography sx={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.55 }}>
            Public visitors, students, and educators can continue reading DRNICER core value articles freely from any mobile device without logging in.
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Link href="/public/transcomm" style={{ textDecoration: 'none' }}>
            <DZFButton
              variant="primary"
              fullWidth
              startIcon={<BookIcon size={18} />}
            >
              Explore Leadership Articles (TransComm)
            </DZFButton>
          </Link>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Link href="/" style={{ textDecoration: 'none', flex: 1 }}>
              <DZFButton variant="secondary" fullWidth>
                System Homepage
              </DZFButton>
            </Link>

            <DZFButton
              variant="secondary"
              onClick={handleRefresh}
              disabled={refreshing}
              startIcon={<RefreshIcon size={16} />}
              sx={{ flex: 1 }}
            >
              {refreshing ? 'Checking...' : 'Check Access'}
            </DZFButton>
          </Box>
        </Box>

        {/* Footer meta */}
        <Typography sx={{ fontSize: '0.74rem', color: '#94a3b8', mt: 3 }}>
          Dzuels Educational Foundation • Academic SaaS & Administrative System
        </Typography>
      </Card>
    </Box>
  );
}

export default DesktopWorkstationSplash;
