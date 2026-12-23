import { FiCheck } from 'react-icons/fi';
import styles from './styles/BarraEstadoPedido.module.css';

const etapas = [
  ['PENDIENTE', 'Pedido recibido'],
  ['EN_PREPARACION', 'En preparación'],
  ['EN_CAMINO', 'En camino'],
  ['ENTREGADO', 'Entregado'],
];

export default function BarraEstadoPedido({ modoEntrega, estadoPedido }) {
  const envio = modoEntrega === 'ENVIO';
  const pasos = envio ? etapas : [...etapas.slice(0, 2), ['ENTREGADO', 'Retirado']];
  const actual = pasos.findIndex(([estado]) => estado === (estadoPedido === 'PAGADO' ? 'PENDIENTE' : estadoPedido));

  return (
    <ol className={styles.timeline} aria-label="Progreso del pedido">
      {pasos.map(([estado, nombre], indice) => (
        <li key={estado} className={styles.paso} data-alcanzado={indice <= actual}
          aria-current={indice === actual ? 'step' : undefined}>
          <span className={styles.punto} aria-hidden="true">{indice < actual ? <FiCheck /> : indice + 1}</span>
          <span>{nombre}</span>
        </li>
      ))}
    </ol>
  );
}