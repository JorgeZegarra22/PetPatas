import { LuPawPrint } from 'react-icons/lu';
import styles from './styles/CategoriaCard.module.css';

export default function CategoriaCard({ categoria }) {
  return (
    <span className={styles.card}>
      <span className={styles.media}>
        {categoria.imagenUrl
          ? <img src={categoria.imagenUrl} alt="" loading="lazy" width={320} height={180} />
          : <LuPawPrint aria-hidden="true" />}
      </span>
      <span className={styles.title}>{categoria.nombre || categoria.nombreMascota}</span>
    </span>
  );
}
