import axiosClient from './axiosClient';

export const uploadDocument = (userId, { requestType, requestId, documentType, file }) => {
  const formData = new FormData();
  formData.append('userId', userId);
  if (requestType) formData.append('requestType', requestType);
  if (requestId) formData.append('requestId', requestId);
  formData.append('documentType', documentType);
  formData.append('file', file);

  return axiosClient
    .post('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data.data ?? res.data);
};

export const getDocument = (id, userId) =>
  axiosClient.get(`/api/documents/${id}?userId=${userId}`).then((res) => res.data.data ?? res.data);