const soles = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export const formatearPrecio = monto => soles.format(monto);

export function subtotalItemCentimos({ precioUnitario, cantidad }) {
  return Math.round(precioUnitario * 100) * cantidad;
}

export function subtotalCarritoCentimos(carrito) {
  return carrito.reduce((total, item) => total + subtotalItemCentimos(item), 0);
}
