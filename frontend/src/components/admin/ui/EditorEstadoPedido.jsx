import { useState } from 'react';
import { ESTADOS_PEDIDO, cambiarEstadoPedido, estadosSiguientes } from '../../../services/seguimientoApi';
import styles from './styles/EditorEstadoPedido.module.css';

export default function EditorEstadoPedido({ pedido, onGuardado }) {
  const [nuevo, setNuevo] = useState('');
  const [codigo, setCodigo] = useState(pedido.numeroSeguimiento ?? '');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const opciones = estadosSiguientes(pedido.estadoPedido, pedido.modoEntrega);
  if (!pedido.repartidorId && pedido.estadoPedido === 'EN_CAMINO') opciones.unshift('EN_CAMINO');

  async function guardar(event) {
    event.preventDefault();
    if (guardando || !nuevo) return;
    setGuardando(true);
    setError('');
    try {
      await cambiarEstadoPedido(pedido.pedidoId, nuevo, nuevo === 'EN_CAMINO' ? codigo : undefined);
      setNuevo('');
      await onGuardado();
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setGuardando(false);
    }
  }

  if (!opciones.length) return null;
  return (
    <form className={styles.form} onSubmit={guardar} aria-label={'Actualizar pedido #' + pedido.pedidoId}>
      <label>Nuevo estado
        <select value={nuevo} onChange={event => setNuevo(event.target.value)} required disabled={guardando}>
          <option value="">Seleccionar estado</option>
          {opciones.map(id => <option key={id} value={id}>
            {id === pedido.estadoPedido ? 'Asignarme el reparto' : ESTADOS_PEDIDO[id]}
          </option>)}
        </select>
      </label>
      {nuevo === 'EN_CAMINO' && (
        <label>Código del courier (opcional)
          <input value={codigo} onChange={event => setCodigo(event.target.value)}
            maxLength={80} disabled={guardando} />
        </label>
      )}
      <button type="submit" disabled={guardando || !nuevo}>{guardando ? 'Guardando…' : 'Actualizar estado'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
