import Box from '@mui/material/Box';

// ----------------------------------------------------------------------

export function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ai-processing-tabpanel-${index}`}
      aria-labelledby={`ai-processing-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export function a11yProps(index) {
  return {
    id: `ai-processing-tab-${index}`,
    'aria-controls': `ai-processing-tabpanel-${index}`,
  };
}
