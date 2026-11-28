import axiosClient from './axiosClient';

export const listHeldPayments = () =>
  axiosClient.get('/api/admin/payments/held').then((res) => res.data.data ?? res.data);

export const approvePayment = (id, reviewerId) =>
  axiosClient
    .post(`/api/admin/payments/${id}/approve?reviewerId=${reviewerId}`)
    .then((res) => res.data.data ?? res.data);

export const rejectPayment = (id, reviewerId) =>
  axiosClient
    .post(`/api/admin/payments/${id}/reject?reviewerId=${reviewerId}`)
    .then((res) => res.data.data ?? res.data);