import axiosClient from './axiosClient';

export const listFdClosures = (userId) =>
  axiosClient.get(`/api/fd-closures?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const createFdClosure = (userId, payload) =>
  axiosClient
    .post(`/api/fd-closures?userId=${userId}`, payload)
    .then((res) => res.data.data ?? res.data);

export const listAccountClosures = (userId) =>
  axiosClient.get(`/api/account-closures?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const createAccountClosure = (userId, payload) =>
  axiosClient
    .post(`/api/account-closures?userId=${userId}`, payload)
    .then((res) => res.data.data ?? res.data);