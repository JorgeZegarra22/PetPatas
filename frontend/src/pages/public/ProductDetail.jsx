import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchProductoById, fetchVariantesByProducto, fetchLotesByVariante } from '../../services/api';
import { getPerfil } from '../../services/adminApi';
import { createElement, useState, useEffect, useMemo } from 'react';
import styles from './styles/ProductDetail.module.css';
import { useCarrito } from '../../context/CarritoContext';
import { useAgregarProducto } from '../../context/useAgregarProducto';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiCheck, FiHeart, FiTag, FiMessageCircle, FiMinus, FiPlus, FiShoppingCart } from 'react-icons/fi';
import { LuPawPrint, LuDog, LuCat } from 'react-icons/lu';
import purchase from '../../components/shared/styles/Purchase.module.css';
import { formatearPrecio } from '../../services/precios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { createHistorial } from '../../services/adminApi';
import { agregarFavorito, eliminarFavorito } from '../../services/adminApi';
import { useQueryClient } from '@tanstack/react-query';
import PanelOpiniones from '../../components/public/Opiniones';
import { listarResenasProducto } from '../../services/clienteApi';

export default function ProductDetail() {
  const { productoId } = useParams();
  const [params] = useSearchParams();
  const inicial = Number(params.get('variante')) || null;
  return <ProductDetailContent key={productoId + '-' + inicial} productoId={productoId} inicial={inicial} />;
}

