import apiClient from './client';

export const sendAIChatMessage = async ({ prompt, code, language = 'python', sessionId = 'demo' }) => {
  const res = await apiClient.post('/ai/chat', { prompt, code, language, sessionId });
  return res.data !== undefined ? res.data : res;
};

export const requestAICodeReview = async ({ code, language = 'python', sessionId = 'demo' }) => {
  const res = await apiClient.post('/ai/review', { code, language, sessionId });
  return res.data !== undefined ? res.data : res;
};
