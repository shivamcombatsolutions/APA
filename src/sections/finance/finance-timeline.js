import PropTypes from 'prop-types';
// @mui
import { styled } from '@mui/material/styles';
import {
  Timeline,
  TimelineDot,
  TimelineItem,
  TimelineContent,
  TimelineSeparator,
  TimelineConnector,
} from '@mui/lab';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

const StyledTimeline = styled(Timeline)(({ theme }) => ({
  '& .MuiTimelineItem-root:before': {
    flex: 0,
    padding: 0,
  },
}));

export default function FinanceTimeline({ timeline }) {
  return (
    <Card>
      <CardHeader title="Transaction Timeline" />

      <StyledTimeline sx={{ p: 3, m: 0 }}>
        {timeline.map((item, index) => {
          const isLast = index === timeline.length - 1;
          const isCompleted = item.status === 'completed';
          const isInProgress = item.status === 'in-progress';

          return (
            <TimelineItem key={index}>
              <TimelineSeparator>
                <TimelineDot
                  color={
                    (isCompleted && 'success') ||
                    (isInProgress && 'info') ||
                    'grey'
                  }
                  sx={{
                    ...(isInProgress && {
                      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                       '@keyframes pulse': {
                        '0%, 100%': { opacity: 1 },
                        '50%': { opacity: .5 },
                      },
                    }),
                  }}
                >
                  {isCompleted && <Iconify icon="eva:checkmark-fill" width={14} />}
                  {isInProgress && <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'common.white' }} />}
                  {!isCompleted && !isInProgress && <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'common.white' }} />}
                </TimelineDot>
                {!isLast && <TimelineConnector />}
              </TimelineSeparator>

              <TimelineContent sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="subtitle2">{item.stage}</Typography>
                  <Chip
                    label={
                      (isCompleted && 'Complete') ||
                      (isInProgress && 'Processing') ||
                      'Pending'
                    }
                    size="small"
                    color={
                      (isCompleted && 'success') ||
                      (isInProgress && 'info') ||
                      'default'
                    }
                    variant="soft"
                  />
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {item.date}
                </Typography>
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </StyledTimeline>
    </Card>
  );
}

FinanceTimeline.propTypes = {
  timeline: PropTypes.array,
};
