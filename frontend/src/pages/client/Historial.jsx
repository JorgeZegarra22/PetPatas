import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import ProductoCard from '../../components/public/ProductoCard';
import styles from './styles/Historial.module.css';

export default function Historial() {
  const token = localStorage.getItem("accessToken");
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('TODOS');

  const tiposInteraccion = ['TODOS', 'VISTA', 'CARRITO', 'COMPRA'];

  useEffect(() => {
    if (!token){
      console.log("accessToken:", token);
      return;
    }

    const fetchHistorial = async () => {
      try {
        const res = await fetch('http://localhost:8080/historial/mi-historial', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Error al obtener historial');
        const data = await res.json();
        setHistorial(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistorial();
  }, [token]);

  if (loading) return <p>Cargando historial...</p>;
  if (historial.length === 0) return <p>No tienes interacciones aún.</p>;

  const mostrarNombreTipo = (tipo) => {
    switch (tipo) {
      case 'VISTA': return 'Vista';
      case 'CARRITO': return 'Carrito';
      case 'COMPRA': return 'Compra';
      case 'TODOS': return 'Todos';
      default: return tipo;
    }
  };

const historialOrdenado = [...historial].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

const historialFiltrado =
  filtro === 'TODOS'
    ? historialOrdenado
    : historialOrdenado.filter(item => item.tipoInteraccion === filtro);

  return (
    <div className={styles.historialContainer}>
      <h2>Mi Historial</h2>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="filtro">Filtrar por tipo:</label>
        <div className={styles.filtroBotones}>
  {tiposInteraccion.map(tipo => (
    <button
      key={tipo}
      className={`${styles.filtroBoton} ${filtro === tipo ? styles.activo : ''}`}
      onClick={() => setFiltro(tipo)}
    >
      {mostrarNombreTipo(tipo)}
    </button>
  ))}
</div>
      </div>

      <ul className={styles.listaHistorial}>
        {historialFiltrado.map(item => (
          <li key={item.historialId} className={styles.historialItem}>
            <Link to={`/producto/${item.producto.productoId}`}>
              <ProductoCard producto={item.producto} />
            </Link>
            <div className={styles.info}>
              <span className={styles.fecha}>
                {new Date(item.fecha).toLocaleString()}
              </span>
              <span className={styles.tipo}>
                {item.tipoInteraccion.toLowerCase()}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
