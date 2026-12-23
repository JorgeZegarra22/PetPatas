export function indexarVariantes(variantes = []) {
  const porProducto = new Map();
  for (const variante of variantes) {
    const producto = variante.producto;
    if (variante.deleted || !producto || producto.deleted) continue;

    const items = porProducto.get(producto.productoId) ?? [];
    items.push(variante);
    porProducto.set(producto.productoId, items);
  }
  return porProducto;
}
