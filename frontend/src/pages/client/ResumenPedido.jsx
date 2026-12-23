import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { idAvisoCarrito } from '../../context/useAgregarProducto';
import { useAuth } from '../../context/AuthContext';
import { useCarrito } from '../../context/CarritoContext';
import { crearCheckout, obtenerPuntosPedido } from '../../services/clienteApi';
import { FiArrowLeft, FiArrowRight, FiHome, FiTruck } from 'react-icons/fi';
import CartItems from '../../components/shared/CartItems';
import purchase from '../../components/shared/styles/Purchase.module.css';
import { formatearPrecio, subtotalCarritoCentimos } from '../../services/precios';
import styles from './styles/ResumenPedido.module.css';

const modosEntrega = [
  { value: 'RETIRO', label: 'Retiro en tienda', icon: <FiHome aria-hidden="true" /> },
  { value: 'ENVIO', label: 'Envío a domicilio', icon: <FiTruck aria-hidden="true" /> },
];

export default function ResumenPedido() {
  const { carrito } = useCarrito();
  const { userId } = useAuth();
  const [puntosDisponibles, setPuntosDisponibles] = useState(0);
  const [previo] = useState(() => {
    const intento = JSON.parse(sessionStorage.getItem('checkout') || 'null');
    const datos = intento?.userId === userId && intento?.contenido ? JSON.parse(intento.contenido) : null;
    const actual = carrito.map(({ varianteId, cantidad }) => ({ varianteId, cantidad }));
    return JSON.stringify(datos?.carrito) === JSON.stringify(actual) ? datos : null;
  });
  const [puntosUsados, setPuntosUsados] = useState(previo?.puntosUtilizados ?? 0);
  const [modoEntrega, setModoEntrega] = useState(previo?.modoEntrega ?? 'RETIRO');
  const [direccionEnvio, setDireccionEnvio] = useState(previo?.direccionEnvio ?? '');
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState('');
  const [avisoPuntos, setAvisoPuntos] = useState('');
  const enviando = useRef(false);
  const campoDireccion = useRef(null);

  const subtotalCentimos = subtotalCarritoCentimos(carrito);
  const maxPuntos = Math.min(puntosDisponibles + (previo?.puntosUtilizados ?? 0), Math.max(0, Math.floor((subtotalCentimos - 1) / 50)));
  const descuentoCentimos = puntosUsados * 50;
  const totalEstimado = formatearPrecio((subtotalCentimos - descuentoCentimos) / 100);

  useEffect(() => {
    const controller = new AbortController();
    obtenerPuntosPedido(controller.signal)
      .then(setPuntosDisponibles)
      .catch((error) => {
        if (!controller.signal.aborted) setAvisoPuntos(error.message);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    carrito.forEach(item => toast.dismiss(idAvisoCarrito(item.varianteId)));
  }, [carrito]);

  async function handleConfirmar(event) {
    event.preventDefault();
    if (enviando.current || carrito.length === 0) return;

    if (subtotalCentimos <= puntosUsados * 50) {
      setError('El total a pagar debe ser mayor a cero.');
      return;
    }
    const direccion = direccionEnvio.trim();
    if (modoEntrega === 'ENVIO' && !direccion) {
      setError('Ingresa la dirección de envío.');
      campoDireccion.current?.focus();
      return;
    }

    const solicitud = {
      carrito: carrito.map(({ varianteId, cantidad }) => ({ varianteId, cantidad })),
      modoEntrega,
      direccionEnvio: modoEntrega === 'ENVIO' ? direccion : null,
      puntosUtilizados: puntosUsados,
    };
    const contenido = JSON.stringify(solicitud);

    enviando.current = true;
    setConfirmando(true);
    setError('');
    try {
      const anterior = JSON.parse(sessionStorage.getItem('checkout') || 'null');
      const clave = anterior?.userId === userId && anterior.contenido === contenido
        ? anterior.clave : crypto.randomUUID();
      const intento = { clave, contenido, userId };
      sessionStorage.setItem('checkout', JSON.stringify(intento));
      const { url, sessionId } = await crearCheckout(solicitud, clave);
      sessionStorage.setItem('checkout', JSON.stringify({ ...intento, sessionId }));
      window.location.assign(url);
    } catch (error) {
      if (error.status === 409) {
        sessionStorage.removeItem('checkout');
        setPuntosUsados(0);
      }
      setError(error.message);
      enviando.current = false;
      setConfirmando(false);
    }
  }

  return (
    <main className={purchase.page}>
      <Link className={purchase.back} to="/carrito"><FiArrowLeft aria-hidden="true" /> Volver al carrito</Link>
      <h1 className={purchase.title} id="resumen-titulo">Confirma tu pedido</h1>

      {carrito.length === 0 ? (
        <section className={purchase.panel + ' ' + purchase.empty} aria-labelledby="resumen-vacio">
          <h2 id="resumen-vacio" className={purchase.sectionTitle}>Tu carrito está vacío</h2>
          <Link className={'store-cta ' + purchase.action} to="/productos">Ver Catálogo</Link>
        </section>
      ) : (
        <form className={purchase.columns} method="post" onSubmit={handleConfirmar} aria-labelledby="resumen-titulo">
          <div className={purchase.stack}>
            <section className={purchase.panel}>
              <fieldset className={styles.options} disabled={confirmando}>
                <legend className={purchase.sectionTitle}>Cómo quieres recibir tu pedido</legend>
                {modosEntrega.map(({ value, label, icon }) => (
                  <label key={value} className={styles.choice}>
                    <input type="radio" name="modoEntrega" value={value} checked={modoEntrega === value}
                      onChange={() => { setModoEntrega(value); setError(''); }} />
                    {icon} {label}
                  </label>
                ))}
                {modoEntrega === 'ENVIO' && (
                  <label className={styles.field} htmlFor="direccion-pedido">
                    Dirección de envío
                    <textarea id="direccion-pedido" ref={campoDireccion} name="direccionEnvio"
                      autoComplete="shipping street-address" required maxLength={255} value={direccionEnvio}
                      onChange={event => { setDireccionEnvio(event.target.value); setError(''); }} />
                  </label>
                )}
              </fieldset>
            </section>

            <section className={purchase.panel} aria-labelledby="pedido-puntos">
              <h2 className={purchase.sectionTitle} id="pedido-puntos">Puntos de recompensa</h2>
              <label className={styles.field} htmlFor="puntos-pedido">
                Usar puntos (hasta {maxPuntos})
                <input id="puntos-pedido" name="puntosUtilizados" type="number" inputMode="numeric"
                  min="0" max={maxPuntos} step="1" required disabled={confirmando || maxPuntos === 0} value={puntosUsados}
                  onChange={event => setPuntosUsados(Number(event.target.value))} />
              </label>
              <p className={purchase.note + ' ' + styles.notice} role="status">{avisoPuntos}</p>
            </section>
          </div>

          <aside className={purchase.panel + ' ' + purchase.summary} aria-labelledby="pedido-totales">
            <h2 className={purchase.sectionTitle} id="pedido-totales">Resumen del pedido</h2>
            <CartItems items={carrito} />
            <dl className={purchase.totals}>
              <div><dt>Subtotal</dt><dd>{formatearPrecio(subtotalCentimos / 100)}</dd></div>
              <div><dt>Descuento por puntos</dt><dd>{formatearPrecio(descuentoCentimos ? -descuentoCentimos / 100 : 0)}</dd></div>
              <div className={purchase.total}><dt>Total estimado</dt><dd>{totalEstimado}</dd></div>
            </dl>
            <p className={purchase.note}>Te llevaremos a Stripe para pagar en soles. Tu carrito se vaciará cuando confirmemos el pago.</p>
            <p className={styles.alert} role="alert">{error}</p>
            <p className="visually-hidden" role="status">{confirmando ? 'Procesando tu pedido…' : ''}</p>
            <button className={'store-cta ' + purchase.action} type="submit" disabled={confirmando} aria-busy={confirmando}>
              {confirmando ? 'Procesando...' : 'Pagar con Stripe'}
              {!confirmando && <FiArrowRight aria-hidden="true" />}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
