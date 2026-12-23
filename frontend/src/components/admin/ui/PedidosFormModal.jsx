import IconoProducto from '../../shared/IconoProducto';
import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useAuth } from '../../../context/AuthContext';
import { ESTADOS_PEDIDO, estadosSiguientes, cambiarEstadoPedido } from '../../../services/seguimientoApi';
import { updatePedido } from '../../../services/adminApi';
import { formatearPrecio } from '../../../services/precios';
import s from './styles/Pedidos.module.css';

export default function PedidosFormModal({ pedido: p, onSave, onClose }) {
  const ref = useRef(null);
  const { role } = useAuth();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [nuevo, setNuevo] = useState('');
  const [tiempo, setTiempo] = useState(p.tiempoEstimadoEntrega || '');
  const opciones = estadosSiguientes(p.estadoPedido, p.modoEntrega);
  const editable = opciones.length > 0;
  const envio = p.modoEntrega === 'ENVIO';

  useEffect(() => {
    const ventana = ref.current;
    ventana.showModal();
    return () => ventana.close();
  }, []);

  async function guardar(e) {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setError('');
    try {
      if (role === 'ADMIN') {
        await updatePedido(p.pedidoId, { tiempoEstimadoEntrega: tiempo.trim(), estadoPedido: nuevo || undefined });
      } else {
        await cambiarEstadoPedido(p.pedidoId, nuevo);
      }
      onSave();
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return <dialog ref={ref} className={s.dialog} aria-labelledby="titulo-pedido"
    onCancel={e => { e.preventDefault(); if (!guardando) onClose(); }}>
    <form onSubmit={guardar}>
      <div className={s.heading}>
        <div><h2 id="titulo-pedido">Pedido #{p.pedidoId}</h2>
          <small>{new Date(p.fechaRegistro).toLocaleString('es-PE', { dateStyle: 'long', timeStyle: 'short' })}</small>
        </div>
        <button type="button" className={s.close} disabled={guardando} aria-label="Cerrar" onClick={onClose}><FiX /></button>
      </div>
      <div className={s.body}>
        <div className={s.line}><span className={s.badge} data-state={p.estadoPedido}>{ESTADOS_PEDIDO[p.estadoPedido] || p.estadoPedido}</span>
          <strong>{formatearPrecio(p.total)}</strong></div>
        <div className={s.fields}>
          <div><small>Cliente</small><strong>{p.nombreCliente}</strong><small>{p.correoCliente}</small></div>
          <div><small>Entrega</small><strong>{envio ? 'Envío a domicilio' : 'Retiro en tienda'}</strong>
            {envio && <small>{p.direccionEnvio}</small>}</div>
        </div>
        <div className={s.items}>{p.items.map(item => <div key={item.detalleId} className={s.line}>
          <IconoProducto nombre={item.producto} /><div>{item.producto}<small>{[item.talla, item.color, item.peso].filter(Boolean).join(' · ')}</small></div>
          <strong>× {item.cantidad}</strong></div>)}</div>
        {editable && <div className={s.fields}>
          <label>Nuevo estado
            <select value={nuevo} onChange={e => setNuevo(e.target.value)} disabled={guardando}>
              <option value="">Sin cambios</option>
              {opciones.map(id => <option key={id} value={id}>{ESTADOS_PEDIDO[id]}</option>)}
            </select>
          </label>
          {role === 'ADMIN' && <label>Tiempo estimado
            <input value={tiempo} disabled={guardando} onChange={e => setTiempo(e.target.value)} maxLength={100} placeholder="Ej. 30 minutos" />
          </label>}
        </div>}
        {p.estadoPago === 'EXPIRADO' && <p>La sesión de pago de Stripe expiró sin completarse.</p>}
        {p.estadoPago === 'PENDIENTE' && <p>En espera de la confirmación de Stripe.</p>}
        {nuevo === 'CANCELADO' && <p>Cancelar el pedido no genera un reembolso automático en Stripe.</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className={s.actions}>
        <button type="button" className={s.view} disabled={guardando} onClick={onClose}>{editable ? 'Volver' : 'Cerrar'}</button>
        {editable && <button className={s.primary} disabled={guardando || (!nuevo && (!tiempo.trim() || tiempo.trim() === p.tiempoEstimadoEntrega))}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}</button>}
      </div>
    </form>
  </dialog>;
}
