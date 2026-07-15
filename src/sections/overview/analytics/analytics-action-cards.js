import PropTypes from 'prop-types';
// @mui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { alpha, useTheme } from '@mui/material/styles';
// components
import Iconify from 'src/components/iconify';
// theme
import { bgGradient } from 'src/theme/css';

// ----------------------------------------------------------------------

export default function AnalyticsActionCards({ cards, ...other }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} {...other}>
      {cards.map((card, index) => (
        <AnalyticsActionCard key={index} card={card} />
      ))}
    </Stack>
  );
}

// ----------------------------------------------------------------------

function AnalyticsActionCard({ card }) {
  const theme = useTheme();
  const { title, description, icon, actionLabel, gradient, borderColor } = card;

  return (
    <Card
      sx={{
        flex: 1,
        p: 3,
        position: 'relative',
        overflow: 'hidden',
        ...(gradient && {
          ...bgGradient({
            direction: '135deg',
            startColor: gradient.start,
            endColor: gradient.end,
          }),
        }),
        ...(borderColor && {
          border: `1px solid ${borderColor}`,
          backgroundColor: 'common.white',
        }),
      }}
    >
      <Stack spacing={2}>
        <Box
          sx={{
            width: 48,
            height: 48,
            color: gradient ? 'common.white' : borderColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>

        <Box>
          <Typography
            variant="h6"
            sx={{
              mb: 0.5,
              color: gradient ? 'common.white' : 'text.primary',
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: gradient ? alpha(theme.palette.common.white, 0.9) : 'text.secondary',
            }}
          >
            {description}
          </Typography>
        </Box>

        <Button
          variant={gradient ? 'contained' : 'outlined'}
          endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={16} height={16} />}
          sx={{
            alignSelf: 'flex-start',
            mt: 1,
            ...(gradient && {
              bgcolor: 'common.white',
              color: 'primary.main',
              '&:hover': {
                bgcolor: alpha(theme.palette.common.white, 0.9),
              },
            }),
            ...(borderColor && {
              borderColor,
              color: borderColor,
              '&:hover': {
                borderColor,
                bgcolor: alpha(borderColor, 0.08),
              },
            }),
          }}
        >
          {actionLabel}
        </Button>
      </Stack>
    </Card>
  );
}

AnalyticsActionCard.propTypes = {
  card: PropTypes.object,
};

AnalyticsActionCards.propTypes = {
  cards: PropTypes.array,
};
