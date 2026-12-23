//src/services/adminApi.js
import apiClient from './apiClient';

export async function obtenerRolesAsignables(signal) {
    const { data } = await apiClient.get('/usuario/roles', { signal });
    return data;
}

export async function obtenerInventario({ page, size, q, signal }) {
    const { data } = await apiClient.get('/inventario/lotes', { params: { page, size, q }, signal });
    return data;
}

export async function ajustarStock(loteId, stockAnterior, stock) {
    await apiClient.patch(`/inventario/lotes/${loteId}/stock`, { stockAnterior, stock });
}

export async function obtenerEnviosPendientes({ page, size, enCamino = false, modo, signal }) {
    const { data } = await apiClient.get('/pedido/envios', { params: { page, size, enCamino, modo }, signal });
    return data;
}
// ==================== IMAGEN ========================
export const uploadImagen = async (formData) => {
    const res = await apiClient.post('/imagen/upload', formData);
    return res.data;
};

// ==================== CATEGORÍAS ====================
export const createCategoria = async (categoriaData) => {
  try {
    const response = await apiClient.post('/categoria', categoriaData);
    return response.data;
  } catch (error) {
    throw new Error('Error al crear la categoría');
  }
};

export const updateCategoria = async (categoriaId, categoriaData) => {
  try {
    const response = await apiClient.put(`/categoria/${categoriaId}`, categoriaData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando categoría');
  }
};

export const deleteCategoria = async (categoriaId) => {
  try {
    await apiClient.delete(`/categoria/${categoriaId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando categoría');
  }
};

// ==================== MARCAS ====================
export const createMarca = async (marcaData) => {
    try {
      const response = await apiClient.post('/marca', marcaData);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear la marca');
    }
  };
  
  export const updateMarca = async (marcaId, marcaData) => {
    try {
      const response = await apiClient.put(`/marca/${marcaId}`, marcaData);
      return response.data;
    } catch (error) {
      throw new Error('Error actualizando marca');
    }
  };
  
  export const deleteMarca = async (marcaId) => {
    try {
      await apiClient.delete(`/marca/${marcaId}`);
      return true;
    } catch (error) {
      throw new Error('Error eliminando marca');
    }
  };

  // ==================== ESPECIES ====================
export const createEspecie = async (especieData) => {
    try {
      const response = await apiClient.post('/especie', especieData);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear la especie');
    }
  };
  
  export const updateEspecie = async (especieId, especieData) => {
    try {
      const response = await apiClient.put(`/especie/${especieId}`, especieData);
      return response.data;
    } catch (error) {
      throw new Error('Error actualizando especie');
    }
  };
  
  export const deleteEspecie = async (especieId) => {
    try {
      await apiClient.delete(`/especie/${especieId}`);
      return true;
    } catch (error) {
      throw new Error('Error eliminando especie');
    }
  };

    // ==================== ETIQUETAS ====================
export const createEtiqueta = async (etiquetaData) => {
  try {
    const response = await apiClient.post('/etiqueta', etiquetaData);
    return response.data;
  } catch (error) {
    throw new Error('Error al crear la etiqueta');
  }
};

export const updateEtiqueta = async (etiquetaId, etiquetaData) => {
  try {
    const response = await apiClient.put(`/etiqueta/${etiquetaId}`, etiquetaData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando etiqueta');
  }
};

export const deleteEtiqueta = async (etiquetaId) => {
  try {
    await apiClient.delete(`/etiqueta/${etiquetaId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando etiqueta');
  }
};

// ==================== TALLAS ====================
export const createTalla = async (tallaData) => {
  try {
    const response = await apiClient.post('/talla', tallaData);
    return response.data;
  } catch (error) {
    throw new Error('Error al crear la talla');
  }
};
    
export const updateTalla = async (tallaId, tallaData) => {
  try {
    const response = await apiClient.put(`/talla/${tallaId}`, tallaData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando talla');
  }
};

export const deleteTalla = async (tallaId) => {
  try {
    await apiClient.delete(`/talla/${tallaId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando talla');
  }
};

// ==================== PESOS ====================
export const createPeso = async (pesoData) => {
  try {
    const response = await apiClient.post('/peso', pesoData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la peso');
  }
};

export const updatePeso = async (pesoId, pesoData) => {
  try {
    const response = await apiClient.put(`/peso/${pesoId}`, pesoData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando peso');
  }
};
        
export const deletePeso = async (pesoId) => {
  try {
    await apiClient.delete(`/peso/${pesoId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando peso');
  }
};

// ==================== COLORES ====================
export const createColor = async (colorData) => {
  try {
    const response = await apiClient.post('/color', colorData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la color');
  }
};

export const updateColor = async (colorId, colorData) => {
  try {
    const response = await apiClient.put(`/color/${colorId}`, colorData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando color');
  }
};
        
export const deleteColor = async (colorId) => {
  try {
    await apiClient.delete(`/color/${colorId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando color');
  }
};

// ==================== SERVICIOS ====================
export const createServicio = async (servicioData) => {
  try {
    const response = await apiClient.post('/servicio', servicioData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la servicio');
  }
};

export const updateServicio = async (servicioId, servicioData) => {
  try {
    const response = await apiClient.put(`/servicio/${servicioId}`, servicioData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando servicio');
  }
};
        
export const deleteServicio = async (servicioId) => {
  try {
    await apiClient.delete(`/servicio/${servicioId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando servicio');
  }
};

// ==================== USUARIOS ====================
export const createUsuario = async (usuarioData) => {
  try {
    const response = await apiClient.post('/usuario', usuarioData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la usuario');
  }
};

export const updateUsuario = async (usuarioId, usuarioData) => {
  try {
    const response = await apiClient.put(`/usuario/${usuarioId}`, usuarioData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando usuario');
  }
};
        
export const deleteUsuario = async (usuarioId) => {
  try {
    await apiClient.delete(`/usuario/${usuarioId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando usuario');
  }
};

//src/services/adminApi.js
export const getPerfil = async () => {
  try {
    const response = await apiClient.get('/usuario/perfil');
    return response.data;
 } catch (error) {
    throw new Error('Error al obtener al usuario');
  }
};

export const agregarFavorito = async (productoId) => {
  try {
    const response = await apiClient.post(`/usuario/favorito/${productoId}`);
    return response.data;
  } catch (error) {
    throw new Error('Error agregando favorito');
  }
};

export const eliminarFavorito = async (productoId) => {
  try {
    const response = await apiClient.delete(`/usuario/favorito/${productoId}`);
    return response.data;
  } catch (error) {
    throw new Error('Error eliminando favorito');
  }
};

export const obtenerHistorialPedidos = async (usuarioId, signal) => {
  const res = await apiClient.get(`/pedido/historial/${usuarioId}`, { signal });
  return res.data;
};

export const filtrarHistorialPedidos = async (usuarioId, estado, desde, hasta, signal) => {
  const params = new URLSearchParams();
  if (estado) params.append('estado', estado);
  if (desde) params.append('desde', desde);
  if (hasta) params.append('hasta', hasta);

  const res = await apiClient.get(`/pedido/historial/filtrado/${usuarioId}?${params}`, { signal });
  return res.data;
};

export const descargarComprobantePDF = async (pedidoId) => {
  try {
    const response = await apiClient.get(`/pedido/comprobante/${pedidoId}`, {
      responseType: 'blob', // importante para manejar archivos binarios
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `comprobante-${pedidoId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (error) {
    console.error('Error al descargar comprobante:', error);
    throw new Error('No se pudo descargar el comprobante');
  }
};

export const obtenerNotificacionesPorUsuario = async (usuarioId) => {
  try {
    const response = await apiClient.get(`/notificaciones/usuario/${usuarioId}`);
    return response.data;
  } catch (error) {
    throw new Error('Error al obtener las notificaciones');
  }
};

// Marcar notificación como leída
export const marcarNotificacionComoLeida = async (notificacionId) => {
  try {
    await apiClient.post(`/notificaciones/${notificacionId}/marcar-leida`);
  } catch (error) {
    throw new Error('Error al marcar notificación como leída');
  }
};

// ==================== PRODUCTOS ====================
export const createProducto = async (productoData) => {
  try {
    const response = await apiClient.post('/producto', productoData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la producto');
  }
};

export const updateProducto = async (productoId, productoData) => {
  try {
    const response = await apiClient.put(`/producto/${productoId}`, productoData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando producto');
  }
};
        
export const deleteProducto = async (productoId) => {
  try {
    await apiClient.delete(`/producto/${productoId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando producto');
  }
};

// ==================== VARIANTES ====================
export const createVariante = async (varianteData) => {
  try {
    const response = await apiClient.post('/variante', varianteData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la variante');
  }
};

export const updateVariante = async (varianteId, varianteData) => {
  try {
    const response = await apiClient.put(`/variante/${varianteId}`, varianteData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando variante');
  }
};
        
export const deleteVariante = async (varianteId) => {
  try {
    await apiClient.delete(`/variante/${varianteId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando variante');
  }
};

//src/services/adminApi.js
// ==================== COMPRAS ====================
export const createCompra = async (compraData) => {
  try {
    const response = await apiClient.post('/compra', compraData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la compra');
  }
};

export const updateCompra = async (compraId, compraData) => {
  try {
    const response = await apiClient.put(`/compra/${compraId}`, compraData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando compra');
  }
};
        
export const deleteCompra = async (compraId) => {
  try {
    await apiClient.delete(`/compra/${compraId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando compra');
  }
};

// ==================== LOTES ====================
export const createLote = async (loteData) => {
  try {
    const response = await apiClient.post('/lote', loteData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la lote');
  }
};

export const listarLotePorCompra = async (compraId) => {
  try {
    const response = await apiClient.get(`/lote/compra/${compraId}`);
    return response.data;
 } catch (error) {
    throw new Error('Error al listar lotes por compra');
  }
};

export const updateLote = async (loteId, loteData) => {
  try {
    const response = await apiClient.put(`/lote/${loteId}`, loteData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando lote');
  }
};
        
export const deleteLote = async (loteId) => {
  try {
    await apiClient.delete(`/lote/${loteId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando lote');
  }
};

// ==================== RAZAS ====================
export const createRaza = async (razaData) => {
  try {
    const response = await apiClient.post('/raza', razaData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear la raza');
  }
};

export const updateRaza = async (razaId, razaData) => {
  try {
    const response = await apiClient.put(`/raza/${razaId}`, razaData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando raza');
  }
};
        
export const deleteRaza = async (razaId) => {
  try {
    await apiClient.delete(`/raza/${razaId}`);
    return true;
  } catch (error) {
    throw new Error('Error eliminando raza');
  }
};

// ==================== MASCOTAS ====================
export const createMascota = async (mascotaData) => {
  const response = await apiClient.post('/mascota', mascotaData);
  return response.data;
};

export const updateMascota = async (mascotaId, mascotaData) => {
  const response = await apiClient.put(`/mascota/${mascotaId}`, mascotaData);
  return response.data;
};

export const deleteMascota = async (mascotaId) => {
  await apiClient.delete(`/mascota/${mascotaId}`);
  return true;
};

export const getMisMascotas = async () => {
  const response = await apiClient.get('/mascota/mis-mascotas');
  return response.data;
};

export const mostrarMascotas = async () => {
  try {
    const response = await apiClient.get('/mascota/mis-mascotas');
    return response.data;
  } catch (error) {
    throw new Error('Error mostrar mascota');
  }
};

export const productosRecomendados = async (idMascota) => {
  try {
    const response = await apiClient.get(`/recomendaciones/mascota/${idMascota}`);
    return response.data;
  } catch (error) {
    throw new Error('Error recomendados');
  }
};

export const listarProductosRecomendados = async () => {
  try {
    const response = await apiClient.get('/recomendaciones/home');
    return response.data;
  } catch (error) {
    throw new Error('Error recomendados');
  }
};

//--------------------HISTORIAL INTERACCION--------------------
export const createHistorial = async (historialData) => {
  try {
    const response = await apiClient.post('/historial', historialData);
    return response.data;
 } catch (error) {
    throw new Error('Error al crear historial');
  }
};



export const updatePedido = async (pedidoId, pedidoData) => {
  try {
    const response = await apiClient.put(`/pedido/${pedidoId}`, pedidoData);
    return response.data;
  } catch (error) {
    throw new Error('Error actualizando pedido');
  }
};
