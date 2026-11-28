import axiosClient from './axiosClient';

export const listBeneficiaries = (userId) =>
  axiosClient.get(`/api/beneficiaries?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const addBeneficiary = (userId, payload) =>
  axiosClient
    .post(`/api/beneficiaries?userId=${userId}`, payload)
    .then((res) => res.data.data ?? res.data);

export const deleteBeneficiary = (id, userId) =>
  axiosClient.delete(`/api/beneficiaries/${id}?userId=${userId}`);