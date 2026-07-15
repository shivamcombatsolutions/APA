import { Helmet } from 'react-helmet-async';
// sections
import { ClaimClosureView } from 'src/sections/claim-closure/view';

// ----------------------------------------------------------------------

export default function ClaimClosurePage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Claim Closure</title>
      </Helmet>

      <ClaimClosureView />
    </>
  );
}
