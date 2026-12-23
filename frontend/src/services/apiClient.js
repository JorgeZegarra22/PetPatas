import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
const apiClient = axios.create({ baseURL });
let renovacion;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) throw new ApiError('Tu sesión venció. Inicia sesión nuevamente.', 401);
  if (renovacion?.refreshToken === refreshToken) return renovacion.promesa;

  const promesa = apiClient.post('/auth/refresh', { refreshToken }, { skipAuth: true })
    .then(({ data }) => {
      if (!data?.accessToken || localStorage.getItem('refreshToken') !== refreshToken) {
        throw new ApiError('Tu sesión cambió. Inicia sesión nuevamente.', 401);
      }
      localStorage.setItem('accessToken', data.accessToken);
      return data.accessToken;
    })
    .finally(() => {
      if (renovacion?.promesa === promesa) renovacion = undefined;
    });

  renovacion = { refreshToken, promesa };
  return promesa;
}

export async function obtenerAccessToken(margenSegundos = 0) {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;

  let expira;
  try {
    expira = jwtDecode(token).exp;
  } catch {
    expira = 0;
  }
  return (!expira || expira * 1000 <= Date.now() + margenSegundos * 1000)
    ? refreshAccessToken()
    : token;
}

apiClient.interceptors.request.use(async (config) => {
  if (!/^\/(?![/\\])/.test(config.url) || config.baseURL !== baseURL) {
    throw new ApiError('La solicitud debe usar una ruta de la API configurada.');
  }
  if (config.skipAuth) return config;
  const token = await obtenerAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

const mensajes = {
  400: 'Revisa los datos enviados.',
  401: 'Tu sesión venció. Inicia sesión nuevamente.',
  403: 'Tu cuenta no tiene permiso para esta operación.',
  413: 'El archivo supera el tamaño máximo permitido de 5 MB.',
  415: 'Selecciona una imagen válida en formato JPEG, PNG o WebP.',
};

apiClient.interceptors.response.use(undefined, (error) => {
  if (error instanceof ApiError || axios.isCancel(error)) throw error;
  const status = error.response?.status;
  const data = error.response?.data;
  const detalle = status >= 400 && status < 500 && (data?.detail || data?.message);
  const mensaje = typeof detalle === 'string' && detalle.trim()
    ? detalle
    : mensajes[status] ?? (status ? 'No se pudo completar la solicitud.' : 'No se pudo conectar con la API.');
  throw new ApiError(mensaje, status);
});

export default apiClient;
