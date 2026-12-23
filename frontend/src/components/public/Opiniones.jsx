import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiMessageCircle, FiStar } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import CalificacionForm from './CalificacionForm';
import CalificacionProductoForm from './CalificacionProductoForm';
import Mascota from '../shared/Mascota';
import s from './styles/Opiniones.module.css';

function Estrellas({ valor }) {
  return <span className={s.stars} role="img" aria-label={valor + ' de 5 estrellas'}>
    {[1,2,3,4,5].map(n => <FiStar key={n} data-active={n <= Math.round(valor)} />)}
  </span>;
}

function Opiniones({ reviews, promedio, servicioId, productoId }) {
  const { userId, role } = useAuth();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const items = reviews.data;
  const propia = items.find(r => String(r.usuarioId) === String(userId));
  const Formulario = productoId ? CalificacionProductoForm : CalificacionForm;
  const autorizado = userId && ['ADMIN', 'CLIENTE'].includes(role);

  async function saved() {
    await reviews.refetch();
    setEditing(false);
    setNotice(propia ? 'Tu reseña se actualizó.' : '¡Gracias por compartir tu experiencia!');
  }

  return <>
    {notice && <p className={s.notice} role="status">{notice}</p>}
    <div className={s.reviews} data-solo={!!userId && !autorizado && !items.length}>
      <div className={s.summary}>
        {items.length ? <>
          <strong>{promedio} <small>/ 5</small></strong>
          <Estrellas valor={promedio} />
          <p>{items.length} {items.length === 1 ? 'reseña' : 'reseñas'}</p>
          {[5,4,3,2,1].map(n => {
            const count = items.filter(r => r.calificacion === n).length;
            return <div key={n}>{n} <FiStar /><progress aria-label={n + ' estrellas'} max={items.length} value={count} />{count}</div>;
          })}
        </> : <>
          <Mascota curiosa className={s.pet} />
          <h3>Aún no hay reseñas</h3>
          <p>{productoId ? '¿Qué le pareció a tu mascota? Tu opinión puede ayudar a otras familias a elegir.' : 'Tu experiencia puede ayudar a otras familias a elegir el mejor cuidado para su mascota.'}</p>
        </>}
      </div>
      <div className={s.feedback}>
        {!userId && <Link className={s.login} to="/login">Inicia sesión para escribir una reseña</Link>}
        {autorizado && (!propia || editing) &&
          <Formulario productoId={productoId} existente={propia} usuarioId={userId} servicioId={servicioId}
            onCancelar={() => setEditing(false)} onSave={saved} />}
        {items.map(r => <article className={s.review} key={r.calificacionServicioId ?? r.id}>
          <header>
            {r.imagenPerfil ? <img src={r.imagenPerfil} alt="" /> :
              <span>{(r.nombreUsuario || 'P')[0].toUpperCase()}</span>}
            <div><strong>{r.nombreUsuario || 'Cliente PetPatas'}</strong>
              {(r.fechaRegistro || r.fecha) && <time dateTime={r.fechaRegistro || r.fecha}>{new Date(r.fechaRegistro || r.fecha).toLocaleDateString('es-PE', {dateStyle:'medium'})}</time>}
            </div>
            <Estrellas valor={r.calificacion} />
          </header>
          <p>{r.comentario}</p>
          {autorizado && propia === r && !editing &&
            <button onClick={() => { setNotice(''); setEditing(true); document.getElementById('opiniones').scrollIntoView(); }}>
              <FiEdit2 />Editar mi reseña
            </button>}
        </article>)}
      </div>
    </div>
  </>;
}

export default function PanelOpiniones({ reviews, servicioId, productoId }) {
  const { userId } = useAuth();
  const items = reviews.data ?? [];
  const promedio = items.length ? (items.reduce((sum, r) => sum + r.calificacion, 0) / items.length).toFixed(1) : null;
  return (
    <section className={s.opinions} id="opiniones" aria-labelledby="reviews-title">
      <h2 id="reviews-title"><FiMessageCircle />Reseñas del {productoId ? 'producto' : 'servicio'}</h2>
      {reviews.isLoading ? <p role="status">Cargando reseñas…</p>
        : reviews.isError ? <p role="alert">No pudimos cargar las reseñas. <button onClick={() => reviews.refetch()}>Reintentar</button></p>
        : <Opiniones productoId={productoId} key={(productoId || servicioId) + '-' + userId} servicioId={servicioId} reviews={reviews} promedio={promedio} />}
    </section>
  );
}
