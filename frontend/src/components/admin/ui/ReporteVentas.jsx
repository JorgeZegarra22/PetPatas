import { useState } from 'react';
import { PieChart, Pie, Cell } from 'recharts';
import { LuChartColumn, LuChartPie, LuPawPrint, LuSearch, LuTags } from 'react-icons/lu';
import IconoProducto from '../../shared/IconoProducto';
import { formatearPrecio } from '../../../services/precios';
import { ESTADOS_PEDIDO } from '../../../services/seguimientoApi';
import s from '../../../pages/admin/styles/Panel.module.css';

const colores = ['#007d79', '#fb8062', '#eaaa2f', '#335984', '#9576bd', '#6a8991'];
const estados = { ...ESTADOS_PEDIDO, EN_PROGRESO: 'En progreso', COMPLETADO: 'Completado' };

function Pedidos({ datos }) {
  const filas = Object.entries(datos.pedidosPorEstado).sort((a, b) => b[1] - a[1])
    .map(([id, valor], i) => ({ nombre: estados[id] || id, valor, color: colores[i % colores.length] }));
  return <section className={s.card}>
    <h2><LuChartPie />Pedidos por estado</h2>
    {filas.length ? <div className={s.distribution}>
      <div className={s.ring} aria-hidden="true">
        <PieChart width={164} height={164}>
          <Pie data={filas} dataKey="valor" nameKey="nombre" innerRadius={59} outerRadius={78}
            startAngle={90} endAngle={-270} paddingAngle={2} cornerRadius={4} isAnimationActive={false} stroke="none">
            {filas.map(f => <Cell key={f.nombre} fill={f.color} />)}
          </Pie>
        </PieChart>
        <div><strong>{datos.ventasHoy}</strong>{datos.ventasHoy === 1 ? 'pedido' : 'pedidos'}</div>
      </div>
      <ul>{filas.map(f => <li key={f.nombre}>
        <i style={{ background: f.color }} />{f.nombre}<strong>{f.valor}</strong>
      </li>)}</ul>
    </div> : <p className={s.empty}>No hay pedidos en este período.</p>}
  </section>;
}

function Categorias({ productos }) {
  const totales = new Map();
  productos.forEach(p => {
    const nombre = p.categoria || 'Otros';
    totales.set(nombre, (totales.get(nombre) || 0) + Math.round(p.montoTotal * 100));
  });
  const filas = [...totales].sort((a, b) => b[1] - a[1]);
  const max = filas[0]?.[1] || 1;
  return <section className={s.card}>
    <h2><LuChartColumn />Ventas por categoría</h2>
    {filas.length ? <div className={s.bars}>{filas.map(([nombre, monto], i) =>
      <div key={nombre} className={s.barRow}>
        <IconoProducto nombre={nombre} />
        <div><div className={s.between}>{nombre}<strong>{formatearPrecio(monto / 100)}</strong></div>
          <div className={s.track}><div style={{ width: (monto / max * 100) + '%', background: colores[i % colores.length] }} /></div>
        </div>
      </div>)}</div> : <p className={s.empty}>No hubo ventas en este período.</p>}
    {!!filas.length && <small>Importes antes del descuento por puntos.</small>}
  </section>;
}

function Productos({ datos }) {
  const [vista, setVista] = useState('ventas');
  const [texto, setTexto] = useState('');
  const ventas = vista === 'ventas';
  const [orden, setOrden] = useState('montoTotal');
  const origen = ventas ? datos.ventasPorProducto : datos.conversionesPorProducto;
  const filas = origen.filter(p => p.nombreProducto.toLowerCase().includes(texto.toLowerCase().trim()));
  if (ventas) filas.sort((a, b) => b[orden] - a[orden]);
  return <section className={s.card}>
    <div className={s.between}>
      <h2><LuPawPrint />Reporte por producto</h2>
      <div className={s.tabs}>
        <button aria-pressed={ventas} onClick={() => setVista('ventas')}>Ventas</button>
        <button aria-pressed={!ventas} onClick={() => setVista('actividad')}>Actividad</button>
      </div>
    </div>
    <div className={s.between}>
      <label className={s.search}><LuSearch />
        <input type="search" aria-label="Buscar producto" placeholder="Buscar producto" value={texto} onChange={e => setTexto(e.target.value)} />
      </label>
      {ventas && <select className={s.sort} aria-label="Ordenar ventas por producto" value={orden} onChange={e => setOrden(e.target.value)}>
        <option value="montoTotal">Mayor importe</option>
        <option value="cantidadVendida">Más vendidos</option>
      </select>}
      <small>{filas.length} {filas.length === 1 ? 'producto' : 'productos'}</small>
    </div>
    {filas.length ? <div className={s.scroll}>
      <table aria-label={ventas ? 'Ventas por producto' : 'Actividad por producto'}>
        <thead><tr><th>Producto</th>{(ventas ? ['Categoría', 'Unidades', 'Importe'] : ['Vistas', 'Al carrito', 'Compras'])
          .map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{filas.map(p => <tr key={p.productoId}>
          <th scope="row"><div className={s.product}><IconoProducto nombre={p.nombreProducto} />{p.nombreProducto}</div></th>
          {ventas ? <>
            <td><span className={s.category}><LuTags />{p.categoria}</span></td>
            <td>{p.cantidadVendida}</td><td><strong>{formatearPrecio(p.montoTotal)}</strong></td>
          </> : <><td>{p.vistas}</td><td>{p.agregadosAlCarrito}</td><td>{p.compras}</td></>}
        </tr>)}</tbody>
      </table>
    </div> : <p className={s.empty}>{texto ? 'Sin coincidencias para tu búsqueda.' : 'Sin registros en estas fechas.'}</p>}
  </section>;
}

export default function ReporteVentas({ datos, children }) {
  return <>
    <div className={s.charts}>
      <Categorias productos={datos.ventasPorProducto} />
      <Pedidos datos={datos} />
    </div>
    {children}
    <Productos datos={datos} />
  </>;
}

