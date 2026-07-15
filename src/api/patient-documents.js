import axios, { endpoints } from 'src/utils/axios';

export async function uploadPatientDocuments({ patientId, docKey, files, claimId }) {
  const formData = new FormData();
  formData.append('docKey', docKey);
  if (claimId) {
    formData.append('claimId', claimId);
  }
  (files || []).forEach((f) => {
    formData.append('files', f);
  });

  const res = await axios.post(endpoints.patients.documents(patientId), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return res.data;
}


