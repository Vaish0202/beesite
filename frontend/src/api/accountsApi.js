import axiosClient from './axiosClient';

export const listBanks = () =>
  axiosClient.get('/api/banks').then((res) => res.data.data ?? res.data);

export const listAccounts = (userId) =>
  axiosClient.get(`/api/accounts?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const linkAccount = (userId, bankCode, customerRef) =>
  axiosClient
    .post('/api/accounts/link', { userId, bankCode, customerRef })
    .then((res) => res.data.data ?? res.data);

export const getAccountBalance = (accountId, userId) =>
  axiosClient
    .get(`/api/accounts/${accountId}/balance?userId=${userId}`)
    .then((res) => res.data.data ?? res.data);

export const getAccountTransactions = (accountId, userId) =>
  axiosClient
    .get(`/api/accounts/${accountId}/transactions?userId=${userId}`)
    .then((res) => res.data.data ?? res.data);