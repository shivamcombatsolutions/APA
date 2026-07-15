import { Helmet } from 'react-helmet-async';
// sections
import AIVerificationView from 'src/sections/ai-verification/view/ai-verification-view';

// ----------------------------------------------------------------------

export default function AIVerificationPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: AI Verification</title>
      </Helmet>

      <AIVerificationView />
    </>
  );
}
