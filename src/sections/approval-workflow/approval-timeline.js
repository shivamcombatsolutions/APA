import PropTypes from 'prop-types';
// @mui
import { Avatar, Box, Button, Card, Stack, Typography, useTheme } from '@mui/material';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

ApprovalTimeline.propTypes = {
  stages: PropTypes.array,
  completedCount: PropTypes.number,
  onReject: PropTypes.func,
  onApprove: PropTypes.func,
};

export default function ApprovalTimeline({ stages, completedCount, onReject, onApprove }) {
  const theme = useTheme();

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return 'eva:checkmark-circle-2-fill';
      case 'in-review':
        return 'eva:clock-fill';
      case 'rejected':
        return 'eva:close-circle-fill';
      default:
        return 'eva:radio-button-off-fill';
    }
  };

  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 4 }}>
        Approval Timeline
      </Typography>

      <Box sx={{ position: 'relative', pl: { xs: 0, md: 4 } }}>
        {/* Vertical Line */}
        <Box
          sx={{
            position: 'absolute',
            left: { xs: 20, md: 52 },
            top: 0,
            bottom: 0,
            width: 4,
            bgcolor: 'divider',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            left: { xs: 20, md: 52 },
            top: 0,
            width: 4,
            height: `${(completedCount / stages.length) * 100}%`,
            background: `linear-gradient(to bottom, ${theme.palette.success.main}, ${theme.palette.info.main})`,
            zIndex: 0,
            transition: 'height 0.5s ease-in-out',
          }}
        />

        <Stack spacing={4}>
          {stages.map((stage, index) => {
            const isActive = stage.status === 'in-review';
            const isCompleted = stage.status === 'completed';
            const isPending = stage.status === 'pending';

            let statusColor = 'text.disabled';
            if (isCompleted) statusColor = 'success.main';
            if (isActive) statusColor = 'info.main';
            if (stage.status === 'rejected') statusColor = 'error.main';

            return (
              <Box key={stage.id} sx={{ position: 'relative', pl: { xs: 6, md: 8 } }}>
                {/* Timeline Dot/Icon */}
                <Box
                  sx={{
                    position: 'absolute',
                    left: { xs: 0, md: 1 },
                    top: 0,
                    width: 40,
                    height: 40,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    border: `3px solid`,
                    borderColor: statusColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1,
                    ...(isActive && {
                      boxShadow: theme.customShadows?.z8 || 4,
                    }),
                  }}
                >
                  {isPending ? (
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.disabled', fontWeight: 'bold' }}
                    >
                      {index + 1}
                    </Typography>
                  ) : (
                    <Iconify
                      icon={getStatusIcon(stage.status)}
                      width={24}
                      sx={{ color: statusColor }}
                    />
                  )}
                </Box>

                {/* Card Content */}
                <Card
                  sx={{
                    p: 3,
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    ...(isActive && {
                      boxShadow: theme.customShadows?.z8 || 8,
                      borderColor: 'info.main',
                    }),
                    ...(isCompleted && {
                      borderColor: 'success.main',
                    }),
                  }}
                >
                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    alignItems="flex-start"
                    justifyContent="space-between"
                  >
                    <Stack direction="row" spacing={2} flexGrow={1}>
                      <Avatar
                        sx={{
                          bgcolor: isCompleted
                            ? 'success.lighter'
                            : isActive
                            ? 'info.lighter'
                            : 'action.selected',
                          color: isCompleted
                            ? 'success.dark'
                            : isActive
                            ? 'info.dark'
                            : 'text.secondary',
                        }}
                      >
                        {stage.avatar}
                      </Avatar>
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                          <Typography variant="subtitle1">{stage.role}</Typography>
                          <Box
                            sx={{
                              px: 1,
                              py: 0.25,
                              bgcolor: isCompleted
                                ? 'success.lighter'
                                : isActive
                                ? 'info.lighter'
                                : 'action.selected',
                              color: isCompleted
                                ? 'success.dark'
                                : isActive
                                ? 'info.dark'
                                : 'text.secondary',
                              borderRadius: 1,
                              typography: 'caption',
                              fontWeight: 'bold',
                            }}
                          >
                            {stage.status === 'in-review'
                              ? 'In Review'
                              : stage.status.charAt(0).toUpperCase() + stage.status.slice(1)}
                          </Box>
                        </Stack>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                          {stage.approver}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={2}
                          sx={{ typography: 'caption', color: 'text.secondary' }}
                        >
                          <Box component="span">Duration: {stage.duration}</Box>
                          {stage.timestamp && (
                            <Box component="span">• Completed: {stage.timestamp}</Box>
                          )}
                        </Stack>
                      </Box>
                    </Stack>

                    {isActive && stage.canApprove && (
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<Iconify icon="eva:checkmark-fill" />}
                          onClick={() => onApprove(stage.id)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<Iconify icon="eva:close-fill" />}
                          onClick={() => onReject(stage.id)}
                        >
                          Reject
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Card>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Card>
  );
}