function ProductDetailContent({ productoId, inicial }) {
  const queryClient = useQueryClient();
  const { isLoggedIn, role, userId } = useAuth();
  const navigate = useNavigate();
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
  const [varianteId, setVarianteId] = useState(inicial);
  const [cantidad, setCantidad] = useState(1);
  const { quitarDelCarrito } = useCarrito();
  const { carrito, agregarProducto } = useAgregarProducto();

  const reviews = useQuery({
    queryKey: ['resenas-producto', productoId],
    queryFn: () => listarResenasProducto(productoId),
  });

  const { data: producto, isLoading: cargandoProducto, isError: errorProducto } = useQuery({
    queryKey: ['producto', productoId],
    queryFn: () => fetchProductoById(productoId),
  });

  const { data: variantesRaw, isLoading: cargandoVariantes, isError: errorVariantes } = useQuery({
    queryKey: ['variantes', productoId],
    queryFn: () => fetchVariantesByProducto(productoId),
  });

  const { data: perfil, isLoading: cargandoPerfil } = useQuery({
    queryKey: ['perfil', userId],
    queryFn: getPerfil,
    enabled: isLoggedIn,
  });

  const variantes = useMemo(() => (variantesRaw ?? []).filter(v => !v.deleted && !v.producto?.deleted), [variantesRaw]);

  const varianteActual = variantes.find(v => v.varianteId === varianteId)
    ?? variantes.reduce((best, v) => !best || Number(v.precioOferta) < Number(best.precioOferta) ? v : best, null);

  const { data: lotes } = useQuery({
    queryKey: ['lotes', varianteActual?.varianteId],
    queryFn: () => fetchLotesByVariante(varianteActual.varianteId),
    enabled: role === 'ADMIN' && !!varianteActual,
  });

  const esFavorito = perfil?.favoritos?.some(fav => fav.productoId === parseInt(productoId));

  const productoEnCarrito = carrito.find(item => item.varianteId === varianteActual?.varianteId);

  const handleToggleFavorito = async () => {
    if (!isLoggedIn) {
      toast.info('Debes iniciar sesión para gestionar tus favoritos');
      navigate('/login');
      return;
    }

    try {
      if (esFavorito) {
        await eliminarFavorito(productoId);
        toast.success('Producto eliminado de favoritos');
      } else {
        await agregarFavorito(productoId);
        toast.success('Producto añadido a favoritos');
      }
      // Refrescar el perfil para actualizar la lista de favoritos
      queryClient.invalidateQueries({ queryKey: ['perfil'] });
    } catch (error) {
      toast.error('Error al actualizar favoritos');
      console.error(error);
    }
  };

  const handleQuitarDelCarrito = () => {
    if (varianteActual) {
      quitarDelCarrito(varianteActual.varianteId);
      toast.warn(`Producto ${producto.nombre} removido del carrito`);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const registrarVista = async () => {
      if (isLoggedIn && productoId) {
        try {
          await createHistorial({
            productoId: parseInt(productoId),
            tipoInteraccion: 'VISTA'
          });
        } catch (error) {
          console.error('Error al registrar interaccion:', error.message);
        }
      }
    };

    registrarVista();
  }, [isLoggedIn, productoId]);

  const stockDisponible = role === 'ADMIN' && lotes ? lotes
    .filter(l => !l.fechaVencimiento || new Date(l.fechaVencimiento) > new Date())
    .reduce((acc, lote) => acc + lote.stock, 0) : null;

  const regreso = (
    <Link className={purchase.back} to="/productos"><FiArrowLeft aria-hidden="true" /> Volver al catálogo</Link>
  );

  if (cargandoProducto || cargandoVariantes) {
    return <main className={purchase.page + ' ' + styles.page}>{regreso}<p role="status">Cargando producto…</p></main>;
  }

  if (errorProducto || errorVariantes || !producto || producto.deleted) {
    return (
      <main className={purchase.page + ' ' + styles.page}>
        {regreso}
        <h1 className={purchase.title}>Producto no disponible</h1>
        <p className={purchase.note}>Vuelve al catálogo para seguir explorando.</p>
      </main>
    );
  }

  const fotos = varianteActual?.imagenes?.map(i => i.imagenUrl).filter(Boolean) ?? [];
  const imagenes = [...new Set(fotos.length ? fotos : variantes.flatMap(v => v.imagenes?.map(i => i.imagenUrl) ?? []).filter(Boolean))];
  const imagenPrincipal = imagenes.includes(imagenSeleccionada) ? imagenSeleccionada : imagenes[0];
  const precio = varianteActual?.precioOferta;
  const precioOriginal = varianteActual?.precioOriginal;
  const descuento = precio > 0 && Number(precioOriginal) > Number(precio) ? Math.round(100 * (1 - precio / precioOriginal)) : 0;
  const cantidadNumerica = Number(cantidad);
  const cantidadValida = Number.isSafeInteger(cantidadNumerica) && cantidadNumerica >= 1
    && (stockDisponible === null || cantidadNumerica <= stockDisponible);
  const especie = producto.especie?.nombre;
  const Especie = especie === 'Perros' ? LuDog : especie === 'Gatos' ? LuCat : LuPawPrint;
  const etiquetas = [producto.categoria, ...(producto.etiquetas ?? [])].map(item => item?.nombre).filter(Boolean);
  const presentacion = v => [v.peso?.valor, v.talla?.valor, v.color?.valor].filter(Boolean).join(' · ');

  return (
    <main className={purchase.page + ' ' + styles.page}>
      {regreso}
      <div className={styles.layout}>
        <div className={styles.gallery}>
          <div className={styles.heroImage}>
            {descuento > 0 && <span className={styles.sale}><FiTag />−{descuento}%</span>}
            <button type="button" className={styles.favorite} onClick={handleToggleFavorito}
              aria-label="Favorito" aria-pressed={Boolean(esFavorito)} disabled={cargandoPerfil}>
              <FiHeart aria-hidden="true" fill={esFavorito ? 'currentColor' : 'none'} />
            </button>
            {imagenPrincipal ? <img src={imagenPrincipal} alt={producto.nombre} width={800} height={640} fetchPriority="high" />
              : <LuPawPrint role="img" aria-label="Producto sin imagen" />}
          </div>
          {imagenes.length > 1 && (
            <div className={styles.thumbnails} role="group" aria-label="Fotos del producto">
              {imagenes.map((url, index) => (
                <button key={url} type="button" className={styles.thumbnail} aria-label={'Ver foto ' + (index + 1)}
                  aria-pressed={imagenPrincipal === url} onClick={() => setImagenSeleccionada(url)}>
                  <img src={url} alt="" loading="lazy" width={80} height={80} />
                </button>
              ))}
            </div>
          )}
        </div>

        <section className={styles.info} aria-labelledby="producto-titulo">
          <div className={styles.meta}>
            <span>{createElement(Especie)}{[especie, ...etiquetas].filter(Boolean).join(' · ') || 'PetPatas'}</span>
            <a href="#opiniones"><FiMessageCircle />{reviews.data?.length || ''} {reviews.data?.length === 1 ? 'reseña' : 'Reseñas'}</a>
          </div>
          <h1 className={purchase.title} id="producto-titulo">{producto.nombre}</h1>
          {producto.marca?.nombre && <p className={styles.brand}>Marca · {producto.marca.nombre}</p>}
          <div className={styles.priceRow} aria-live="polite">
            <strong>{precio != null ? formatearPrecio(precio) : 'Precio no disponible'}</strong>
            {descuento > 0 && <><del>{formatearPrecio(precioOriginal)}</del>
              <span>Ahorras {formatearPrecio(precioOriginal - precio)}</span></>}
          </div>
          {producto.descripcion && <p className={styles.description}>{producto.descripcion}</p>}
          {(variantes.length > 1 || (varianteActual && presentacion(varianteActual))) &&
            <fieldset className={styles.variantGroup}>
              <legend>Presentación</legend>
              <div className={styles.options}>
                {variantes.map(v => {
                  const selected = v.varianteId === varianteActual?.varianteId;
                  return <button type="button" key={v.varianteId} aria-pressed={selected}
                    onClick={() => {
                      if (selected) return;
                      setVarianteId(v.varianteId);
                      setImagenSeleccionada(null);
                      setCantidad(1);
                    }}>
                    <span>{presentacion(v) || 'Opción ' + v.varianteId}{selected && <FiCheck />}</span>
                    {variantes.length > 1 && <small>{formatearPrecio(v.precioOferta)}</small>}
                  </button>;
                })}
              </div>
            </fieldset>}
          {varianteActual && <p className={styles.stock} data-empty={stockDisponible === 0}>
            {stockDisponible === null ? 'Confirmamos la disponibilidad al realizar el pedido.'
              : stockDisponible > 0 ? stockDisponible + (stockDisponible === 1 ? ' unidad disponible' : ' unidades disponibles') : 'Sin stock disponible'}
          </p>}
          {varianteActual && productoEnCarrito ? (
            <div className={styles.controls}>
              <Link className={'store-cta ' + styles.buy} to="/carrito"><FiShoppingCart aria-hidden="true" /> Ver carrito</Link>
              <button type="button" className={styles.secondary} onClick={handleQuitarDelCarrito}>Quitar del carrito</button>
            </div>
          ) : (
            <form className={styles.controls} onSubmit={event => {
              event.preventDefault();
              if (precio != null && varianteActual && cantidadValida) agregarProducto(producto, varianteActual, cantidadNumerica, stockDisponible);
            }}>
              {varianteActual && stockDisponible !== 0 && (
                <>
                  <label htmlFor="producto-cantidad">Cantidad</label>
                  <div className={styles.stepper}>
                    <button type="button" aria-label="Disminuir cantidad" disabled={cantidadNumerica <= 1}
                      onClick={() => setCantidad(cantidadNumerica - 1)}><FiMinus aria-hidden="true" /></button>
                    <input id="producto-cantidad" type="number" inputMode="numeric" min="1" step="1"
                      max={stockDisponible ?? undefined} required value={cantidad}
                      onChange={event => setCantidad(event.target.value)} />
                    <button type="button" aria-label="Aumentar cantidad"
                      disabled={stockDisponible !== null && cantidadNumerica >= stockDisponible}
                      onClick={() => setCantidad(Math.max(0, Math.floor(cantidadNumerica)) + 1)}><FiPlus aria-hidden="true" /></button>
                  </div>
                  {cantidadValida && <p className={styles.total}><span>Subtotal</span><strong>{formatearPrecio(precio * cantidadNumerica)}</strong></p>}
                </>
              )}
              <button className={'store-cta ' + styles.buy} type="submit" disabled={precio == null || !cantidadValida}>
                <FiShoppingCart aria-hidden="true" /> {stockDisponible === 0 ? 'Agotado' : !varianteActual ? 'No disponible' : 'Agregar al carrito'}
              </button>
            </form>
          )}
        </section>
      </div>

      <PanelOpiniones reviews={reviews} productoId={Number(productoId)} />
    </main>
  );
}
