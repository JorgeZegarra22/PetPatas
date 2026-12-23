import apiClient from './apiClient';

export const crearCalificacion = async (datos) => {
  const { data } = await apiClient.post('/calificacionServicio', datos);
  return data;
};

export const editarCalificacion = async (id, datos) => {
  const { data } = await apiClient.put(`/calificacionServicio/${id}`, datos);
  return data;
};

export const fetchCalificacionesPorServicio = async (servicioId) => {
  const { data } = await apiClient.get(`/calificacionServicio/${servicioId}`);
  return data;
};
