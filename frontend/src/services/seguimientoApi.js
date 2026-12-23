import apiClient from './apiClient';

export const ESTADOS_PEDIDO = {
  PENDIENTE: 'Pendiente',
  PAGADO: 'Pagado',
  EN_PREPARACION: 'En preparación',
  EN_CAMINO: 'En camino',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

export function estadosSiguientes(estado, modo = 'ENVIO') {
  const enEnvio = modo === 'ENVIO';
  const opciones = {
    PENDIENTE: [],
    PAGADO: ['EN_PREPARACION', ...(enEnvio ? ['EN_CAMINO'] : []), 'CANCELADO'],
    EN_PREPARACION: [enEnvio ? 'EN_CAMINO' : 'ENTREGADO', 'CANCELADO'],
    EN_CAMINO: ['ENTREGADO', 'CANCELADO'],
  };
  return opciones[estado] ?? [];
}

export function cambiarEstadoPedido(id, estadoPedido, numeroSeguimiento) {
  return apiClient.put('/pedido/' + id + '/estado', { estadoPedido, numeroSeguimiento });
}

export async function consultarUbicacionPedido(id, signal) {
  const { data } = await apiClient.get('/pedido/' + id + '/ubicacion', { signal });
  return data || null;
}

export async function compartirUbicacionPedido(id, ubicacion, signal) {
  const { data } = await apiClient.put('/pedido/' + id + '/ubicacion', ubicacion, { signal });
  return data;
}

export function urlWebSocketSeguimiento() {
  const url = new URL(apiClient.defaults.baseURL, window.location.origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = url.pathname.replace(/\/+$/, '') + '/ws/seguimiento';
  return url.toString();
}
