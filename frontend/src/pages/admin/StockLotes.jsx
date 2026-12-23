import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiEdit2, FiSearch } from 'react-icons/fi';
import Paginador from '../../components/admin/ui/Paginador';
import { ajustarStock, obtenerInventario } from '../../services/adminApi';
import styles from './styles/AlmacenPage.module.css';
import { useAuth } from '../../context/AuthContext';

const TAMANO_PAGINA = 10;

function DialogoStock({ lote, onSave, onClose }) {
  const dialogo = useRef(null);
  const enviando = useRef(false);
  const [stock, setStock] = useState(String(lote.stock));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();
    return () => { if (elemento.open) elemento.close(); };
  }, []);

  async function guardar(event) {
    event.preventDefault();
    if (enviando.current) return;
    enviando.current = true;
    setGuardando(true);
    setError('');
    try {
      await onSave(lote, Number(stock));
      dialogo.current?.close();
    } catch (fallo) {
      setError(fallo.status === 409
        ? 'El stock cambió desde que abriste el diálogo. Ciérralo y vuelve a abrir el lote para revisar la cantidad actual.'
        : fallo.message);
    } finally {
      enviando.current = false;
      setGuardando(false);
    }
  }

  return (
    <dialog className={styles.dialog} ref={dialogo} aria-labelledby="editar-stock-titulo"
      onClose={onClose} onCancel={event => { if (enviando.current) event.preventDefault(); }}>
      <form onSubmit={guardar}>
        <h2 id="editar-stock-titulo">Editar stock</h2>
        <p className={styles.muted}>Lote #{lote.loteId} · {lote.producto}</p>
        <label htmlFor="nuevo-stock">Nueva cantidad</label>
        <input id="nuevo-stock" type="number" inputMode="numeric" min="0" max="2147483647" step="1"
          required value={stock} onChange={event => setStock(event.target.value)} disabled={guardando} />
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.cancel} disabled={guardando}
            onClick={() => dialogo.current.close()}>Cancelar</button>
          <button type="submit" className={styles.save} disabled={guardando || stock === '' || Number(stock) === lote.stock}>
            {guardando ? 'Guardando…' : 'Guardar stock'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function EstadoTabla({ consulta, cargando, vacio }) {
  if (consulta.isPending) return <p role="status" className={styles.notice}>{cargando}</p>;
  if (consulta.isError) return <p role="alert" className={styles.error}>{consulta.error.message}</p>;
  if (!consulta.data.content.length) return <p className={styles.notice}>{vacio}</p>;
  return null;
}

export default function StockLotes() {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const puedeEditarStock = role === 'ADMIN';
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState({ q: '', page: 0 });
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const q = texto.trim();
    const timer = setTimeout(() => {
      setFiltro(actual => actual.q === q ? actual : { q, page: 0 });
    }, 300);
    return () => clearTimeout(timer);
  }, [texto]);

  const claveLotes = ['inventario-lotes', filtro.page, filtro.q];
  const lotes = useQuery({
    queryKey: claveLotes,
    enabled: puedeEditarStock,
    queryFn: ({ signal }) => obtenerInventario({ ...filtro, size: TAMANO_PAGINA, signal }),
  });
  async function guardarStock(lote, stock) {
    try {
      await ajustarStock(lote.loteId, lote.stock, stock);
    } catch (error) {
      if (error.status === 409) await queryClient.invalidateQueries({ queryKey: ['inventario-lotes'] });
      throw error;
    }

    queryClient.setQueryData(claveLotes, actual => actual && ({
      ...actual,
      content: actual.content.map(item => item.loteId === lote.loteId ? { ...item, stock } : item),
    }));
    void queryClient.invalidateQueries({ queryKey: ['inventario-lotes'] });
    void queryClient.invalidateQueries({ queryKey: ['gestion-lotes'] });
    setAviso('Stock del lote #' + lote.loteId + ' actualizado.');
  }

  return (
    <div className={styles.page}>
      <p role="status" className="visually-hidden">{aviso}</p>

      {puedeEditarStock && <section className={styles.section} aria-labelledby="titulo-lotes">
        <div className={styles.sectionHeader}>
          <h2 id="titulo-lotes">Stock por lote</h2>
          <label className={styles.search}>
            <span>Buscar por producto o número de lote</span>
            <span className={styles.searchControl}>
              <FiSearch aria-hidden="true" />
              <input type="search" maxLength={120} placeholder="Ej. croquetas o #12"
                value={texto} onChange={event => setTexto(event.target.value)} />
            </span>
          </label>
        </div>
        <EstadoTabla consulta={lotes} cargando="Cargando lotes…"
          vacio={filtro.q ? 'No hay lotes que coincidan con la búsqueda.' : 'No hay lotes activos.'} />
        {!!lotes.data?.content.length && (
          <div className={styles.tableWrapper}>
            <table className={styles.table} aria-labelledby="titulo-lotes">
              <thead><tr><th scope="col">Lote</th><th scope="col">Producto y variante</th><th scope="col">Vencimiento</th><th scope="col">Stock</th></tr></thead>
              <tbody>{lotes.data.content.map(lote => (
                <tr key={lote.loteId}>
                  <td>#{lote.loteId}</td>
                  <td>{lote.producto} <span className={styles.muted}>(#{lote.varianteId})</span></td>
                  <td>{lote.fechaVencimiento || 'Sin vencimiento'}</td>
                  <td>
                    <button type="button" className={styles.stockButton}
                      aria-label={'Editar stock del lote ' + lote.loteId + ': ' + lote.stock}
                      onClick={() => { setAviso(''); setEditando(lote); }}>
                      {lote.stock} <FiEdit2 aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        <Paginador etiqueta="Paginación de lotes" pagina={filtro.page} datos={lotes.data?.page}
          onChange={page => setFiltro(actual => ({ ...actual, page }))} />
      </section>}

      {editando && <DialogoStock lote={editando} onSave={guardarStock} onClose={() => setEditando(null)} />}
    </div>
  );
}
