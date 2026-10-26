import apiClient from './client';

export const login = async (email, password) => {
  const res = await apiClient.post('/auth/login', { email, password });
  const authData = res.data || res;
  if (authData.accessToken) {
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('refreshToken', authData.refreshToken);
    localStorage.setItem('user', JSON.stringify(authData.user || { name: authData.name, email: authData.email }));
  }
  return authData;
};

export const register = async (name, email, password) => {
  const res = await apiClient.post('/auth/register', { name, email, password });
  const authData = res.data || res;
  if (authData.accessToken) {
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('refreshToken', authData.refreshToken);
    localStorage.setItem('user', JSON.stringify(authData.user || { name: authData.name, email: authData.email }));
  }
  return authData;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
};
