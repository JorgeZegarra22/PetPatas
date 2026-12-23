import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useCarrito } from '../../context/CarritoContext';
import { useAuth } from '../../context/AuthContext';
import { consultarPago } from '../../services/clienteApi';
import styles from '../../components/shared/styles/Purchase.module.css';

export default function ResultadoPago({ cancelado = false }) {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const { userId } = useAuth();
  const { setCarrito } = useCarrito();
  const { data, isError, refetch } = useQuery({
    queryKey: ['pago', userId, sessionId],
    enabled: !!userId && !!sessionId && !cancelado,
    queryFn: ({ signal }) => consultarPago(sessionId, signal),
    retry: 1,
    refetchInterval: ({ state }) => state.data?.estadoPago === 'PENDIENTE' && state.dataUpdateCount < 20 ? 3000 : false,
  });
  const pagado = data?.estadoPago === 'PAGADO';
  const cerrado = ['FALLIDO', 'EXPIRADO'].includes(data?.estadoPago);

  useEffect(() => {
    if ((!pagado && !cerrado) || cancelado) return;
    const intento = JSON.parse(sessionStorage.getItem('checkout') || 'null');
    if (!intento || intento.sessionId !== sessionId || intento.userId !== userId) return;
    if (pagado) {
      const original = JSON.parse(intento.contenido).carrito;
      setCarrito(actual => {
        const items = actual.map(({ varianteId, cantidad }) => ({ varianteId, cantidad }));
        return JSON.stringify(items) === JSON.stringify(original) ? [] : actual;
      });
    }
    sessionStorage.removeItem('checkout');
  }, [pagado, cerrado, cancelado, sessionId, userId, setCarrito]);

  const volver = cancelado || cerrado;
  const error = !sessionId || isError;
  const titulo = cancelado ? 'Saliste del pago' : cerrado ? 'El pago no se completó'
    : pagado ? '¡Pago confirmado!' : error ? 'No pudimos consultar el pago' : 'Verificando tu pago…';

  return (
    <main className={styles.page}>
      <section className={styles.panel + ' ' + styles.empty} aria-live="polite">
        <h1 className={styles.title}>{titulo}</h1>
        <p>{volver ? 'Tu carrito sigue disponible. Puedes volver al resumen para intentarlo de nuevo.'
          : pagado ? `Gracias por tu compra. Tu pedido #${data.pedidoId} está pagado.`
          : 'Revisa el estado en Mis pedidos antes de intentar otro pago.'}</p>
        {!volver && !pagado && sessionId && <button type="button" onClick={() => refetch()}>Consultar de nuevo</button>}
        <Link className={'store-cta ' + styles.action} to={volver ? '/resumen' : '/pedido'}>
          {volver ? 'Volver al resumen' : 'Mis pedidos'}
        </Link>
        <Link to="/productos">Seguir comprando</Link>
      </section>
    </main>
  );
}
