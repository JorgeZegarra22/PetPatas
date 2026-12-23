import { useState } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiSliders, FiX } from 'react-icons/fi';
import { LuArrowUpDown, LuPawPrint } from 'react-icons/lu';
import { fetchVariantes, fetchCategorias, fetchEspecies, fetchMarcas, fetchEtiquetas } from '../../services/api';
import { indexarVariantes } from '../../services/catalogo';
import { catalogViews } from '../../routes/catalogViews';
import FiltrosSidebar from '../../components/public/FiltrosSidebar';
import ProductGrid from '../../components/public/ProductGrid';
import alimento from '../../assets/alimentos.webp';
import juguetes from '../../assets/juguetes.webp';
import accesorios from '../../assets/accesorios.webp';
import s from './styles/ProductList.module.css';

const pageSize = 12;
const empty = { especies: [], categorias: [], marcas: [], etiquetas: [] };
const grupos = [
  { key: 'especies', titulo: 'Especie', campo: 'especieId', queryFn: fetchEspecies, ids: p => [p.especie?.especieId] },
  { key: 'categorias', titulo: 'Categorías', campo: 'categoriaId', queryFn: fetchCategorias, ids: p => [p.categoria?.categoriaId] },
  { key: 'marcas', titulo: 'Marcas', campo: 'marcaId', queryFn: fetchMarcas, ids: p => [p.marca?.marcaId] },
  { key: 'etiquetas', titulo: 'Etiquetas', campo: 'etiquetaId', queryFn: fetchEtiquetas, ids: p => p.etiquetas?.map(t => t.etiquetaId) ?? [] },
];

export default function ProductList() {
  const [params] = useSearchParams();
  return <Catalogo key={params.toString()} params={params} />;
}

