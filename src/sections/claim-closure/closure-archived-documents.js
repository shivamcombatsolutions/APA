import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Unstable_Grid2';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function ClosureArchivedDocuments({ documents, onDownload, onView }) {
  return (
    <Card>
      <CardHeader
        title="Archived Documents"
        subheader={`${documents.length} documents secured`}
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.08),
              color: 'secondary.main',
            }}
          >
            <Iconify icon="eva:archive-fill" width={24} />
          </Box>
        }
        // action={
          // <Button
          //   size="small"
          //   variant="contained"
          //   color="primary"
          //   startIcon={<Iconify icon="eva:download-fill" />}
          //   disabled // Not implemented yet
          // >
          //   Download All
          // </Button>
        // }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={2}>
          {documents.map((doc, index) => (
            <Grid key={index} xs={12} md={6} sx={{ display: 'flex' }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  minHeight: 88,
                  height: '100%',
                  width: '100%',
                  '&:hover': {
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.16),
                    '& .action-buttons': { opacity: 1 },
                  },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 1,
                    bgcolor: 'common.white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'info.main',
                  }}
                >
                  <Iconify icon="eva:file-text-fill" width={24} />
                </Box>
                
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      display: '-webkit-box',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {doc.originalName}
                  </Typography>
                  <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                    {doc.fileName ? `${doc.fileName} • ` : ''}{doc.size} • {doc.date}
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  className="action-buttons"
                  sx={{ opacity: 0, transition: 'opacity 0.2s' }}
                >
                  <IconButton size="small" onClick={() => onView && onView(doc)}>
                    <Iconify icon="eva:eye-fill" width={18} />
                  </IconButton>
                  <IconButton size="small" onClick={() => onDownload && onDownload(doc)}>
                    <Iconify icon="eva:download-fill" width={18} />
                  </IconButton>
                </Stack>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Box
          sx={{
            mt: 3,
            p: 2,
            borderRadius: 1.5,
            border: (theme) => `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`,
            bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.08),
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Iconify icon="solar:lock-keyhole-bold" width={24} sx={{ color: 'secondary.main' }} />
          <Box>
            <Typography variant="subtitle2">Documents Secured</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              All documents are encrypted and archived with restricted access
            </Typography>
          </Box>
        </Box>
      </Box>
    </Card>
  );
}

ClosureArchivedDocuments.propTypes = {
  documents: PropTypes.array,
  onDownload: PropTypes.func,
  onView: PropTypes.func,
};
