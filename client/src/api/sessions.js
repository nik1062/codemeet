import apiClient from './client';

export const getSessions = async () => {
  const res = await apiClient.get('/sessions');
  return res.data !== undefined ? res.data : res;
};

export const createSession = async (sessionData) => {
  const res = await apiClient.post('/sessions', sessionData);
  return res.data !== undefined ? res.data : res;
};

export const getSessionById = async (id) => {
  const res = await apiClient.get(`/sessions/${id}`);
  return res.data !== undefined ? res.data : res;
};

export const deleteSession = async (id) => {
  const res = await apiClient.delete(`/sessions/${id}`);
  return res.data !== undefined ? res.data : res;
};
