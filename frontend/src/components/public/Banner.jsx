import { createElement } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiClock, FiMessageCircle, FiStar } from 'react-icons/fi';
import { LuPawPrint } from 'react-icons/lu';
import { presentacionServicio } from '../../services/presentacionServicio';
import corte from '../../assets/detalle-corte.webp';
import cepillado from '../../assets/detalle-cepillado.webp';
import consulta from '../../assets/detalle-consulta.webp';
import s from './styles/Banner.module.css';

const fotos = { corte, cepillado, consulta };

export default function Banner({ servicio, promedio, total }) {
  const { nombre, descripcion, horario, imagenAntes, imagenDespues } = servicio;
  const { foto, icono, precio, duracion, tipo } = presentacionServicio(servicio);
  const resumen = descripcion?.replace(/\s*Duración(?: aproximada)?:\s*\d+\s*min\s*(?:\(S\/\s*[\d.,]+\))?\.?\s*$/i, '').trim();
  const ejemplos = !!tipo && [imagenAntes, imagenDespues].every(url => url?.startsWith('https://images.unsplash.com/'));

  return <>
    <Link className={s.back} to="/servicios"><FiArrowLeft />Todos los servicios</Link>
    <section className={s.hero} aria-labelledby="service-title">
      <div className={s.copy}>
        <div className={s.brand}>{createElement(icono)} Servicios PetPatas</div>
        <h1 id="service-title">{nombre}</h1>
        {resumen && <p>{resumen}</p>}
        <div className={s.info}>
          {precio && <strong>{precio}</strong>}
          {duracion && <span><FiClock />{duracion}</span>}
        </div>
        {horario && <div className={s.hours}><FiCalendar />{horario}</div>}
        <a className={s.action} href="#opiniones"><FiMessageCircle />{total === 0 ? 'Dejar la primera reseña' : 'Ver reseñas'}
          {!!total && <span><FiStar />{promedio}</span>}
        </a>
      </div>
      <div className={s.picture}>
        {foto ? <img src={ejemplos ? fotos[tipo] : foto} alt={nombre} fetchPriority="high" /> : <LuPawPrint />}
        <svg viewBox="0 0 70 70" aria-hidden="true" fill="none" stroke="#ff7956" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M38 55C-12 30 18 6 35 28C46 0 80 26 38 55Z" />
        </svg>
      </div>
    </section>
    {!ejemplos && imagenAntes && imagenDespues && imagenAntes !== imagenDespues &&
      <details className={s.comparison}>
        <summary>Ver antes y después</summary>
        <div>{[imagenAntes, imagenDespues].map((url,i) => <figure key={url}>
          <img src={url} alt="" loading="lazy" /><figcaption>{i ? 'Después' : 'Antes'}</figcaption>
        </figure>)}</div>
      </details>}
  </>;
}
