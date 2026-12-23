import { useState } from 'react';
import { FiSend, FiStar } from 'react-icons/fi';
import { crearCalificacion, editarCalificacion } from '../../services/calificacionService';
import s from './styles/CalificacionForm.module.css';

const labels = ['Elige una puntuación', 'Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'];

export default function CalificacionForm({ existente, usuarioId, servicioId, guardarProducto, onCancelar, onSave }) {
  const [texto, setTexto] = useState(existente?.comentario ?? '');
  const [rating, setRating] = useState(existente?.calificacion ?? 0);
  const [preview, setPreview] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function guardar(e) {
    e.preventDefault();
    if (saving || !rating || !texto.trim()) return;
    setSaving(true);
    setError('');
    const datos = { usuarioId, servicioId, comentario: texto.trim(), calificacion: rating };
    try {
      if (guardarProducto) await guardarProducto({ usuarioId, comentario: texto.trim(), calificacion: rating });
      else if (existente) await editarCalificacion(existente.calificacionServicioId, datos);
      else await crearCalificacion(datos);
      await onSave();
    } catch (err) {
      setError(err.message || 'No pudimos guardar tu reseña. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  return <form className={s.form} onSubmit={guardar}>
    <fieldset disabled={saving}>
      <legend>{existente ? 'Edita tu reseña' : guardarProducto ? '¿Qué te pareció el producto?' : '¿Cómo fue tu experiencia?'}</legend>
      <div className={s.stars} onMouseLeave={() => setPreview(0)}>
        {[1,2,3,4,5].map(n => <label key={n} onMouseEnter={() => setPreview(n)}>
          <input type="radio" name="calificacion" value={n} checked={rating === n} required
            aria-label={n === 1 ? '1 estrella' : n + ' estrellas'}
            onChange={() => { setRating(n); setPreview(0); }} />
          <FiStar aria-hidden="true" data-on={n <= (preview || rating)} />
        </label>)}
        <span>{labels[preview || rating]}</span>
      </div>
      <label htmlFor="comentario">Tu comentario</label>
      <textarea id="comentario" placeholder={guardarProducto ? 'Cuéntanos cómo le fue a tu mascota con este producto.' : '¿Qué tal atendieron a tu mascota?'} rows={4}
        maxLength={255} required value={texto} onChange={e => setTexto(e.target.value)} />
      <small>{texto.length}/255</small>
      {error && <p role="alert">{error}</p>}
      <div className={s.buttons}>
        <button type="submit" disabled={!rating || !texto.trim()}><FiSend />
          {saving ? 'Guardando…' : existente ? 'Guardar cambios' : 'Publicar reseña'}
        </button>
        {existente && <button type="button" onClick={onCancelar}>Cancelar</button>}
      </div>
    </fieldset>
  </form>;
}
