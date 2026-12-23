import ServiciosInicio from '../../components/public/ServiciosInicio';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiPlus, FiTag, FiStar } from 'react-icons/fi';
import { LuShoppingBag, LuPawPrint } from 'react-icons/lu';
import hero from '../../assets/familia.webp';
import Mascota from '../../components/shared/Mascota';
import MascotaFormModal from '../../components/Mascotas/MascotaFormModal';
import juego from '../../assets/promo-juego.webp';
import comida from '../../assets/promo-comida.webp';
import { formatearPrecio } from '../../services/precios';
import ProductGrid from '../../components/public/ProductGrid';
import { indexarVariantes } from '../../services/catalogo';
import { useAuth } from '../../context/AuthContext';
import { fetchVariantes } from '../../services/api';
import { listarProductosRecomendados, mostrarMascotas, productosRecomendados } from '../../services/adminApi';
import styles from './styles/Home.module.css';

const shortcuts = [
  ['Alimentos', '/productos?vista=alimentos', '#daf3eb'],
  ['Juguetes', '/productos?vista=juguetes', '#fff0c5'],
  ['Accesorios', '/productos?vista=accesorios', '#dff1fc'],
  ['Servicios', '/servicios', '#ffe5e5'],
];

function Promociones({ variants }) {
  const campaigns = [
    { category: 'Juguetes', image: juego, species: 'Perros', title: '¡A jugar!' },
    { category: 'Alimentos', image: comida, species: 'Gatos', title: 'A comer rico' },
  ];
  const offers = campaigns.flatMap(campaign => {
    const item = Array.from(variants.values(), items => items.reduce((a,b) => Number(a.precioOferta) < Number(b.precioOferta) ? a : b)).filter(v =>
      v.producto.categoria?.nombre === campaign.category && v.producto.especie?.nombre === campaign.species
      && v.precioOferta > 0 && Number(v.precioOferta) < Number(v.precioOriginal)
    ).sort((a,b) => (b.precioOriginal - b.precioOferta) - (a.precioOriginal - a.precioOferta))[0];
    return item ? [{ ...campaign, item }] : [];
  });
  if (!offers.length) return null;
  return <section className={styles.section} aria-labelledby="home-promos">
    <div className={styles.sectionHeader}>
      <h2 id="home-promos"><FiTag />Promociones</h2>
      <Link to="/productos?vista=ofertas">Ver ofertas <FiArrowRight /></Link>
    </div>
    <div className={styles.promos}>
      {offers.map(({ category, title, image, item }) =>
        <Link key={category} to={'/producto/' + item.producto.productoId} data-category={category}>
          <div>
            <span>Ahorra {formatearPrecio(item.precioOriginal - item.precioOferta)}</span>
            <h3>{title}</h3>
            <p>{item.producto.nombre}</p>
            <strong>{formatearPrecio(item.precioOferta)} <del>{formatearPrecio(item.precioOriginal)}</del></strong>
            <b>Ver producto <FiArrowRight /></b>
          </div>
          <img src={image} loading="lazy" alt="" />
        </Link>
      )}
    </div>
  </section>;
}

