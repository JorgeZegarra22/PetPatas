import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import CartItems from '../../components/shared/CartItems';
import styles from '../../components/shared/styles/Purchase.module.css';
import { useCarrito } from '../../context/CarritoContext';
import { formatearPrecio, subtotalCarritoCentimos } from '../../services/precios';

export default function Carrito() {
  const { carrito, quitarDelCarrito } = useCarrito();
  const subtotal = formatearPrecio(subtotalCarritoCentimos(carrito) / 100);

  return (
    <main className={styles.page}>
      <Link className={styles.back} to="/productos"><FiArrowLeft aria-hidden="true" /> Seguir comprando</Link>
      <h1 className={styles.title}>Mi carrito</h1>
      {carrito.length === 0 ? (
        <section className={styles.panel + ' ' + styles.empty} aria-labelledby="carrito-vacio">
          <h2 id="carrito-vacio" className={styles.sectionTitle}>Tu carrito está vacío</h2>
          <Link className={'store-cta ' + styles.action} to="/productos">Ver Catálogo</Link>
        </section>
      ) : (
        <div className={styles.columns}>
          <section className={styles.panel} aria-labelledby="carrito-productos">
            <h2 id="carrito-productos" className={styles.sectionTitle}>Productos</h2>
            <CartItems items={carrito} onRemove={quitarDelCarrito} />
          </section>

          <aside className={styles.panel + ' ' + styles.summary} aria-labelledby="carrito-resumen">
            <h2 id="carrito-resumen" className={styles.sectionTitle}>Resumen de compra</h2>
            <dl className={styles.totals}>
              <div><dt>Subtotal</dt><dd>{subtotal}</dd></div>
            </dl>
            <p className={styles.note}>Elige la entrega y, si tienes puntos, aplícalos al revisar tu pedido.</p>
            <Link className={'store-cta ' + styles.action} to="/resumen">
              Revisar pedido <FiArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
