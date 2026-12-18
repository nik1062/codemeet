import apiClient from './client';
import { signInWithOAuthProvider, signOutFirebase } from '../config/firebase';

function persistSession(authData) {
  if (authData?.accessToken) {
    localStorage.setItem('accessToken', authData.accessToken);
    if (authData.refreshToken) {
      localStorage.setItem('refreshToken', authData.refreshToken);
    }
    localStorage.setItem(
      'user',
      JSON.stringify(authData.user || { name: authData.name, email: authData.email })
    );
  }
}

export const login = async (email, password) => {
  const res = await apiClient.post('/auth/login', { email, password });
  const authData = res.data || res;
  persistSession(authData);
  return authData;
};

export const register = async (name, email, password) => {
  const res = await apiClient.post('/auth/register', { name, email, password });
  const authData = res.data || res;
  persistSession(authData);
  return authData;
};

export const loginWithOAuth = async (providerName, role) => {
  const { idToken } = await signInWithOAuthProvider(providerName);
  const res = await apiClient.post('/auth/firebase-session', { idToken, role });
  const authData = res.data || res;
  persistSession(authData);
  return authData;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  signOutFirebase();
};

export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
};
