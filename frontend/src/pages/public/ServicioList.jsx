import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LuHeartPulse } from 'react-icons/lu';
import { fetchServicios } from '../../services/api';
import ServicioCard from '../../components/public/ServicioCard';
import s from '../../components/public/styles/ServiciosInicio.module.css';
import styles from './styles/ServicioList.module.css';

export default function ServicioList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['servicios'], queryFn: fetchServicios });
  const servicios = data?.filter(item => !item.deleted) ?? [];
  const total = Math.max(1, Math.ceil(servicios.length / 12));
  const current = Math.min(page, total);
  return <main className={s.services + ' ' + styles.page}>
    <h1><LuHeartPulse />Nuestros servicios</h1>
    {isError ? <p role="alert">No pudimos cargar los servicios. <button onClick={() => refetch()}>Reintentar</button></p>
      : isLoading ? <p role="status">Cargando servicios…</p>
      : !servicios.length ? <p>Aún no hay servicios disponibles.</p>
      : <div className={s.grid}>{servicios.slice((current - 1) * 12, current * 12).map(item =>
          <ServicioCard key={item.servicioId} servicio={item} />)}</div>}
    {total > 1 && <nav aria-label="Páginas de servicios">
      <button disabled={current === 1} onClick={() => setPage(1)}>Primera</button>
      <button disabled={current === 1} onClick={() => setPage(current - 1)}>Anterior</button>
      <span>{current} de {total}</span>
      <button disabled={current === total} onClick={() => setPage(current + 1)}>Siguiente</button>
      <button disabled={current === total} onClick={() => setPage(total)}>Última</button>
    </nav>}
  </main>;
}
