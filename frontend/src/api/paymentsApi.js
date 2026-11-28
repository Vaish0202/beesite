import axiosClient from './axiosClient';

export const listPayments = (userId) =>
  axiosClient.get(`/api/payments?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const createPayment = (userId, payload) =>
  axiosClient
    .post(`/api/payments?userId=${userId}`, payload)
    .then((res) => res.data.data ?? res.data);

export const confirmMfa = (paymentId, userId, otp) =>
  axiosClient
    .post(`/api/payments/${paymentId}/confirm-mfa?userId=${userId}`, { otp })
    .then((res) => res.data.data ?? res.data);