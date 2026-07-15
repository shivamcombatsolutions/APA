import { Helmet } from 'react-helmet-async';
import { PolicyCoverageView } from 'src/sections/policy-coverage/view';

// ----------------------------------------------------------------------

export default function PolicyCoveragePage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Policy coverage</title>
      </Helmet>

      <PolicyCoverageView />
    </>
  );
}
