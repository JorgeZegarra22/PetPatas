import { useEffect, useState } from 'react';
import ProductoCard from './ProductoCard';
import styles from './styles/ProductoCard.module.css';

export default function ProductGrid({ productos = [], variantes, visibles, cargando = false, destacado, mensaje }) {
  const [estado, setEstado] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setEstado(cargando ? 'Cargando productos…' : ''), 100);
    return () => clearTimeout(timer);
  }, [cargando]);

  return (
    <>
      <p role="status" className="visually-hidden">{estado}</p>
      <div className={styles.grid} data-destacado={destacado} aria-busy={cargando} aria-hidden={cargando || undefined} inert={cargando}>
        {cargando ? Array.from({ length: 4 }, (_, index) => <ProductoCard key={index} />) : (
          productos.length ? productos.map(producto => (
            <ProductoCard key={producto.productoId} producto={producto} visibles={visibles?.get(producto.productoId)} variantes={variantes.get(producto.productoId)} />
          )) : <p className={styles.empty}>{mensaje}</p>
        )}
      </div>
    </>
  );
}
