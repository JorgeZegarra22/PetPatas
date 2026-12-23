import apiClient from './apiClient';

export async function obtenerPuntosPedido(signal) {
  try {
    const { data } = await apiClient.get('/usuario/perfil/puntos', { signal });
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('No pudimos consultar tus puntos. Puedes confirmar sin usarlos.');
  }
}

export async function crearCheckout(solicitud, clave) {
  try {
    const { data } = await apiClient.post('/api/payments/create-checkout-session', solicitud, {
      headers: { 'Idempotency-Key': clave },
    });
    if (!data?.sessionId || new URL(data.url).origin !== 'https://checkout.stripe.com') {
      throw new Error('Stripe no devolvió un enlace válido.');
    }
    return data;
  } catch (error) {
    const mensajes = {
      400: 'Revisa el total, los puntos y los datos de entrega.',
      409: 'La sesión se cerró o cambió la disponibilidad. Revisa tu carrito antes de reintentar.',
      502: 'Stripe no pudo iniciar el pago. Vuelve a intentarlo.',
      503: 'Los pagos con Stripe aún no están configurados.',
    };
    if (mensajes[error.status]) error.message = mensajes[error.status];
    throw error;
  }
}

export async function consultarPago(id, signal) {
  const { data } = await apiClient.get('/api/payments/sessions/' + encodeURIComponent(id), { signal });
  return data;
}

export async function registrarCalificacionProducto(datos) {
  const { data } = await apiClient.post('/calificacionProducto', datos);
  return data;
}

export async function editarCalificacionProducto(id, datos) {
  const { data } = await apiClient.put(`/calificacionProducto/${id}`, datos);
  return data;
}

export async function listarResenasProducto(productoId) {
  const { data } = await apiClient.get(`/calificacionProducto/${productoId}`, { skipAuth: true });
  return data;
}

export async function obtenerPromedioCalificaciones(productoId) {
  const { data } = await apiClient.get(`/calificacionProducto/${productoId}/promedio`, { skipAuth: true });
  return data;
}

export async function verificarCalificacionUsuario(usuarioId, productoId) {
  const { data } = await apiClient.get(`/calificacionProducto/${usuarioId}/${productoId}`);
  return data;
}
