import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createHistorial } from '../services/adminApi';
import { useAuth } from './AuthContext';
import { useCarrito } from './CarritoContext';

export const idAvisoCarrito = varianteId => 'carrito-agregado-' + varianteId;

export function useAgregarProducto() {
  const { isLoggedIn } = useAuth();
  const { carrito, agregarAlCarrito } = useCarrito();
  const navigate = useNavigate();

  async function agregarProducto(producto, variante, cantidad, stock) {
    if (!isLoggedIn) {
      toast.info('Inicia sesión para agregar productos al carrito.');
      navigate('/login');
      return;
    }

    if (!variante || !Number.isInteger(cantidad) || cantidad < 1 || (stock != null && cantidad > stock)) {
      toast.error('Cantidad inválida o stock insuficiente.');
      return;
    }

    if (carrito.some(item => item.varianteId === variante.varianteId)) {
      toast.info('Este producto ya está en tu carrito.');
      return;
    }

    agregarAlCarrito({
      productoId: producto.productoId,
      varianteId: variante.varianteId,
      nombre: producto.nombre,
      imagen: variante.imagenes?.[0]?.imagenUrl || '',
      precioUnitario: variante.precioOferta,
      cantidad,
    });
    toast.success(producto.nombre + ' agregado al carrito.', {
      toastId: idAvisoCarrito(variante.varianteId), position: 'bottom-right', autoClose: 2800,
    });
    try {
      await createHistorial({ productoId: producto.productoId, tipoInteraccion: 'CARRITO' });
    } catch (error) {
      console.error('Error al registrar la interacción de carrito:', error.message);
    }
  }

  return { carrito, agregarProducto };
}
