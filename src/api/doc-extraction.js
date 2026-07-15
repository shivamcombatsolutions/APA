import axios from 'axios';
import { DOC_EXTRACTION_API } from 'src/config-global';

const axiosInstance = axios.create({ baseURL: DOC_EXTRACTION_API });

if (!DOC_EXTRACTION_API) {
  console.error('DOC_EXTRACTION_API is not defined. Please check your .env file and restart the server.');
}

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong')
);

export async function verifyDocument(formData) {
  const res = await axiosInstance.post('/api/ocr/passport', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return res.data;
}
