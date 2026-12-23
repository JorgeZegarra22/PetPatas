import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiChevronRight, FiSearch, FiTruck, FiShoppingBag } from 'react-icons/fi';
import { fetchPedidos } from '../../../services/api';
import { formatearPrecio } from '../../../services/precios';
import { ESTADOS_PEDIDO } from '../../../services/seguimientoApi';
import PedidosFormModal from './PedidosFormModal';
import Paginador from './Paginador';
import s from './styles/Pedidos.module.css';

const fecha = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
const hora = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit' });
const pagos = { PAGADO: 'Pagado', EXPIRADO: 'Expirado', FALLIDO: 'Fallido', PENDIENTE: 'Por pagar' };

export default function PedidosTable() {
  const cache = useQueryClient();
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState({ q: '', page: 0, estado: '' });
  const [seleccion, setSeleccion] = useState(null);
  useEffect(() => {
    const timer = setTimeout(() => setFiltro(f => f.q === texto.trim() ? f : { ...f, q: texto.trim(), page: 0 }), 250);
    return () => clearTimeout(timer);
  }, [texto]);
  const { data, isPending, error } = useQuery({
    queryKey: ['gestion-pedidos', filtro],
    queryFn: ({ signal }) => fetchPedidos({ ...filtro, signal }),
    refetchInterval: seleccion ? false : 10000,
  });
  function actualizado() {
    setSeleccion(null);
    if (data.content.length === 1 && filtro.page) setFiltro(f => ({ ...f, page: 0 }));
    for (const key of ['gestion-pedidos', 'inventario-pedidos-envio']) {
      void cache.invalidateQueries({ queryKey: [key] });
    }
  }
  return <main className={s.page}>
    <div className={s.top}><h1>Gestión de pedidos</h1></div>
    <section className={s.panel} aria-label="Listado de pedidos">
      <div className={s.bar}>
        <label className={s.search}><FiSearch />
          <input type="search" placeholder="Buscar pedido, cliente o correo" aria-label="Buscar pedido, cliente o correo"
            maxLength={120} value={texto} onChange={e => setTexto(e.target.value)} />
        </label>
        <select aria-label="Filtrar por estado" value={filtro.estado}
          onChange={e => setFiltro({ ...filtro, estado: e.target.value, page: 0 })}>
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS_PEDIDO).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      {error ? <p role="alert">{error.message}</p> : isPending ? <p className={s.empty}>Cargando pedidos…</p>
        : !data.content.length ? <p className={s.empty}>No hay pedidos con estos filtros.</p>
        : <div className={s.scroll}><table className={s.table}>
          <thead><tr>{['Pedido', 'Cliente', 'Entrega', 'Total', 'Pago', 'Estado', 'Acciones'].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{data.content.map(p => {
            const fechaPedido = new Date(p.fechaRegistro);
            const envio = p.modoEntrega === 'ENVIO';
            return <tr key={p.pedidoId}>
              <td><strong>#{p.pedidoId}</strong><small>{fecha.format(fechaPedido)} · {hora.format(fechaPedido)}</small></td>
              <td><strong>{p.nombreCliente}</strong><small>{p.correoCliente}</small></td>
              <td><span className={s.mode}>{envio ? <FiTruck /> : <FiShoppingBag />}{envio ? 'Domicilio' : 'Retiro'}</span></td>
              <td><strong>{formatearPrecio(p.total)}</strong></td>
              <td>{pagos[p.estadoPago] || 'Sin registro'}<small>{p.metodoPago === 'STRIPE' ? 'Stripe' : p.metodoPago}</small></td>
              <td><span className={s.badge} data-state={p.estadoPedido}>{ESTADOS_PEDIDO[p.estadoPedido] || p.estadoPedido}</span></td>
              <td><button className={s.view} onClick={() => setSeleccion(p)} aria-label={'Ver pedido #' + p.pedidoId}>Ver <FiChevronRight /></button></td>
            </tr>;
          })}</tbody>
        </table></div>}
      {data && <div className={s.bottom}><span>{data.page.totalElements} {data.page.totalElements === 1 ? 'pedido' : 'pedidos'}</span>
        {data.page.totalPages > 1 && <Paginador etiqueta="Páginas de pedidos" datos={data.page}
          pagina={filtro.page} onChange={page => setFiltro({ ...filtro, page })} />}</div>}
    </section>
    {seleccion && <PedidosFormModal pedido={seleccion} onClose={() => setSeleccion(null)} onSave={actualizado} />}
  </main>;
}
