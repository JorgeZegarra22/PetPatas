import IconoProducto from '../../shared/IconoProducto';
import { useId, useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { formatearPrecio } from '../../../services/precios';
import styles from './styles/TablaEnvios.module.css';
import EditorEstadoPedido from './EditorEstadoPedido';
import { ESTADOS_PEDIDO } from '../../../services/seguimientoApi';

const fechaHora = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

function FilaPedido({ pedido, onEstado }) {
  const detallesId = useId();
  const [expandido, setExpandido] = useState(false);
  const pagado = pedido.estadoPedido === 'PAGADO';

  return (
    <>
      <tr className={expandido ? styles.active : undefined}>
        <th scope="row">#{pedido.pedidoId}</th>
        <td className={styles.customer}>
          <strong>{pedido.nombreCliente}</strong>
          <span>{pedido.correoCliente}</span>
        </td>
        <td><time dateTime={pedido.fechaRegistro}>{fechaHora.format(new Date(pedido.fechaRegistro))}</time></td>
        <td>{pedido.modoEntrega === 'RETIRO' ? 'Retiro en tienda' : 'A domicilio'}</td>
        <td className={styles.total}>{formatearPrecio(pedido.total)}</td>
        <td><span className={pagado ? styles.paid : styles.pending}>{ESTADOS_PEDIDO[pedido.estadoPedido]}</span></td>
        <td>
          <button type="button" className={styles.detailsButton} aria-expanded={expandido} aria-controls={detallesId}
            aria-label={(expandido ? 'Ocultar detalles' : 'Ver detalles') + ' del pedido #' + pedido.pedidoId}
            onClick={() => setExpandido(actual => !actual)}>
            {expandido ? 'Ocultar detalles' : 'Ver detalles'} <FiChevronDown aria-hidden="true" />
          </button>
        </td>
      </tr>
      <tr className={styles.detailsRow} id={detallesId} hidden={!expandido}>
        <td colSpan={7}>
          {expandido && pedido.direccionEnvio && <p>Dirección: {pedido.direccionEnvio}</p>}
          {expandido && (
            pedido.items.length ? (
              <table className={styles.lines}>
                <caption>Productos del pedido #{pedido.pedidoId}</caption>
                <thead><tr><th scope="col">Producto</th><th scope="col">Variante</th><th scope="col">Cantidad</th></tr></thead>
                <tbody>{pedido.items.map(item => {
                  const variante = [item.talla, item.color, item.peso].filter(Boolean).join(' · ');
                  return (
                    <tr key={item.detalleId}>
                      <th scope="row"><IconoProducto nombre={item.producto} /> {item.producto}</th>
                      <td>{variante ? variante + ' · ' : ''}#{item.varianteId}</td>
                      <td>{item.cantidad}</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            ) : <p>El pedido no tiene productos registrados.</p>
          )}
          {expandido && <EditorEstadoPedido key={pedido.estadoPedido} pedido={pedido} onGuardado={onEstado} />}
        </td>
      </tr>
    </>
  );
}

export default function TablaEnvios({ pedidos, onEstado }) {
  return (
    <div className={styles.wrapper} role="region" aria-labelledby="titulo-envios" tabIndex={0}>
      <table className={styles.table} aria-labelledby="titulo-envios">
        <thead>
          <tr>
            <th scope="col"># Pedido</th>
            <th scope="col">Cliente</th>
            <th scope="col">Fecha</th>
            <th scope="col">Entrega</th>
            <th scope="col">Total</th>
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>{pedidos.map(pedido => <FilaPedido key={pedido.pedidoId} pedido={pedido} onEstado={onEstado} />)}</tbody>
      </table>
    </div>
  );
}
