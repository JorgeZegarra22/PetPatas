import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiTruck } from 'react-icons/fi';
import Paginador from '../../components/admin/ui/Paginador';
import TablaEnvios from '../../components/admin/ui/TablaEnvios';
import { obtenerEnviosPendientes } from '../../services/adminApi';
import s from '../../components/admin/ui/styles/Pedidos.module.css';

export default function AlmacenPage() {
  const cliente = useQueryClient();
  const [pagina, setPagina] = useState(0);
  const [modo, setModo] = useState('');
  const consulta = useQuery({
    queryKey: ['inventario-pedidos-envio', pagina, modo],
    queryFn: ({ signal }) => obtenerEnviosPendientes({ page: pagina, size: 10, modo: modo || undefined, signal }),
    refetchInterval: 10000,
  });
  const { data } = consulta;
  const filas = data?.content ?? [];

  async function actualizar() {
    await cliente.invalidateQueries({ queryKey: ['inventario-pedidos-envio'] });
    void cliente.invalidateQueries({ queryKey: ['gestion-pedidos'] });
    if (filas.length === 1 && pagina) setPagina(pagina - 1);
  }

  return <main className={s.page}>
    <div className={s.top}>
      <h1>Envíos</h1>
      <Link className={s.primary} to="/dashboard/delivery"><FiTruck /> Repartos en camino</Link>
    </div>
    <section className={s.panel}>
      <div className={s.bar}>
        <h2 id="titulo-envios">Pedidos pendientes {data && <small>({data.page.totalElements})</small>}</h2>
        <select aria-label="Tipo de entrega" value={modo} onChange={e => { setModo(e.target.value); setPagina(0); }}>
          <option value="">Todas las entregas</option>
          <option value="ENVIO">Envío a domicilio</option>
          <option value="RETIRO">Retiro en tienda</option>
        </select>
      </div>
      {consulta.isPending ? <p className={s.empty}>Cargando pedidos…</p>
        : consulta.isError ? <p role="alert">{consulta.error.message}</p>
        : filas.length ? <TablaEnvios pedidos={filas} onEstado={actualizar} />
        : <div className={s.empty}><FiTruck size={32} />
          <h2>No hay pedidos pendientes{modo === 'ENVIO' ? ' a domicilio' : modo ? ' de retiro' : ''}</h2>
          <p>Aquí aparecen los pedidos pagados y en preparación. Los repartos en camino se gestionan en Reparto.</p>
          <Link to="/dashboard/pedidos">Ver todos los pedidos</Link>
        </div>}
      {(pagina > 0 || data?.page.totalPages > 1) && <Paginador etiqueta="Paginación de envíos"
        pagina={pagina} datos={data?.page} onChange={setPagina} />}
    </section>
  </main>;
}
