import { FiChevronDown, FiSliders, FiTag, FiAward } from 'react-icons/fi';
import { LuCoins, LuPawPrint, LuShoppingBag } from 'react-icons/lu';
import IconoProducto from '../shared/IconoProducto';
import { formatearPrecio } from '../../services/precios';
import s from './styles/FiltrosSidebar.module.css';

const icons = { especies:<LuPawPrint />, categorias:<LuShoppingBag />, marcas:<FiAward />, etiquetas:<FiTag /> };

export default function FiltrosSidebar({ abierto, grupos, activos, limpiar, alternar, rango, precio, onPrecioChange }) {
  const [min,max] = rango;
  const [from,to] = precio;
  return <aside className={s.sidebar} id="catalog-filters" data-open={abierto} aria-label="Filtros">
    <div className={s.head}><FiSliders />Filtros
      <button disabled={!activos} onClick={limpiar}>Limpiar</button>
    </div>
    {grupos.map(({key,titulo,items}) => items.length > 0 && (
      <details key={key} open className={s.group}>
        <summary>{icons[key]}{titulo}<FiChevronDown /></summary>
        {items.map(item => <label key={item.id} className={s.option}>
          <input type="checkbox" checked={item.seleccionado} onChange={() => alternar(key,item.id)} />
          {key === 'especies' && <IconoProducto nombre={item.nombre} />}
          {item.nombre}<small>{item.cantidad}</small>
        </label>)}
      </details>
    ))}
    {min !== max && <details open className={s.group}>
      <summary><LuCoins />Precio<FiChevronDown /></summary>
      <label className={s.range}>Mínimo <strong>{formatearPrecio(from)}</strong>
        <input type="range" min={min} max={max} step="0.01" value={from}
          onChange={e => onPrecioChange([Math.min(Number(e.target.value),to),to])} />
      </label>
      <label className={s.range}>Máximo <strong>{formatearPrecio(to)}</strong>
        <input type="range" min={min} max={max} step="0.01" value={to}
          onChange={e => onPrecioChange([from,Math.max(Number(e.target.value),from)])} />
      </label>
    </details>}
  </aside>;
}
