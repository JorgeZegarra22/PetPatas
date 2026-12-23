import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LuTicketPercent, LuPawPrint } from 'react-icons/lu';
import api from '../../services/apiClient';
import { formatearPrecio } from '../../services/precios';
import s from './Cupones.module.css';

const hoy = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Lima' });

export default function Cupones() {
  const { data = [], error, isPending, refetch } = useQuery({
    queryKey: ['cupones'], queryFn: async () => (await api.get('/api/cupones')).data,
    refetchInterval: 30000,
  });
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  async function guardar(accion, mensaje) {
    if (ocupado) return;
    setOcupado(true);
    setAviso('');
    try {
      await accion();
      setAviso(mensaje);
      await refetch();
    } catch (e) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  }

  function crear(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    guardar(async () => {
      await api.post('/api/cupones', datos);
      form.reset();
    }, 'Cupón creado.');
  }

  return <main className={s.page}>
    <h1><LuTicketPercent aria-hidden="true" /> Cupones</h1>
    <form onSubmit={crear} className={s.form}>
      <label>Código<input name="codigo" required pattern="[a-zA-Z0-9_\-]{3,32}" placeholder="PATAS10"
        title="De 3 a 32 letras, números, guiones o guiones bajos" /></label>
      <label>Descuento (%)<input name="porcentaje" type="number" required min="1" max="30" defaultValue="10" /></label>
      <label>Compra mínima (S/)<input name="minimo" type="number" min="0" max="999999" step="0.01" required defaultValue="0" /></label>
      <label>Válido hasta<input type="date" required min={hoy()} name="vence" /></label>
      <label>Usos totales<input type="number" required min="1" max="2147483647" defaultValue="100" name="limite" /></label>
      <button disabled={ocupado}>Crear cupón</button>
    </form>
    <p className={s.note}>Un cupón por pedido. Junto con los PetPuntos puede descontar hasta el 30 % del subtotal.</p>
    <p role="status">{aviso || error?.message || (isPending ? 'Cargando cupones…' : '')}</p>
    {!isPending && !error && !data.length && <p>Aún no hay cupones. Crea el primero aquí.</p>}
    <div className={s.lista}>
      {data.map(c => {
        const cerrado = c.vence < hoy() ? 'Vencido' : c.usos >= c.limite ? 'Agotado' : '';
        return <article key={c.codigo}>
          <h2><LuPawPrint aria-hidden="true" /> {c.codigo}</h2>
          <strong>{c.porcentaje}% de descuento</strong>
          <p>Desde {formatearPrecio(c.minimo)} · Hasta {c.vence.split('-').reverse().join('/')}</p>
          <progress value={c.usos} max={c.limite} aria-label="Usos del cupón" />
          <p>{c.usos} de {c.limite} usos, incluidas las reservas</p>
          <footer><b>{cerrado || (c.activo ? 'Activo' : 'Pausado')}</b>
            {!cerrado && <button disabled={ocupado} onClick={() => guardar(
              () => api.put('/api/cupones/' + c.codigo, null, { params: { activo: !c.activo } }),
              c.activo ? 'Cupón pausado.' : 'Cupón activado.'
            )}>{c.activo ? 'Pausar' : 'Activar'}</button>}
          </footer>
        </article>;
      })}
    </div>
  </main>;
}
