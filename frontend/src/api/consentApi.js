import axiosClient from './axiosClient';

export const listConsents = (userId) =>
  axiosClient.get(`/api/consents?userId=${userId}`).then((res) => res.data.data ?? res.data);

export const createConsent = (userId, linkedAccountId, purpose, dataScope, validityDays = 90) =>
  axiosClient
    .post('/api/consents', { userId, linkedAccountId, purpose, dataScope, validityDays })
    .then((res) => res.data.data ?? res.data);

export const revokeConsent = (consentId, userId) =>
  axiosClient
    .post(`/api/consents/${consentId}/revoke?userId=${userId}`)
    .then((res) => res.data.data ?? res.data);

export const renewConsent = (consentId, userId, validityDays = 90) =>
  axiosClient
    .post(`/api/consents/${consentId}/renew?userId=${userId}&validityDays=${validityDays}`)
    .then((res) => res.data.data ?? res.data);