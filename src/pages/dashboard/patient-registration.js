import { Helmet } from 'react-helmet-async';
// sections
import { PatientRegistrationView } from 'src/sections/patient-registration/view';

// ----------------------------------------------------------------------

export default function PatientRegistrationPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Patient Registration</title>
      </Helmet>

      <PatientRegistrationView />
    </>
  );
}
