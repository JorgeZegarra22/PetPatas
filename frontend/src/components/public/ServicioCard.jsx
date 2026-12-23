import { createElement } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock } from 'react-icons/fi';
import { LuPawPrint } from 'react-icons/lu';
import { presentacionServicio } from '../../services/presentacionServicio';
import s from './styles/ServiciosInicio.module.css';

export default function ServicioCard({ servicio }) {
  const { nombre, horario, servicioId } = servicio;
  const { foto, icono, fondo, precio, duracion } = presentacionServicio(servicio);
  return <Link to={'/servicio/' + servicioId} className={s.card} onClick={() => window.scrollTo(0, 0)}>
    <div className={s.photo}>
      {foto ? <img src={foto} width="716" height="333" alt="" loading="lazy" /> : <LuPawPrint />}
    </div>
    <div className={s.info}>
      <div className={s.meta}>
        <span style={{ background: fondo }}>{createElement(icono, { 'aria-hidden': true })}</span>
        {duracion && <small><FiClock />{duracion}</small>}
      </div>
      <h3>{nombre}</h3>
      {horario && <p>{horario}</p>}
      <div className={s.bottom}>
        {precio && <strong>{precio}</strong>}
        <span>Ver servicio <FiArrowRight /></span>
      </div>
    </div>
  </Link>;
}

