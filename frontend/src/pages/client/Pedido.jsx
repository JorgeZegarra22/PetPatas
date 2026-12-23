import { FiCheckCircle } from 'react-icons/fi';
import IconoProducto from '../../components/shared/IconoProducto';
import { lazy, Suspense, useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { obtenerHistorialPedidos, filtrarHistorialPedidos, descargarComprobantePDF } from '../../services/adminApi';
import { ESTADOS_PEDIDO } from '../../services/seguimientoApi';
import { formatearPrecio } from '../../services/precios';
import BarraEstadoPedido from '../../components/client/BarraEstadoPedido';
import styles from './styles/Pedido.module.css';

const MapaEntrega = lazy(() => import('../../components/client/MapaEntrega'));
const formatoFecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

export default function Pedido() {
  const { userId } = useAuth();
  const [filtros, setFiltros] = useState({});
  const consulta = useQuery({
    queryKey: ['mis-pedidos', userId, filtros],
    enabled: Boolean(userId),
    queryFn: ({ signal }) => filtros.estado || filtros.desde || filtros.hasta
      ? filtrarHistorialPedidos(userId, filtros.estado, filtros.desde, filtros.hasta, signal)
      : obtenerHistorialPedidos(userId, signal),
    refetchInterval: ({ state }) => state.data?.some(
      pedido => !['ENTREGADO', 'CANCELADO'].includes(pedido.estadoPedido)) ? 15000 : false,
  });
  const { refetch } = consulta;
  const actualizar = useCallback(() => { void refetch(); }, [refetch]);
  const [falloComprobante, setFalloComprobante] = useState('');

  function filtrar(event) {
    event.preventDefault();
    setFiltros(Object.fromEntries(new FormData(event.currentTarget)));
  }

  async function descargar(id) {
    setFalloComprobante('');
    try {
      await descargarComprobantePDF(id);
    } catch (error) {
      setFalloComprobante(error.message);
    }
  }

  const pedidos = consulta.data ?? [];
  return (
    <main className={styles.container}>
      <h1 className={styles.titulo}>Mis pedidos</h1>

      <form className={styles.filtros} onSubmit={filtrar}>
        <label>Estado
          <select name="estado" className={styles.input}>
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS_PEDIDO).map(([id, etiqueta]) => <option key={id} value={id}>{etiqueta}</option>)}
          </select>
        </label>
        <label>Desde <input name="desde" type="datetime-local" className={styles.input} /></label>
        <label>Hasta <input name="hasta" type="datetime-local" className={styles.input} /></label>
        <button className={styles.boton} type="submit">Filtrar</button>
      </form>

      {consulta.isPending && <p className={styles.mensaje} role="status">Cargando pedidos…</p>}
      {consulta.isError && <p className={styles.mensaje} role="alert">{consulta.error.message}</p>}
      {falloComprobante && <p role="alert">{falloComprobante}</p>}
      {consulta.isSuccess && !pedidos.length && <p className={styles.mensaje}>No se encontraron pedidos.</p>}

      <div className={styles.listaPedidos}>
        {pedidos.map(pedido => (
          <article key={pedido.pedidoId} className={styles.pedidoCard}>
            <header className={styles.pedidoHeader}>
              <h2 className={styles.codigo}>{pedido.codigoPedido}</h2>
              <time className={styles.fecha} dateTime={pedido.fechaRegistro}>
                {formatoFecha.format(new Date(pedido.fechaRegistro))}
              </time>
            </header>
            <div className={styles.resumen}>
              <div>
                <strong>{pedido.modoEntrega === 'ENVIO' ? 'Envío a domicilio' : 'Retiro en tienda'}</strong>
                {pedido.modoEntrega === 'ENVIO' && <p>{pedido.direccionEnvio}</p>}
                {pedido.tiempoEstimadoEntrega && <p>Entrega estimada: {pedido.tiempoEstimadoEntrega}</p>}
              </div>
              <div>
                <strong>{formatearPrecio(pedido.montoTotal)}</strong>
                {pedido.estadoPago === 'PAGADO' && (
                  <p className={styles.pagado}>
                    <FiCheckCircle aria-hidden="true" />
                    {pedido.metodoPago === 'STRIPE' ? 'Pagado con Stripe' : 'Pagado'}
                  </p>
                )}
                {pedido.estadoPedido !== 'PAGADO' && (
                  <p>{pedido.estadoPago === 'PENDIENTE' ? 'Pendiente de pago en Stripe' : ESTADOS_PEDIDO[pedido.estadoPedido]}</p>
                )}
                {pedido.codigoCupon && <p>Cupón {pedido.codigoCupon} · −{formatearPrecio(pedido.descuentoCupon / 100)}</p>}
                {pedido.puntosUtilizados > 0 && <p>{pedido.puntosUtilizados} {pedido.puntosUtilizados === 1 ? 'PetPunto' : 'PetPuntos'}
                  {pedido.descuentoPuntos != null && ' · −' + formatearPrecio(pedido.descuentoPuntos / 100)}</p>}
              </div>
            </div>

            {pedido.estadoPedido === 'CANCELADO'
              ? <p className={styles.cancelado} role="alert">Este pedido fue cancelado.</p>
              : <BarraEstadoPedido modoEntrega={pedido.modoEntrega} estadoPedido={pedido.estadoPedido} />}
            {pedido.numeroSeguimiento && <p className={styles.tracking}>
              Código de seguimiento <strong>{pedido.numeroSeguimiento}</strong>
            </p>}
            {pedido.modoEntrega === 'ENVIO' && pedido.estadoPedido === 'EN_CAMINO' && pedido.repartidorAsignado && (
              <Suspense fallback={<p role="status">Cargando mapa…</p>}>
                <MapaEntrega pedidoId={pedido.pedidoId} alFinalizar={actualizar} />
              </Suspense>
            )}

            <details className={styles.productos}>
              <summary>Productos del pedido</summary>
              <ul className={styles.listaProductos}>
                {pedido.productos.map((producto, indice) => (
                  <li key={indice} className={styles.productoItem}>
                    {producto.imagenProducto
                      ? <img src={producto.imagenProducto} alt="" loading="lazy" />
                      : <IconoProducto nombre={producto.nombreProducto} />}
                    <span>{producto.nombreProducto} × {producto.cantidad}</span>
                    <strong>{formatearPrecio(producto.subtotal)}</strong>
                  </li>
                ))}
              </ul>
            </details>
            {(!pedido.estadoPago || pedido.estadoPago === 'PAGADO') &&
            <button type="button" onClick={() => descargar(pedido.pedidoId)} className={styles.botonDescarga}>
              Descargar comprobante
            </button>}
          </article>
        ))}
      </div>
    </main>
  );
}