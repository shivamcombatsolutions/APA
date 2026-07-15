import { Helmet } from 'react-helmet-async';
// sections
import { CommunicationView } from 'src/sections/communication/view';

// ----------------------------------------------------------------------

export default function CommunicationsPage() {


  return (
    <>
      <Helmet>
        <title> Dashboard: Communications</title>
      </Helmet>

      <CommunicationView />
    </>
  );
}
