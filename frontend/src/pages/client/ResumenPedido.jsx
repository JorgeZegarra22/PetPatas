import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { idAvisoCarrito } from '../../context/useAgregarProducto';
import { useAuth } from '../../context/AuthContext';
import { useCarrito } from '../../context/CarritoContext';
import api from '../../services/apiClient';
import { LuPawPrint, LuTicketPercent } from 'react-icons/lu';
import { consultarPago, crearCheckout, obtenerPuntosPedido } from '../../services/clienteApi';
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
    return JSON.stringify(datos?.carrito) === JSON.stringify(actual) && intento?.sessionId && datos?.totalEsperadoCentimos
      ? { ...datos, sessionId: intento.sessionId, clave: intento.clave } : null;
  });
  const [puntosUsados, setPuntosUsados] = useState(0);
  const [reserva, setReserva] = useState(previo ? 'consultando' : null);
  const [modoEntrega, setModoEntrega] = useState(previo?.modoEntrega ?? 'RETIRO');
  const [direccionEnvio, setDireccionEnvio] = useState(previo?.direccionEnvio ?? '');
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState('');
  const [avisoPuntos, setAvisoPuntos] = useState('');
  const enviando = useRef(false);
  const campoDireccion = useRef(null);

  const subtotalCentimos = subtotalCarritoCentimos(carrito);
  const [codigo, setCodigo] = useState('');
  const [cupon, setCupon] = useState(null);
  const [consultando, setConsultando] = useState(false);
  const [errorCupon, setErrorCupon] = useState('');
  const items = carrito.map(({ varianteId, cantidad }) => ({ varianteId, cantidad }));
  const firma = JSON.stringify([items, subtotalCentimos]);
  const aplicado = cupon?.firma === firma ? cupon : null;
  const rebaja = aplicado?.cuponCentimos ?? 0;
  const saldo = puntosDisponibles;
  const maxPuntos = Math.min(saldo, Math.max(0, Math.floor((Math.floor(subtotalCentimos * 30 / 100) - rebaja) / 10)));
  const descuentoCentimos = puntosUsados * 10;
  const neto = subtotalCentimos - rebaja - descuentoCentimos;
  const totalEstimado = formatearPrecio(neto / 100);
  const sinValidar = Boolean(codigo.trim() && !aplicado);

  useEffect(() => {
    if (!previo) return;
    const controller = new AbortController();
    consultarPago(previo.sessionId, controller.signal).then(({ estadoPago }) => {
      if (controller.signal.aborted) return;
      if (estadoPago === 'PAGADO') {
        window.location.replace('/pago/exito?session_id=' + encodeURIComponent(previo.sessionId));
      } else if (estadoPago === 'PENDIENTE') {
        setReserva('pendiente');
      } else {
        sessionStorage.removeItem('checkout');
        setReserva(null);
      }
    }).catch(() => { if (!controller.signal.aborted) setReserva('error'); });
    return () => controller.abort();
  }, [previo]);

  async function reanudar() {
    setConfirmando(true);
    try {
      const { sessionId, clave, ...datos } = previo;
      const sesion = await crearCheckout(datos, clave);
      if (sesion.sessionId !== sessionId) throw new Error('Revisa el estado en Mis pedidos.');
      window.location.assign(sesion.url);
    } catch (e) {
      setError(e.message);
      setConfirmando(false);
    }
  }

  async function aplicar() {
    if (aplicado) {
      setCupon(null);
      setCodigo('');
      setErrorCupon('');
      return;
    }
    setConsultando(true);
    setErrorCupon('');
    try {
      const { data } = await api.post('/api/payments/cotizar', {
        carrito: items, codigoCupon: codigo.trim(), puntosUtilizados: 0, modoEntrega,
      });
      if (data.totalCentimos + data.cuponCentimos !== subtotalCentimos)
        throw new Error('Cambió el precio. Actualiza el carrito antes de continuar.');
      setCupon({ ...data, firma });
      setCodigo(data.codigo);
      setPuntosUsados(p => Math.min(p, data.maxPuntos));
    } catch (e) {
      setErrorCupon(e.message);
    } finally {
      setConsultando(false);
    }
  }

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

    if (sinValidar || consultando) {
      setErrorCupon('Aplica el cupón o borra el código para continuar.');
      return;
    }
    if (puntosUsados > maxPuntos || neto <= 0) {
      setError('Revisa los PetPuntos y el total a pagar.');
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
      codigoCupon: aplicado?.codigo ?? null,
      totalEsperadoCentimos: neto,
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
        setCupon(null);
        sessionStorage.removeItem('checkout');
        setPuntosUsados(0);
      }
      setError(error.message);
      enviando.current = false;
      setConfirmando(false);
    }
  }

  if (reserva && carrito.length) return (
    <main className={purchase.page}>
      <section className={purchase.panel} aria-live="polite">
        <h1 className={purchase.title}>Tu compra en Stripe</h1>
        {reserva === 'pendiente' ? <>
          <p>Hay un pago pendiente por {formatearPrecio(previo.totalEsperadoCentimos / 100)}.</p>
          {previo.codigoCupon && <p>Cupón reservado: {previo.codigoCupon}</p>}
          {previo.puntosUtilizados > 0 && <p>PetPuntos reservados: {previo.puntosUtilizados}</p>}
          <p className={purchase.note}>Las reservas se liberan cuando Stripe confirma que la sesión venció o el pago falló.</p>
          <button className="store-cta" disabled={confirmando} onClick={reanudar}>Reanudar pago</button>
        </> : <p>{reserva === 'error' ? 'No se pudo confirmar el estado. Recarga la página.' : 'Consultando pago…'}</p>}
        {error && <p role="alert">{error}</p>}
        <Link className={purchase.back} to="/pedido">Mis pedidos</Link>
      </section>
    </main>
  );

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
              <h2 className={purchase.sectionTitle} id="pedido-puntos"><LuPawPrint aria-hidden="true" /> PetPuntos</h2>
              <p className={purchase.note}>Tienes {saldo} PetPuntos · {formatearPrecio(saldo / 10)} disponibles.
                Cada punto descuenta S/ 0,10. Puedes usar desde 1.</p>
              <label className={styles.field} htmlFor="puntos-pedido">
                Usar puntos (hasta {maxPuntos})
                <input id="puntos-pedido" name="puntosUtilizados" type="number" inputMode="numeric"
                  min="0" max={maxPuntos} step="1" required disabled={confirmando || maxPuntos === 0} value={puntosUsados}
                  onChange={event => setPuntosUsados(Number(event.target.value))} />
              </label>
              <p className={purchase.note + ' ' + styles.notice} role="status">{avisoPuntos}</p>
            </section>
            <section className={purchase.panel}>
              <h2 className={purchase.sectionTitle}><LuTicketPercent aria-hidden="true" /> Cupón de descuento</h2>
              <div className={styles.coupon}>
                <input aria-label="Código de cupón" maxLength={32} placeholder="Ingresa tu código"
                  disabled={Boolean(aplicado) || consultando || confirmando} value={codigo}
                  onChange={e => { setCodigo(e.target.value.toUpperCase()); setErrorCupon(''); }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (codigo.trim()) aplicar(); } }} />
                <button type="button" disabled={!codigo.trim() || consultando || confirmando} onClick={aplicar}>
                  {consultando ? 'Validando…' : aplicado ? 'Quitar' : 'Aplicar'}
                </button>
              </div>
              <p role="status" className={errorCupon ? styles.alert : purchase.note}>{errorCupon ||
                (aplicado ? 'Cupón aplicado. Ahorras ' + formatearPrecio(rebaja / 100) : 'El cupón y los puntos pueden descontar hasta el 30 % del subtotal.')}</p>
            </section>
          </div>

          <aside className={purchase.panel + ' ' + purchase.summary} aria-labelledby="pedido-totales">
            <h2 className={purchase.sectionTitle} id="pedido-totales">Resumen del pedido</h2>
            <CartItems items={carrito} />
            <dl className={purchase.totals}>
              <div><dt>Subtotal</dt><dd>{formatearPrecio(subtotalCentimos / 100)}</dd></div>
              {aplicado && <div><dt>Cupón {aplicado.codigo}</dt><dd>{formatearPrecio(-rebaja / 100)}</dd></div>}
              <div><dt>Descuento por puntos</dt><dd>{formatearPrecio(descuentoCentimos ? -descuentoCentimos / 100 : 0)}</dd></div>
              <div className={purchase.total}><dt>Total estimado</dt><dd>{totalEstimado}</dd></div>
            </dl>
            <p className={styles.earn}>Al recibir tu pedido ganarás {Math.floor(neto / 1000)} PetPuntos.</p>
            <p className={purchase.note}>Te llevaremos a Stripe para pagar en soles. Tu carrito se vaciará cuando confirmemos el pago.</p>
            <p className={styles.alert} role="alert">{error}</p>
            <p className="visually-hidden" role="status">{confirmando ? 'Procesando tu pedido…' : ''}</p>
            <button className={'store-cta ' + purchase.action} type="submit" disabled={confirmando || consultando || sinValidar} aria-busy={confirmando}>
              {confirmando ? 'Procesando...' : 'Pagar con Stripe'}
              {!confirmando && <FiArrowRight aria-hidden="true" />}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
