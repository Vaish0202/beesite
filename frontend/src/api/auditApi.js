import axiosClient from './axiosClient';

export const listAuditLogs = () =>
  axiosClient.get('/api/admin/audit-logs').then((res) => res.data.data ?? res.data);
