import { Helmet } from 'react-helmet-async';
// @mui
// sections
import { DocumentCollectionView } from 'src/sections/document-collection/view';

// ----------------------------------------------------------------------

export default function DocumentCollectionPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Document Collection</title>
      </Helmet>

      <DocumentCollectionView />
    </>
  );
}
