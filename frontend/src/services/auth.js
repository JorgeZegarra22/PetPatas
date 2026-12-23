import apiClient from './apiClient';

export { refreshAccessToken } from './apiClient';

export const registerUser = async (userData) => {
  const { data } = await apiClient.post('/auth/register', userData, { skipAuth: true });
  return data;
};

export const loginUser = async (credentials) => {
  const { data: { accessToken, refreshToken } } = await apiClient.post(
    '/auth/login', credentials, { skipAuth: true },
  );
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  return { accessToken, refreshToken };
};

export const verifyUser = async (verificationData) => {
  const { data } = await apiClient.post('/auth/verificar', verificationData, { skipAuth: true });
  return data;
};
