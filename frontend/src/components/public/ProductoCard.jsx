import { Link } from 'react-router-dom';
import IconoProducto from '../shared/IconoProducto';
import { FiShoppingCart, FiChevronRight } from 'react-icons/fi';
import { LuPawPrint } from 'react-icons/lu';
import { useAgregarProducto } from '../../context/useAgregarProducto';
import { formatearPrecio } from '../../services/precios';
import styles from './styles/ProductoCard.module.css';

export default function ProductoCard({ producto, variantes = [], visibles = variantes }) {
  const { carrito, agregarProducto } = useAgregarProducto();
  const opcion = visibles.reduce((best, v) => !best || Number(v.precioOferta) < Number(best.precioOferta) ? v : best, null);
  const query = opcion && visibles.length < variantes.length ? '?variante=' + opcion.varianteId : '';
  const destination = producto ? '/producto/' + producto.productoId + query : '/productos';
  const image = opcion?.imagenes?.find(item => item.imagenUrl)?.imagenUrl || variantes.flatMap(variant => variant.imagenes ?? []).find(item => item.imagenUrl)?.imagenUrl;
  const price = opcion?.precioOferta ?? null;
  const original = opcion?.precioOriginal;
  const sale = price > 0 && Number(original) > Number(price);
  const single = variantes.length === 1 ? variantes[0] : null;
  const inCart = single && carrito.some(item => item.varianteId === single.varianteId);

  return (
    <article className={styles.card} data-product-card>
      {sale && <span className={styles.sale}>−{Math.round(100 * (1 - price / original))}%</span>}
      <Link to={destination} className={styles.media} tabIndex={-1} aria-hidden="true">
        {image
          ? <img src={image} alt="" loading="lazy" width={640} height={480} />
          : <LuPawPrint aria-hidden="true" />}
      </Link>
      <div className={styles.content}>
        <p className={styles.category}>
          <IconoProducto nombre={producto?.nombre} categoria={producto?.categoria?.nombre} />
          {[producto?.categoria?.nombre, producto?.especie?.nombre].filter(Boolean).join(' · ') || 'PetPatas'}
        </p>
        <h3 className={styles.title}><Link to={destination}>{producto?.nombre || 'Producto'}</Link></h3>
        <p className={styles.price}>
          {price === null ? 'Precio no disponible' : (visibles.length > 1 ? 'Desde ' : '') + formatearPrecio(price)}
          {sale && <del>{formatearPrecio(original)}</del>}
        </p>
        {variantes.length > 1 ? (
          <Link className={'store-cta ' + styles.action} to={destination}>Elegir opciones <FiChevronRight /></Link>
        ) : (
          <button
            type="button"
            className={'store-cta ' + styles.action}
            disabled={!single || inCart}
            onClick={() => agregarProducto(producto, single, 1)}
          >
            <FiShoppingCart aria-hidden="true" />
            {inCart ? 'En el carrito' : single || !producto ? 'Agregar al carrito' : 'No disponible'}
          </button>
        )}
      </div>
    </article>
  );
}
