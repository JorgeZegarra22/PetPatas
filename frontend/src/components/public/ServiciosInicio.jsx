import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiArrowRight } from 'react-icons/fi';
import { LuHeartPulse } from 'react-icons/lu';
import { fetchServicios } from '../../services/api';
import ServicioCard from './ServicioCard';
import s from './styles/ServiciosInicio.module.css';

export default function ServiciosInicio() {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['servicios'], queryFn: fetchServicios });
  const servicios = data?.filter(item => !item.deleted).slice(0, 3) ?? [];
  if (!isLoading && !isError && !servicios.length) return null;
  return <section className={s.services} aria-labelledby="home-services">
    <div className={s.title}>
      <h2 id="home-services"><LuHeartPulse />Nuestros servicios</h2>
      <Link to="/servicios" onClick={() => window.scrollTo(0, 0)}>Ver todos <FiArrowRight /></Link>
    </div>
    {isError ? <p role="alert">No pudimos cargar los servicios. <button onClick={() => refetch()}>Reintentar</button></p>
      : <div className={s.grid} aria-busy={isLoading}>
        {isLoading ? [1,2,3].map(id => <div key={id} className={s.loading} />)
          : servicios.map(item => <ServicioCard key={item.servicioId} servicio={item} />)}
      </div>}
  </section>;
}
