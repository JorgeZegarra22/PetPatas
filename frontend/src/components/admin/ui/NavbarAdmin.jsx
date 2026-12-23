import { useEffect, useId, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LuTicketPercent, LuBadgeCheck, LuBike, LuBone, LuCat, LuChevronDown, LuClipboardList, LuDog,
  LuLayoutDashboard, LuListTree, LuPackageCheck, LuPalette, LuPawPrint, LuReceiptText,
  LuRuler, LuScissors, LuShoppingCart, LuSlidersHorizontal, LuTag, LuTags,
  LuTruck, LuUsers, LuWeight,
} from 'react-icons/lu';
import { useAuth } from '../../../context/AuthContext';
import s from './styles/NavbarAdmin.module.css';

const secciones = [
  { titulo: 'Gestión', enlaces: [
    { ruta: '', nombre: 'Panel', icono: LuLayoutDashboard },
    { ruta: 'pedidos', nombre: 'Pedidos', icono: LuClipboardList, ventas: true },
    { ruta: 'cupones', nombre: 'Cupones', icono: LuTicketPercent },
    { ruta: 'usuarios', nombre: 'Usuarios', icono: LuUsers, ventas: true },
  ] },
  { titulo: 'Logística', enlaces: [
    { ruta: 'almacen', nombre: 'Envíos', icono: LuTruck, ventas: true },
    { ruta: 'delivery', nombre: 'Reparto', icono: LuBike, ventas: true },
    { nombre: 'Compras', icono: LuShoppingCart, hijos: [
      { ruta: 'compras', nombre: 'Compras', icono: LuReceiptText },
      { ruta: 'lotes', nombre: 'Lotes', icono: LuPackageCheck },
    ] },
  ] },
  { titulo: 'Catálogo', enlaces: [
    { nombre: 'Productos', icono: LuBone, hijos: [
      { ruta: 'productos', nombre: 'Productos', icono: LuPawPrint },
      { ruta: 'categorias', nombre: 'Categorías', icono: LuListTree },
      { ruta: 'especies', nombre: 'Especies', icono: LuCat },
      { ruta: 'marcas', nombre: 'Marcas', icono: LuBadgeCheck },
      { ruta: 'etiquetas', nombre: 'Etiquetas', icono: LuTags },
    ] },
    { nombre: 'Variantes', icono: LuSlidersHorizontal, hijos: [
      { ruta: 'variantes', nombre: 'Variantes', icono: LuTag },
      { ruta: 'tallas', nombre: 'Tallas', icono: LuRuler },
      { ruta: 'colores', nombre: 'Colores', icono: LuPalette },
      { ruta: 'pesos', nombre: 'Pesos', icono: LuWeight },
    ] },
    { ruta: 'servicios', nombre: 'Servicios', icono: LuScissors },
    { ruta: 'razas', nombre: 'Razas', icono: LuDog },
  ] },
];

const destino = ruta => ruta ? '/dashboard/' + ruta : '/dashboard';

function Enlace({ item, onClose }) {
  const { ruta, nombre } = item;
  return <NavLink end to={destino(ruta)} onClick={onClose} className={s.row}>
    <item.icono aria-hidden="true" />{nombre}
  </NavLink>;
}

function Grupo({ item, onClose }) {
  const { nombre, hijos } = item;
  const id = useId();
  const { pathname } = useLocation();
  const activo = hijos.some(hijo => destino(hijo.ruta) === pathname);
  const [abierto, setAbierto] = useState(activo);
  useEffect(() => {
    if (activo) setAbierto(true);
  }, [activo, pathname]);

  return <div className={activo ? s.currentGroup : undefined}>
    <button className={s.row} type="button" aria-expanded={abierto} aria-controls={id}
      onClick={() => setAbierto(valor => !valor)}>
      <item.icono aria-hidden="true" />{nombre}<LuChevronDown className={s.arrow} aria-hidden="true" />
    </button>
    <div className={s.children} id={id} hidden={!abierto}>
      {hijos.map(hijo => <Enlace key={hijo.ruta} item={hijo} onClose={onClose} />)}
    </div>
  </div>;
}

export default function NavbarAdmin({ onClose }) {
  const { role } = useAuth();
  return <nav className={s.nav} aria-label="Administración de PetPatas">
    {secciones.map(({ titulo, enlaces }) => {
      const visibles = enlaces.filter(item => role === 'ADMIN' || item.ventas);
      if (!visibles.length) return null;
      return <section key={titulo} className={s.group}>
        <h2>{titulo}</h2>
        {visibles.map(item => item.hijos
          ? <Grupo key={item.nombre} item={item} onClose={onClose} />
          : <Enlace key={item.ruta} item={item} onClose={onClose} />)}
      </section>;
    })}
  </nav>;
}
