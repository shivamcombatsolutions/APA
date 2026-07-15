import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function CommunicationChannels({ channels, onToggle, patient }) {
  const patientPhone = patient?.contactNumber || '+856 20 5555 1234';
  const patientEmail = patient?.email || 'patient@email.com';

  const CHANNEL_CONFIG = [
    {
      id: 'sms',
      label: 'SMS Notification',
      subLabel: patientPhone,
      icon: 'eva:smartphone-fill',
      color: '#246BFD',
      bgColor: alpha('#246BFD', 0.08),
    },
    {
      id: 'email',
      label: 'Email Notification',
      subLabel: patientEmail,
      icon: 'eva:email-fill',
      color: '#1BC47D',
      bgColor: alpha('#1BC47D', 0.08),
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Message',
      subLabel: patientPhone,
      icon: 'eva:message-circle-fill',
      color: '#25D366',
      bgColor: alpha('#25D366', 0.08),
    },
    // {
    //   id: 'portal',
    //   label: 'Patient Portal Alert',
    //   subLabel: 'In-app notification',
    //   icon: 'eva:bell-fill',
    //   color: '#FF9C27',
    //   bgColor: alpha('#FF9C27', 0.08),
    // },
  ];

  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 3 }}>
        Notification Channels
      </Typography>

      <Stack spacing={2}>
        {CHANNEL_CONFIG.map((channel) => {
          const isSelected = channels[channel.id];

          return (
            <Box
              key={channel.id}
              onClick={() => onToggle(channel.id)}
              sx={{
                p: 2,
                borderRadius: 1.5,
                border: (theme) => `2px solid ${isSelected ? channel.color : theme.palette.divider}`,
                bgcolor: isSelected ? channel.bgColor : 'transparent',
                cursor: 'pointer',
                transition: (theme) => theme.transitions.create('all'),
                '&:hover': {
                  borderColor: isSelected ? channel.color : 'text.disabled',
                },
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: isSelected ? channel.color : 'action.hover',
                      color: isSelected ? 'white' : 'text.disabled',
                      transition: (theme) => theme.transitions.create('all'),
                    }}
                  >
                    <Iconify icon={channel.icon} width={24} />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2">{channel.label}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {channel.subLabel}
                    </Typography>
                  </Box>
                </Stack>

                <Switch
                  checked={isSelected}
                  onChange={() => {}}
                  inputProps={{ 'aria-label': channel.label }}
                  sx={{
                    pointerEvents: 'none',
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: channel.color,
                      '&:hover': {
                        backgroundColor: alpha(channel.color, 0.08),
                      },
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: channel.color,
                    },
                  }}
                />
              </Stack>
            </Box>
          );
        })}
      </Stack>

      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 1.5,
          border: '1px solid',
          borderColor: '#246BFD',
          bgcolor: alpha('#246BFD', 0.08),
        }}
      >
        <Typography variant="caption" sx={{ color: 'text.primary' }}>
          <Box component="span" sx={{ color: '#246BFD', fontWeight: 'bold', mr: 0.5 }}>
            Note:
          </Box>
          Notifications will be sent to all enabled channels simultaneously
        </Typography>
      </Box>
    </Card>
  );
}

CommunicationChannels.propTypes = {
  channels: PropTypes.object,
  onToggle: PropTypes.func,
};
