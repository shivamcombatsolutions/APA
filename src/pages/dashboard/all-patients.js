import { Helmet } from 'react-helmet-async';
// sections
import AllPatientsView from 'src/sections/all-patients/view/all-patients-view';

// ----------------------------------------------------------------------

export default function AllPatientsPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: All Patients</title>
      </Helmet>

      <AllPatientsView />
    </>
  );
}
