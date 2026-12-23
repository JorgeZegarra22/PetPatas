import styles from './styles/StoreLayout.module.css';

export default function PageLoading() {
  return <p className={styles.loading} role="status">Cargando página…</p>;
}
