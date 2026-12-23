import { FiTrash2 } from 'react-icons/fi';
import IconoProducto from './IconoProducto';
import { formatearPrecio, subtotalItemCentimos } from '../../services/precios';
import styles from './styles/Purchase.module.css';

export default function CartItems({ items, onRemove }) {
  return (
    <ul className={styles.items}>
      {items.map((item, index) => (
        <li className={styles.item} key={item.varianteId + '-' + index}>
          <div className={styles.thumbnail}>
            {item.imagen
              ? <img src={item.imagen} alt="" width={96} height={96} loading="lazy" />
              : <IconoProducto nombre={item.nombre} />}
          </div>
          <div className={styles.itemInfo}>
            <h3>{item.nombre}</h3>
            <p>Cantidad: {item.cantidad} · {formatearPrecio(item.precioUnitario)} por unidad</p>
          </div>
          <strong className={styles.itemSubtotal}>
            <span className="visually-hidden">Subtotal: </span>
            {formatearPrecio(subtotalItemCentimos(item) / 100)}
          </strong>
          {onRemove && (
            <button className={styles.remove} type="button" aria-label={'Quitar ' + item.nombre + ' del carrito'}
              onClick={() => onRemove(item.varianteId)}>
              <FiTrash2 aria-hidden="true" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
