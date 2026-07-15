import { Helmet } from 'react-helmet-async';
// sections
import { AIProcessingView } from 'src/sections/ai-processing/view';

// ----------------------------------------------------------------------

export default function AIProcessingPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: AI Processing</title>
      </Helmet>

      <AIProcessingView />
    </>
  );
}
