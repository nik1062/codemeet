import apiClient from './client';

export const getReportAnalytics = async () => {
  const res = await apiClient.get('/reports/analytics');
  return res.data !== undefined ? res.data : res;
};

export const generateReport = async (reportPayload) => {
  const res = await apiClient.post('/reports/generate', reportPayload);
  return res.data !== undefined ? res.data : res;
};

export const getReportBySessionId = async (sessionId) => {
  const res = await apiClient.get(`/reports/${sessionId}`);
  return res.data !== undefined ? res.data : res;
};
