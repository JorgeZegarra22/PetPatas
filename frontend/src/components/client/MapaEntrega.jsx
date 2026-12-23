import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { jwtDecode } from 'jwt-decode';
import { icon } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import marcadorUrl from 'leaflet/dist/images/marker-icon.png';
import marcadorRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import sombraUrl from 'leaflet/dist/images/marker-shadow.png';
import { obtenerAccessToken } from '../../services/apiClient';
import { consultarUbicacionPedido, urlWebSocketSeguimiento } from '../../services/seguimientoApi';
import styles from './styles/MapaEntrega.module.css';

const icono = icon({
  iconUrl: marcadorUrl, iconRetinaUrl: marcadorRetinaUrl, shadowUrl: sombraUrl,
  iconSize: [25, 41], iconAnchor: [12, 41], shadowSize: [41, 41],
});

function Motorizado({ latitud, longitud }) {
  const map = useMap();
  useEffect(() => {
    map.panTo([latitud, longitud], { animate: false });
  }, [map, latitud, longitud]);
  return <Marker position={[latitud, longitud]} icon={icono} title="Motorizado" alt="Ubicación del motorizado" />;
}

export default function MapaEntrega({ pedidoId, alFinalizar }) {
  const [ubicacion, setUbicacion] = useState(null);
  const [conexion, setConexion] = useState('Conectando con el reparto…');

  useEffect(() => {
    const abort = new AbortController();
    let renovar;
    let finalizada = false;
    const client = new Client({
      brokerURL: urlWebSocketSeguimiento(),
      reconnectDelay: 5000,
      connectionTimeout: 10000,
    });

    function recibir(posicion) {
      if (abort.signal.aborted || finalizada || !posicion) return;
      if (posicion.finalizada) {
        finalizada = true;
        setUbicacion(null);
        setConexion('El seguimiento de este pedido terminó.');
        void client.deactivate();
        alFinalizar();
        return;
      }
      setUbicacion(anterior => !anterior || Date.parse(posicion.actualizada) >= Date.parse(anterior.actualizada)
        ? posicion : anterior);
    }

    async function recuperarUbicacion() {
      try {
        recibir(await consultarUbicacionPedido(pedidoId, abort.signal));
      } catch (error) {
        if (!abort.signal.aborted) setConexion(error.message);
      }
    }

    client.beforeConnect = async () => {
      try {
        const token = await obtenerAccessToken(30);
        if (abort.signal.aborted) return;
        if (!token) throw new Error('Inicia sesión para ver la ubicación.');
        client.connectHeaders = { Authorization: 'Bearer ' + token };
        clearTimeout(renovar);
        renovar = setTimeout(() => client.forceDisconnect(),
          Math.max(0, jwtDecode(token).exp * 1000 - Date.now() - 10000));
      } catch (error) {
        if (!abort.signal.aborted) setConexion(error.message);
        void client.deactivate();
      }
    };
    client.onConnect = () => {
      if (abort.signal.aborted) return;
      client.subscribe('/topic/pedido/' + pedidoId + '/ubicacion', frame => recibir(JSON.parse(frame.body)));
      setConexion('Seguimiento en vivo conectado.');
      void recuperarUbicacion();
    };
    client.onStompError = () => {
      if (!abort.signal.aborted) setConexion('El seguimiento en vivo dejó de estar disponible.');
      void client.deactivate();
      if (!abort.signal.aborted) alFinalizar();
    };
    client.onWebSocketClose = () => {
      if (!abort.signal.aborted && !finalizada && client.active) setConexion('Reconectando con el reparto…');
    };

    void recuperarUbicacion();
    client.activate();
    return () => {
      abort.abort();
      clearTimeout(renovar);
      void client.deactivate();
    };
  }, [pedidoId, alFinalizar]);

  return (
    <section className={styles.section} aria-label="Seguimiento en vivo del pedido">
      <h4>Ubicación del motorizado</h4>
      <p className={styles.status} role="status">{conexion}</p>
      {ubicacion ? (
        <>
          <p className={styles.status}>
            {ubicacion.simulada ? 'Ubicación simulada · ' : ''}
            Última ubicación a las <time dateTime={ubicacion.actualizada}>
              {new Date(ubicacion.actualizada).toLocaleTimeString('es-PE')}
            </time>
          </p>
          <MapContainer className={styles.map} center={[ubicacion.latitud, ubicacion.longitud]} zoom={16}
            scrollWheelZoom={false}>
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
            <Motorizado latitud={ubicacion.latitud} longitud={ubicacion.longitud} />
          </MapContainer>
        </>
      ) : <p className={styles.status}>El mapa aparecerá cuando el motorizado comparta su ubicación.</p>}
    </section>
  );
}
