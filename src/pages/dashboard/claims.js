import { Helmet } from 'react-helmet-async';
// sections
import { ClaimsListView } from 'src/sections/overview/analytics/view';

// ----------------------------------------------------------------------

export default function ClaimsListPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: All Claims</title>
      </Helmet>

      <ClaimsListView />
    </>
  );
}