export default function Home() {
  const { isLoggedIn, userId } = useAuth();
  const [selection, setSelection] = useState(null);
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(0);
  const pets = useQuery({ queryKey: ['mascotas', userId], queryFn: mostrarMascotas, enabled: isLoggedIn });
  const entries = isLoggedIn ? pets.data ?? [] : [];
  const selected = entries.find(pet => pet.mascotaId === selection);
  const personalized = useQuery({
    queryKey: ['productos-home', userId, selected?.mascotaId],
    enabled: !!selected,
    queryFn: () => productosRecomendados(selected.mascotaId),
  });
  const popular = useQuery({ queryKey: ['productosrecomendados'], queryFn: listarProductosRecomendados });
  const variants = useQuery({ queryKey: ['variantes'], queryFn: fetchVariantes });
  const variantsByProduct = indexarVariantes(variants.data);
  const catalog = Array.from(variantsByProduct.values(), items => items[0].producto);
  const suggestions = selected ? personalized.data ?? [] : popular.data ?? [];
  const products = [...new Set([...suggestions, ...(selected ? [] : catalog)].map(p => p.productoId))]
    .filter(id => variantsByProduct.has(id)).map(id => variantsByProduct.get(id)[0].producto);
  const perPage = 4;
  const last = Math.max(0, Math.ceil(products.length / perPage) - 1);
  const current = Math.min(page, last);
  const loading = variants.isLoading || (selected ? personalized.isLoading : popular.isLoading);
  return (
    <main className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <h1 id="home-title">Ellos te dan todo.<br/><em>Devuélveles lo mejor.</em></h1>
          <p>Alimentos, juguetes y cuidados para quienes hacen tu vida más feliz.</p>
          <div className={styles.buttons}>
            <Link to="/productos"><LuShoppingBag />Ver productos</Link>
            <Link to="/productos?vista=ofertas"><FiTag />Ofertas</Link>
          </div>
        </div>
        <div className={styles.heroMedia}>
          <img src={hero} alt="" width="1320" height="880" fetchPriority="high" />
          <svg viewBox="0 0 600 400" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path transform="translate(36 5)" stroke="#ff7453" strokeWidth="6" d="M455 58C403 42 430 5 448 30C459 -2 490 19 455 58Z"/>
            <path transform="translate(-44 -15)" stroke="#078883" strokeWidth="6" d="M90 88L72 73M80 104L54 100M106 76L99 54"/>
            <path stroke="#ff7453" strokeWidth="6" d="M537 146l16-17m-6 34 25-7"/>
          </svg>
        </div>
      </section>

      <nav className={styles.explore} aria-label="Explorar la tienda">
        <div className={styles.sectionHeader}>
          <h2><LuPawPrint aria-hidden="true" className={styles.pet} />Explora por categoría</h2>
          <Link to="/productos">Ver catálogo <FiArrowRight /></Link>
        </div>
        <div className={styles.shortcuts}>
          {shortcuts.map(([label, to, color]) => (
            <Link key={label} to={to}>
              <span style={{ backgroundColor: color }}>
                <img src={new URL(`../../assets/${label.toLowerCase()}.webp`, import.meta.url).href} alt="" />
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <section className={styles.family} aria-labelledby="home-pets">
        <div className={styles.familyIntro}>
          <Mascota className={styles.companion} />
          <div>
            <h2 id="home-pets">Mis mascotas</h2>
            <p>{pets.isError ? 'No pudimos cargar tus mascotas.' : entries.length
              ? 'Elige a tu mascota para ver sus recomendaciones.'
              : 'Agrega a tu compañero y descubre productos pensados para él.'}</p>
          </div>
          {isLoggedIn ? <button onClick={() => setAdding(true)}><FiPlus />Agregar mascota</button>
            : <Link to="/login">Iniciar sesión <FiArrowRight /></Link>}
        </div>
        {entries.length > 0 && <div className={styles.profiles}>
          {entries.map(pet => <button key={pet.mascotaId} aria-pressed={selected === pet}
            onClick={() => { setPage(0); setSelection(selected === pet ? null : pet.mascotaId); }}>
            {pet.imagenUrl ? <img src={pet.imagenUrl} alt="" /> : <LuPawPrint />}
            {pet.nombre || pet.nombreMascota}
          </button>)}
          <Link to="/mascotas">Gestionar mascotas <FiArrowRight /></Link>
        </div>}
        {isLoggedIn && adding && <MascotaFormModal onClose={() => setAdding(false)}
          onSave={() => { setAdding(false); pets.refetch(); }} />}
      </section>

      <section className={styles.section} aria-labelledby="home-featured">
        <div className={styles.sectionHeader}>
          <h2 id="home-featured"><FiStar />{selected ? 'Para ' + (selected.nombre || selected.nombreMascota) : 'Productos destacados'}</h2>
          <div className={styles.pager}>
            {last > 0 && <>
              <button disabled={!current} aria-label="Productos anteriores" onClick={() => setPage(current - 1)}><FiChevronLeft /></button>
              <button disabled={current === last} aria-label="Productos siguientes" onClick={() => setPage(current + 1)}><FiChevronRight /></button>
            </>}
          </div>
        </div>
        <ProductGrid destacado productos={products.slice(current * perPage, (current + 1) * perPage)}
          variantes={variantsByProduct} cargando={loading}
          mensaje={variants.isError || (selected && personalized.isError) ? 'No pudimos cargar los productos.' : 'Aún no hay recomendaciones para esta mascota.'} />
        {selected && <button className={styles.reset} onClick={() => { setSelection(null); setPage(0); }}>Ver destacados</button>}
      </section>
      <Promociones variants={variantsByProduct} />
      <ServiciosInicio />
    </main>
  );
}
