import { Link } from 'react-router-dom';
import { catalogViews } from '../routes/catalogViews';
import gato404 from '../assets/gato-404.jpg';
import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <main className={styles.page} aria-labelledby="not-found-title">
      <img
        className={styles.image}
        src={gato404}
        alt="Un gato enredado entre cables de red junto a un router."
        width={1344}
        height={756}
      />
      <div className={styles.message}>
        <h1 className={styles.title} id="not-found-title">
          ¡Ups! El gato enredó los cables (Error 404)
        </h1>
        <p className={styles.subtitle}>La página que buscas no existe o fue movida.</p>
      </div>
      <div className={styles.actions}>
        <Link className={styles.action} to="/">Volver al inicio</Link>
        <Link className={styles.secondaryAction} to="/productos">Buscar productos</Link>
      </div>
      <nav aria-label="Enlaces rápidos al catálogo">
        <ul className={styles.quickLinks}>
          {catalogViews.filter(view => view.linkLabel).map(({ value, linkLabel }) => (
            <li key={value}><Link to={`/productos?vista=${value}`}>{linkLabel}</Link></li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
