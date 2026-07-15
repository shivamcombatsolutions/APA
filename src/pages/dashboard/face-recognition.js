import { Helmet } from 'react-helmet-async';
// sections
import { FaceRecognitionView } from 'src/sections/face-recognition/view';

// ----------------------------------------------------------------------

export default function FaceRecognitionPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Face Recognition</title>
      </Helmet>

      <FaceRecognitionView />
    </>
  );
}


