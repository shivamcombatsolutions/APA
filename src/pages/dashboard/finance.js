import { Helmet } from 'react-helmet-async';
// sections
import { FinanceView } from 'src/sections/finance/view';

// ----------------------------------------------------------------------

export default function FinancePage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Finance</title>
      </Helmet>

      <FinanceView />
    </>
  );
}
