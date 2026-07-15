import { Helmet } from 'react-helmet-async';
// sections
import { PatientCardGeneratedView } from 'src/sections/patient-card/view';

// ----------------------------------------------------------------------

export default function PatientCardGeneratedPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Digital Patient Card</title>
      </Helmet>

      <PatientCardGeneratedView />
    </>
  );
}


