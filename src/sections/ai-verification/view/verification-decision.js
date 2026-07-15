import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Box, Grid, Button } from '@mui/material';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

VerificationDecision.propTypes = {
  overallDecision: PropTypes.oneOf(['pass', 'warning', 'fail']).isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export function VerificationDecision({ overallDecision, onNavigate }) {
  const getDecisionGradient = () => {
    switch (overallDecision) {
      case 'pass':
        return 'linear-gradient(135deg, #1BC47D 0%, #246BFD 100%)';
      case 'warning':
        return 'linear-gradient(135deg, #FF9C27 0%, #FF6B35 100%)';
      case 'fail':
        return 'linear-gradient(135deg, #FF4E5A 0%, #FF1744 100%)';
      default:
        return 'linear-gradient(135deg, #9E9E9E 0%, #757575 100%)';
    }
  };

  // Pass Decision
  if (overallDecision === 'pass') {
    return (
      <Grid item xs={12}>
        <Card
          sx={{
            background: getDecisionGradient(),
            color: 'white',
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box display="flex" alignItems="center" gap={3} mb={3}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="solar:check-circle-bold" sx={{ fontSize: 40 }} />
              </Box>
              <Box>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  Claim Approved for Workflow
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  All verification checks passed successfully
                </Typography>
              </Box>
            </Box>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={onNavigate}
              sx={{
                bgcolor: 'white',
                color: '#246BFD',
                py: 2,
                '&:hover': {
                  bgcolor: '#F5F5F5',
                },
              }}
              endIcon={<Iconify icon="solar:arrow-right-bold" />}
            >
              Continue to Approval Workflow
            </Button>
          </CardContent>
        </Card>
      </Grid>
    );
  }

  // Warning Decision
  if (overallDecision === 'warning') {
    return (
      <>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: getDecisionGradient(),
              color: 'white',
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" alignItems="center" gap={3} mb={3}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Iconify icon="solar:danger-triangle-bold" sx={{ fontSize: 40 }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ mb: 1 }}>
                    Review Required
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Warnings detected - admin review needed
                  </Typography>
                </Box>
              </Box>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={onNavigate}
                sx={{
                  bgcolor: 'white',
                  color: '#FF9C27',
                  py: 2,
                  '&:hover': {
                    bgcolor: '#F5F5F5',
                  },
                }}
                endIcon={<Iconify icon="solar:arrow-right-bold" />}
              >
                Send to Admin Review
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              border: 2,
              borderColor: '#FF9C27',
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Warning Summary
              </Typography>
              <Box component="ul" sx={{ pl: 2, m: 0 }}>
                <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                  Amount verification needed: Claim amount (16,600,000 LAK) is 35% higher than average procedure cost (12,300,000 LAK)
                </Typography>
                <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                  Manual review recommended before final approval to verify cost justification
                </Typography>
                <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                  All other verification checks (6/7) passed successfully with high confidence
                </Typography>
                <Typography component="li" variant="body2">
                  Estimated review time: 2-4 business hours
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </>
    );
  }

  // Fail Decision
  return (
    <>
      <Grid item xs={12} md={6}>
        <Card
          sx={{
            background: getDecisionGradient(),
            color: 'white',
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box display="flex" alignItems="center" gap={3} mb={3}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="solar:close-circle-bold" sx={{ fontSize: 40 }} />
              </Box>
              <Box>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  Claim Failed Verification
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Critical issues detected
                </Typography>
              </Box>
            </Box>
            <Button
              fullWidth
              variant="contained"
              size="large"
              sx={{
                bgcolor: 'white',
                color: '#FF4E5A',
                py: 2,
                '&:hover': {
                  bgcolor: '#F5F5F5',
                },
              }}
            >
              Send for Manual Review
            </Button>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card
          sx={{
            border: 2,
            borderColor: '#FF4E5A',
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Failure Reasons
            </Typography>
            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Critical verification checks failed
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Admin intervention required
              </Typography>
              <Typography component="li" variant="body2">
                Cannot proceed to automated workflow
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </>
  );
}
