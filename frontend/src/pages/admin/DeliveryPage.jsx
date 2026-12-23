import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { obtenerEnviosPendientes } from '../../services/adminApi';
import { compartirUbicacionPedido } from '../../services/seguimientoApi';
import EditorEstadoPedido from '../../components/admin/ui/EditorEstadoPedido';
import Paginador from '../../components/admin/ui/Paginador';
import styles from './styles/DeliveryPage.module.css';

const INTERVALO = 5000;
const SIMULACION = import.meta.env.DEV || import.meta.env.VITE_DELIVERY_SIMULATION === 'true';
const desplazamientos = [[.0014, -.001], [.001, -.0006], [.0006, -.0003], [.0003, -.0001], [0, 0]];

function UbicacionReparto({ pedido }) {
  const [ruta, setRuta] = useState(null);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ruta) return;
    const abort = new AbortController();
    let posicion;
    let indice = 0;
    let enviando = false;
    let watch;

    if (!ruta.simulada) {
      watch = navigator.geolocation.watchPosition(
        ({ coords, timestamp }) => {
          posicion = { latitud: coords.latitude, longitud: coords.longitude, timestamp };
          if (!abort.signal.aborted) setError('');
        },
        fallo => {
          posicion = undefined;
          if (abort.signal.aborted) return;
          setError(fallo.code === 1 ? 'Permite el acceso a la ubicación para iniciar la ruta.' : 'El GPS no ha dado una ubicación reciente.');
          if (fallo.code === 1) setRuta(null);
        },
        { enableHighAccuracy: true, maximumAge: INTERVALO, timeout: 12000 },
      );
    }

    const timer = setInterval(async () => {
      if (enviando || abort.signal.aborted) return;
      let coordenadas = posicion;
      if (ruta.simulada) {
        const [lat, lon] = desplazamientos[indice];
        coordenadas = { latitud: Math.min(90, Math.max(-90, ruta.latitud + lat)),
          longitud: Math.min(180, Math.max(-180, ruta.longitud + lon)) };
      } else if (!posicion || Date.now() - posicion.timestamp > 30000) {
        setAviso('Esperando una ubicación reciente del GPS…');
        return;
      }

      enviando = true;
      try {
        const actualizada = await compartirUbicacionPedido(pedido.pedidoId, {
          latitud: coordenadas.latitud, longitud: coordenadas.longitud, simulada: ruta.simulada,
        }, abort.signal);
        if (abort.signal.aborted) return;
        setError('');
        const hora = new Date(actualizada.actualizada).toLocaleTimeString('es-PE');
        setAviso(ruta.simulada ? 'Punto simulado enviado a las ' + hora : 'Ubicación compartida a las ' + hora);
        if (ruta.simulada && ++indice === desplazamientos.length) {
          setRuta(null);
          setAviso('Simulación completada. Se enviaron cinco puntos.');
        }
      } catch (fallo) {
        if (abort.signal.aborted) return;
        setError(fallo.message);
        if (fallo.status >= 400 && fallo.status < 500) setRuta(null);
      } finally {
        enviando = false;
      }
    }, INTERVALO);

    return () => {
      abort.abort();
      clearInterval(timer);
      if (watch !== undefined) navigator.geolocation.clearWatch(watch);
    };
  }, [ruta, pedido.pedidoId]);

  function iniciarGps() {
    setError('');
    if (!window.isSecureContext || !navigator.geolocation) {
      setError('El GPS requiere un navegador compatible y un origen seguro.');
      return;
    }
    setAviso('Esperando permiso y señal GPS…');
    setRuta({ simulada: false });
  }

  function simular(event) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    setError('');
    setAviso('Enviando puntos de prueba cada 5 segundos…');
    setRuta({
      simulada: true,
      latitud: Number(datos.get('latitud')),
      longitud: Number(datos.get('longitud')),
    });
  }

  return (
    <div className={styles.controls}>
      <p>Comparte tu posición con el cliente cada 5 segundos mientras la ruta esté activa.</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={iniciarGps} disabled={Boolean(ruta)}>Iniciar Ruta</button>
        {ruta && <button type="button" className={styles.secondary}
          onClick={() => { setRuta(null); setAviso('Dejaste de compartir tu ubicación.'); }}>Detener</button>}
      </div>
      {SIMULACION && (
        <details className={styles.simulator}>
          <summary>Simular movimiento</summary>
          <p>Introduce las coordenadas de destino. Puedes usar las de muestra para probar desde Lima.</p>
          <form onSubmit={simular} className={styles.actions}>
            <label>Latitud de destino
              <input name="latitud" type="number" min="-90" max="90" step="any" defaultValue="-12.0464" required />
            </label>
            <label>Longitud de destino
              <input name="longitud" type="number" min="-180" max="180" step="any" defaultValue="-77.0428" required />
            </label>
            <button type="submit" className={styles.secondary} disabled={Boolean(ruta)}>Iniciar simulación</button>
          </form>
        </details>
      )}
      <p role="status" className={styles.status}>{aviso}</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}