function Catalogo({ params }) {
  const vista = catalogViews.find(v => v.value === params.get('vista'));
  const texto = params.get('q')?.trim() || '';
  const [pagina, setPagina] = useState(1);
  const [precio, setPrecio] = useState(null);
  const [orden, setOrden] = useState('');
  const [seleccion, setSeleccion] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const variantes = useQuery({ queryKey: ['variantes'], queryFn: fetchVariantes });
  const opciones = useQueries({ queries: grupos.map(({ key, queryFn }) => ({ queryKey:[key], queryFn })) });
  const inicial = opciones[0].data?.find(item => item.nombre.toLowerCase() === params.get('especie'));
  const categoria = Number(params.get('categoria'));
  const filtros = seleccion ?? { ...empty, especies: inicial ? [inicial.especieId] : [], categorias: categoria ? [categoria] : [] };
  const indexadas = indexarVariantes(variantes.data);
  const productos = Array.from(indexadas.values(), items => items[0].producto).filter(p =>
    (!vista || vista.matches(p, indexadas.get(p.productoId))) && p.nombre.toLowerCase().includes(texto.toLowerCase()));
  const opcionesPrecio = p => indexadas.get(p.productoId).filter(v => vista?.value !== 'ofertas' || vista.matches(p, [v]));
  const precios = productos.flatMap(p => opcionesPrecio(p).map(v => Number(v.precioOferta)));
  const rango = precios.length ? [Math.min(...precios), Math.max(...precios)] : [0, 0];
  const visibles = new Map(productos.map(p => [p.productoId, opcionesPrecio(p).filter(v =>
    !precio || (v.precioOferta >= precio[0] && v.precioOferta <= precio[1]))]));
  const coincide = (p, excluido) => grupos.every(({ key, ids }) =>
    key === excluido || !filtros[key].length || ids(p).some(id => filtros[key].includes(id)))
    && visibles.get(p.productoId).length > 0;
  const secciones = grupos.map(({ key, titulo, campo, ids }, i) => {
    const cantidades = new Map();
    for (const p of productos) {
      if (coincide(p, key)) for (const id of ids(p)) cantidades.set(id, (cantidades.get(id) || 0) + 1);
    }
    const items = (opciones[i].data ?? []).map(item => ({
      id: item[campo], nombre:item.nombre, cantidad:cantidades.get(item[campo]) || 0,
      seleccionado:filtros[key].includes(item[campo]),
    })).filter(item => item.cantidad || item.seleccionado);
    return { key, titulo, items };
  });
  const activos = Object.values(filtros).flat().length + Number(!!precio);
  const filtrados = productos.filter(p => coincide(p));
  const minimo = p => Math.min(...visibles.get(p.productoId).map(v => v.precioOferta));
  if (orden === 'nombre') filtrados.sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));
  if (orden === 'asc' || orden === 'desc') filtrados.sort((a,b) => (minimo(a) - minimo(b)) * (orden === 'asc' ? 1 : -1));
  const paginas = Math.max(1, Math.ceil(filtrados.length / pageSize));
  const actual = Math.min(pagina, paginas);
  function alternar(key, id) {
    setPagina(1);
    const lista = filtros[key];
    setSeleccion({ ...filtros, [key]: lista.includes(id) ? lista.filter(x => x !== id) : [...lista, id] });
  }
  function limpiar() {
    setSeleccion(empty);
    setPrecio(null);
    setPagina(1);
  }
  function avanzar(n) {
    setPagina(n);
    window.scrollTo(0,0);
  }

  return <main className={s.catalog}>
    <section className={s.heading}>
      <div>
        <span><LuPawPrint />Tienda PetPatas</span>
        <h1>{texto ? 'Resultados para “' + texto + '”' : vista?.label || 'Catálogo de productos'}</h1>
        {(vista || texto) && <Link to="/productos">Ver todo el catálogo</Link>}
      </div>
      <div className={s.art} aria-hidden="true">
        <img src={accesorios} alt="" /><img src={alimento} alt="" /><img src={juguetes} alt="" />
      </div>
    </section>
    <div className={s.content}>
      <button className={s.toggle} aria-expanded={abierto} aria-controls="catalog-filters" onClick={() => setAbierto(!abierto)}>
        {abierto ? <FiX /> : <FiSliders />} {abierto ? 'Ocultar filtros' : 'Filtros'} {activos > 0 && '(' + activos + ')'}
      </button>
      <FiltrosSidebar abierto={abierto} grupos={secciones} activos={activos} limpiar={limpiar}
        alternar={alternar} rango={rango} precio={precio ?? rango}
        onPrecioChange={p => { setPrecio(p[0] === rango[0] && p[1] === rango[1] ? null : p); setPagina(1); }} />
      <div className={s.results}>
        <div className={s.tools}>
          <p aria-live="polite">{variantes.isLoading ? 'Buscando…' : filtrados.length + (filtrados.length === 1 ? ' producto' : ' productos')}</p>
          <label><LuArrowUpDown /><select aria-label="Ordenar productos" value={orden} onChange={e => { setOrden(e.target.value); setPagina(1); }}>
            <option value="">Ordenar por</option><option value="asc">Menor precio</option>
            <option value="desc">Mayor precio</option><option value="nombre">Nombre A–Z</option>
          </select></label>
        </div>
        <div className={s.chips}>
          {secciones.flatMap(g => g.items.filter(item => item.seleccionado).map(item =>
            <button key={g.key + item.id} onClick={() => alternar(g.key, item.id)}>{item.nombre}<FiX /></button>))}
          {precio && <button onClick={() => {setPrecio(null); setPagina(1);}}>Precio<FiX /></button>}
        </div>
        <ProductGrid productos={filtrados.slice((actual - 1) * pageSize, actual * pageSize)}
          variantes={indexadas} visibles={visibles} cargando={variantes.isLoading}
          mensaje={variantes.isError ? 'No pudimos cargar los productos.' : 'No hay productos que coincidan con tu búsqueda y filtros.'} />
        {paginas > 1 && <nav className={s.pagination} aria-label="Paginación del catálogo">
          <button aria-label="Página anterior" disabled={actual === 1} onClick={() => avanzar(actual - 1)}><FiChevronLeft /></button>
          Página {actual} de {paginas}
          <button aria-label="Página siguiente" disabled={actual === paginas} onClick={() => avanzar(actual + 1)}><FiChevronRight /></button>
        </nav>}
      </div>
    </div>
  </main>;
}
