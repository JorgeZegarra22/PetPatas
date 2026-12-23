import React, { useEffect, useState } from 'react';
import {
  obtenerNotificacionesPorUsuario,
  marcarNotificacionComoLeida,
  getPerfil
} from '../../services/adminApi';
import styles from './styles/Notificacion.module.css';

const Notificacion = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fetchNotificaciones = async () => {
      try {
        const usuario = await getPerfil();
        const data = await obtenerNotificacionesPorUsuario(usuario.usuarioId);
        setNotificaciones(data);
      } catch (error) {
        console.error(error.message);
      } finally {
        setCargando(false);
      }
    };

    fetchNotificaciones();
  }, []);

  const handleMarcarLeida = async (notificacionId) => {
    try {
      await marcarNotificacionComoLeida(notificacionId);
      setNotificaciones((prev) =>
        prev.map((n) =>
          n.notificacionId === notificacionId ? { ...n, leido: true } : n
        )
      );
    } catch (error) {
      console.error(error.message);
    }
  };

  if (cargando) return <p className={styles.container}>Cargando notificaciones...</p>;

  if (notificaciones.length === 0) return <p className={styles.container}>No tienes notificaciones.</p>;

  return (
    <div className={styles.container}>
      <h2 className={styles.titulo}>Notificaciones</h2>
      <ul className={styles.lista}>
        {notificaciones.map((n) => (
          <li
            key={n.notificacionId}
            className={`${styles.item} ${n.leido ? styles.leida : ''}`}
            onClick={() => handleMarcarLeida(n.notificacionId)}
          >
            <p className={styles.mensaje}>{n.mensaje}</p>
            <small className={styles.fecha}>
              {new Date(n.fechaEnvio).toLocaleString()}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notificacion;
