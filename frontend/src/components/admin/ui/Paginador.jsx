import styles from './styles/Paginador.module.css';

export default function Paginador({ etiqueta, pagina, datos, onChange }) {
  const ultimaPagina = datos ? Math.max(1, datos.totalPages) : null;

  return (
    <nav className={styles.pagination} aria-label={etiqueta}>
      <button type="button" disabled={pagina === 0} onClick={() => onChange(pagina - 1)}>Anterior</button>
      <span role="status">Página {pagina + 1}{ultimaPagina !== null && ' de ' + ultimaPagina}</span>
      <button type="button" disabled={!datos || pagina + 1 >= ultimaPagina} onClick={() => onChange(pagina + 1)}>Siguiente</button>
    </nav>
  );
}