export default function DeliveryPage() {
  const { role, userId } = useAuth();
  const cache = useQueryClient();
  const [pagina, setPagina] = useState(0);
  const [pedidoId, setPedidoId] = useState('');
  const envios = useQuery({
    queryKey: ['repartos-en-camino', pagina],
    queryFn: ({ signal }) => obtenerEnviosPendientes({ page: pagina, size: 10, enCamino: true, signal }),
    refetchInterval: 15000,
  });
  const pedido = envios.data?.content.find(item => String(item.pedidoId) === pedidoId);
  const puedeCompartir = pedido?.repartidorId != null && (role === 'ADMIN' || pedido.repartidorId === userId);

  async function refrescarPedidos() {
    await Promise.all([
      cache.invalidateQueries({ queryKey: ['inventario-pedidos-envio'] }),
      cache.invalidateQueries({ queryKey: ['repartos-en-camino'] }),
    ]);
    const resultado = cache.getQueryData(['repartos-en-camino', pagina]);
    if (pagina > 0 && resultado && pagina >= resultado.page.totalPages) {
      setPagina(Math.max(0, resultado.page.totalPages - 1));
      setPedidoId('');
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Reparto en ruta</h1>
        <Link to="/dashboard/almacen">Ver pedidos pendientes de envío</Link>
      </header>

      {envios.isPending && <p role="status">Cargando repartos…</p>}
      {envios.isError && <p role="alert">{envios.error.message}</p>}
      {envios.isSuccess && !envios.data.content.length && <p>No hay repartos en camino en esta página.</p>}
      {Boolean(envios.data?.content.length) && (
        <label className={styles.selection}>Pedido en camino
          <select value={pedido ? pedidoId : ''} onChange={evento => setPedidoId(evento.target.value)}>
            <option value="">Seleccionar pedido</option>
            {envios.data.content.map(item => (
              <option key={item.pedidoId} value={item.pedidoId}>#{item.pedidoId} · {item.nombreCliente}</option>
            ))}
          </select>
        </label>
      )}
      <Paginador etiqueta="Paginación de repartos" pagina={pagina} datos={envios.data?.page}
        onChange={page => { setPagina(page); setPedidoId(''); }} />

      {pedido && (
        <article className={styles.card}>
          <h2>Pedido #{pedido.pedidoId}</h2>
          <p>{pedido.direccionEnvio}</p>
          {pedido.numeroSeguimiento && <p>Código de seguimiento <strong>{pedido.numeroSeguimiento}</strong></p>}
          {puedeCompartir
            ? <UbicacionReparto key={pedido.pedidoId} pedido={pedido} />
            : <p>{pedido.repartidorId == null ? 'Asígnate el reparto para iniciar la ruta.' : 'Este pedido ya tiene otro repartidor.'}</p>}
          {(puedeCompartir || pedido.repartidorId == null) &&
            <EditorEstadoPedido key={pedido.pedidoId + ':' + pedido.repartidorId} pedido={pedido} onGuardado={refrescarPedidos} />}
        </article>
      )}
    </main>
  );
}
