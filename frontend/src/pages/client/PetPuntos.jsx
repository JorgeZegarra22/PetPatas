import { useQuery } from '@tanstack/react-query';
import { LuPawPrint } from 'react-icons/lu';
import api from '../../services/apiClient';
import { formatearPrecio } from '../../services/precios';
import s from './styles/PetPuntos.module.css';

export default function PetPuntos({ userId }) {
  const { data, error } = useQuery({
    queryKey: ['petpuntos', userId],
    queryFn: async () => (await api.get('/api/petpuntos')).data,
    refetchOnMount: 'always',
  });
  if (!data) return <p role="status">{error?.message || 'Consultando PetPuntos…'}</p>;
  return <section className={s.wallet}>
    <h3><LuPawPrint aria-hidden="true" /> Mis PetPuntos</h3>
    <strong>{data.saldo} puntos · {formatearPrecio(data.saldo / 10)}</strong>
    <p>Ganas 1 por cada S/ 10 pagados al recibir tu pedido y 5 por reseña. Cada punto vale S/ 0,10 y vence en 12 meses.</p>
    <details>
      <summary>Últimos movimientos</summary>
      {!data.movimientos.length && <p>Todavía no tienes movimientos.</p>}
      {data.movimientos.map(m => <div key={m.id}>
        <span>{m.motivo}{m.pedidoId && ' #' + m.pedidoId}
          <small>{m.creado.slice(0,10).split('-').reverse().join('/')}
            {m.restante > 0 && ' · ' + (m.restante === 1 ? 'Vence 1' : 'Vencen ' + m.restante) + ' el ' + m.vence.split('-').reverse().join('/')}</small>
        </span>
        <b>{m.cantidad > 0 ? '+' : ''}{m.cantidad}</b>
      </div>)}
    </details>
  </section>;
}
