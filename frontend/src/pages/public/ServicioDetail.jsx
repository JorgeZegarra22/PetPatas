import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchServicioById } from '../../services/api';
import { fetchCalificacionesPorServicio } from '../../services/calificacionService';
import Banner from '../../components/public/Banner';
import s from './styles/ServicioDetail.module.css';

import PanelOpiniones from '../../components/public/Opiniones';

export default function ServicioDetail() {
  const { servicioId } = useParams();
  const service = useQuery({ queryKey:['servicio', servicioId], queryFn:() => fetchServicioById(servicioId) });
  const reviews = useQuery({ queryKey:['resenas-servicio', servicioId], queryFn:() => fetchCalificacionesPorServicio(servicioId) });
  const total = reviews.data?.length;
  const promedio = total ? (reviews.data.reduce((sum,r) => sum + r.calificacion, 0) / total).toFixed(1) : null;
  if (service.isLoading) return <main className={s.page} role="status">Cargando servicio…</main>;
  if (!service.data) return <main className={s.page}>No se pudo cargar el servicio. <Link to="/servicios">Ver servicios</Link></main>;

  return <main className={s.page}>
    <Banner servicio={service.data} promedio={promedio} total={total} />
    <PanelOpiniones reviews={reviews} servicioId={servicioId} />
  </main>;
}
