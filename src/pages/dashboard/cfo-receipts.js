import { Helmet } from 'react-helmet-async';
// sections
import CfoReceiptsView from 'src/sections/cfo-receipts/view/cfo-receipts-view';

// ----------------------------------------------------------------------

export default function CfoReceiptsPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: CFO Receipts</title>
      </Helmet>

      <CfoReceiptsView />
    </>
  );
}
