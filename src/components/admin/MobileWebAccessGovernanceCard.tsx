'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import { dzfColors } from '@/theme/colors';
import { DZFButton } from '@/components/ui/DZFButton';
import { DZFBadge } from '@/components/ui/DZFBadge';
import { LaptopIcon, ShieldIcon, AlertTriangleIcon } from '@/components/ui/DZFIcons';
import type { ISystemSettingsDTO } from '@/lib/admin/types';

interface MobileWebAccessGovernanceCardProps {
  settings?: ISystemSettingsDTO;
  onSettingsUpdated?: (updated: Partial<ISystemSettingsDTO>) => void;
  onNotification?: (notif: { type: 'success' | 'error'; message: string }) => void;
}

export function MobileWebAccessGovernanceCard({
  settings,
  onSettingsUpdated,
  onNotification,
}: MobileWebAccessGovernanceCardProps) {
  const allowMobile = Boolean(settings?.allowMobileWebAccess);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleTogglePolicy = async () => {
    setLoading(true);
    setFeedback(null);
    const targetState = !allowMobile;

    try {
      const res = await fetch('/api/admin/settings/mobile-access', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowMobileWebAccess: targetState }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update mobile web access policy.');
      }

      if (onSettingsUpdated) {
        onSettingsUpdated({ allowMobileWebAccess: data.allowMobileWebAccess });
      }

      const successMsg =
        data.message ||
        (targetState
          ? 'Mobile and tablet web access has been permitted for staff workspaces.'
          : 'Desktop workstation policy enforced. Mobile and tablet web access is now restricted.');

      setFeedback({ type: 'success', message: successMsg });
      if (onNotification) {
        onNotification({ type: 'success', message: successMsg });
      }
      setConfirmOpen(false);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update mobile access policy.';
      setFeedback({ type: 'error', message: errorMsg });
      if (onNotification) {
        onNotification({ type: 'error', message: errorMsg });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card
        sx={{
          p: 3,
          borderRadius: '16px',
          border: `1px solid ${allowMobile ? '#16a34a40' : `${dzfColors.gold[500]}40`}`,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          bgcolor: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle accent bar */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            bgcolor: allowMobile ? '#16a34a' : dzfColors.gold[500],
          }}
        />

        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                bgcolor: allowMobile ? '#16a34a15' : `${dzfColors.gold[500]}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: allowMobile ? '#15803d' : dzfColors.gold[700],
              }}
            >
              <LaptopIcon size={24} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: dzfColors.navy[900] }}>
                Mobile & Tablet Web Access Governance
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: '#64748b' }}>
                Desktop workstation requirement and device access policy for staff operations
              </Typography>
            </Box>
          </Box>

          <DZFBadge
            variant={allowMobile ? 'success' : 'warning'}
            label={allowMobile ? '📱 MOBILE & TABLET PERMITTED' : '💻 DESKTOP WORKSTATIONS ONLY'}
            size="medium"
          />
        </Box>

        {feedback && (
          <Alert
            severity={feedback.type}
            onClose={() => setFeedback(null)}
            sx={{ mb: 2, borderRadius: '10px', fontSize: '0.85rem' }}
          >
            {feedback.message}
          </Alert>
        )}

        <Box
          sx={{
            p: 2,
            borderRadius: '12px',
            bgcolor: allowMobile ? '#f0fdf4' : '#fffbeb',
            border: `1px solid ${allowMobile ? '#bbf7d0' : '#fde68a'}`,
            mb: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <Box sx={{ color: allowMobile ? '#15803d' : dzfColors.gold[700], mt: 0.3 }}>
              {allowMobile ? <ShieldIcon size={20} /> : <AlertTriangleIcon size={20} />}
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.88rem', fontWeight: 600, color: allowMobile ? '#166534' : '#92400e', mb: 0.5 }}>
                {allowMobile ? 'Unrestricted Device Access Active' : 'Desktop Workstation Restriction Active (Default Policy)'}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: allowMobile ? '#15803d' : '#b45309', lineHeight: 1.5 }}>
                {allowMobile
                  ? 'Staff can access internal workspaces (/dashboard/*) and staff authentication (/auth/*) from smartphones, tablets, and desktop workstations alike.'
                  : 'Staff workspaces (/dashboard/*) and staff authentication (/auth/*) are restricted to desktop and laptop workstations. Mobile and tablet browsers are shown an institutional workstation notice.'}
              </Typography>
              <Typography sx={{ fontSize: '0.78rem', color: '#64748b', mt: 1 }}>
                ℹ️ Public reading articles (<code style={{ color: dzfColors.maroon[700] }}>/public/transcomm</code>) and backend REST APIs (<code style={{ color: dzfColors.maroon[700] }}>/api/*</code>) remain accessible on all devices regardless of this setting.
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.5 }}>
          <DZFButton
            variant={allowMobile ? 'secondary' : 'primary'}
            onClick={() => setConfirmOpen(true)}
            startIcon={allowMobile ? <LaptopIcon size={18} /> : <ShieldIcon size={18} />}
          >
            {allowMobile ? 'Enforce Desktop Workstations Only' : 'Permit Mobile & Tablet Web Access'}
          </DZFButton>
        </Box>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => !loading && setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: '16px',
              p: 1,
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: dzfColors.navy[900], pb: 1 }}>
          {allowMobile
            ? 'Enforce Desktop Workstations Only?'
            : 'Permit Mobile & Tablet Web Access?'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                bgcolor: allowMobile ? `${dzfColors.gold[500]}15` : '#16a34a15',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: allowMobile ? dzfColors.gold[700] : '#15803d',
                flexShrink: 0,
              }}
            >
              <AlertTriangleIcon size={24} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.92rem', color: dzfColors.navy[900], mb: 1, fontWeight: 500 }}>
                {allowMobile
                  ? 'Switching to Desktop Workstations Only will restrict smartphones and tablets from loading staff dashboards and login pages.'
                  : 'Permitting mobile web access will allow staff to log in and use operational dashboards directly from phone and tablet web browsers.'}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.6 }}>
                • Public articles on <code style={{ color: dzfColors.maroon[700] }}>/public/transcomm</code> remain available to all mobile readers.
                <br />
                • External Attendance and Android API endpoints (<code style={{ color: dzfColors.maroon[700] }}>/api/*</code>) remain fully functional.
                <br />
                • This action is logged immediately in the system audit trail.
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <DZFButton
            variant="secondary"
            onClick={() => setConfirmOpen(false)}
            disabled={loading}
          >
            Cancel
          </DZFButton>
          <DZFButton
            variant="primary"
            onClick={handleTogglePolicy}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {loading
              ? 'Updating Policy...'
              : allowMobile
              ? 'Confirm: Enforce Desktop Only'
              : 'Confirm: Permit Mobile Access'}
          </DZFButton>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default MobileWebAccessGovernanceCard;
