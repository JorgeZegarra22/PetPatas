import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createElement, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiBell, FiHeart, FiMenu, FiSearch, FiShoppingCart, FiX, FiGrid, FiTag, FiShoppingBag, FiUser } from 'react-icons/fi';
import { LuPawPrint, LuScissors } from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';
import { useCarrito } from '../../context/CarritoContext';
import { ROLES_VENTAS } from '../../routes/dashboardAccess';
import { fetchVariantes } from '../../services/api';
import { indexarVariantes } from '../../services/catalogo';
import UserAvatar from './UserAvatar/UserAvatar';
import logo from '../../assets/petpatas-logo.png';
import s from './styles/Header.module.css';

const links = [
  ['Inicio', '/', LuPawPrint],
  ['Productos', '/productos', FiShoppingBag],
  ['Servicios', '/servicios', LuScissors],
  ['Ofertas', '/productos?vista=ofertas', FiTag],
];

function Buscador({ initial, focusSearch }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const q = value.trim().toLowerCase();
  const { data } = useQuery({ queryKey: ['variantes'], queryFn: fetchVariantes, enabled: open && q.length > 1 });
  const matches = open && q.length > 1 ? Array.from(indexarVariantes(data).values(), items => items[0].producto)
    .filter(p => p.nombre.toLowerCase().includes(q)).slice(0, 5) : [];

  return <form className={s.search} role="search"
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
    onSubmit={e => { e.preventDefault(); setOpen(false); window.scrollTo(0, 0); navigate(q ? '/productos?q=' + encodeURIComponent(value.trim()) : '/productos'); }}>
    <input autoFocus={focusSearch} type="search" aria-label="Buscar productos" placeholder="Busca alimentos, juguetes y más…"
      value={value} onFocus={() => setOpen(true)} onChange={e => { setValue(e.target.value); setOpen(true); if (initial && !e.target.value) navigate('/productos', { replace:true, state:{focusSearch:true} }); }} />
    <button aria-label="Buscar"><FiSearch /></button>
    {matches.length > 0 && <div className={s.suggestions}>{matches.map(p =>
      <Link key={p.productoId} to={'/producto/' + p.productoId}>{p.nombre}</Link>)}</div>}
  </form>;
}

export default function Header() {
  const { isLoggedIn, role } = useAuth() ?? {};
  const { carrito } = useCarrito();
  const count = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const [open, setOpen] = useState(false);
  const { pathname, search, key, state } = useLocation();
  const params = new URLSearchParams(search);
  const active = pathname.startsWith('/producto/') || pathname === '/productos'
    ? params.get('vista') === 'ofertas' ? 'Ofertas'
      : 'Productos'
    : pathname.startsWith('/servicio') ? 'Servicios' : pathname === '/' ? 'Inicio' : '';
  const dashboard = pathname.startsWith('/dashboard');
  const staff = isLoggedIn && ROLES_VENTAS.includes(role);

  return <header className={s.header} data-dashboard={dashboard} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
    <div className={s.row}>
      <Link to="/" onClick={() => setOpen(false)}><img className={s.logo} src={logo} alt="PetPatas" width="738" height="271" /></Link>
      {!dashboard && <Buscador key={key} focusSearch={state?.focusSearch} initial={pathname === '/productos' ? params.get('q') || '' : ''} />}
      <div className={s.actions} onClick={() => setOpen(false)}>
        {isLoggedIn && <Link to="/notificacion" aria-label="Notificaciones"><FiBell /></Link>}
        <Link to={isLoggedIn ? '/favoritos' : '/login'} aria-label="Favoritos"><FiHeart /></Link>
        <Link className={s.cart} to="/carrito" aria-label={'Mi carrito (' + count + ')'}><FiShoppingCart /><b>{count}</b></Link>
        {isLoggedIn ? <UserAvatar /> : <Link className={s.login} to="/login"><FiUser aria-hidden="true" />Iniciar sesión</Link>}
        {!isLoggedIn && <Link className={s.register} to="/registro">Registro</Link>}
      </div>
      <button type="button" className={s.burger} aria-label="Menú de navegación" aria-controls="encabezado-menu"
        aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button>
    </div>
    <nav id="encabezado-menu" aria-label="Principal" className={s.nav} data-open={open} onClick={() => setOpen(false)}>
      <div>{links.map(([label, to, Icon]) =>
        <Link key={label} to={to} aria-current={label === active ? 'page' : undefined}>{createElement(Icon, { 'aria-hidden': true })}{label}</Link>)}
        {staff && <Link className={s.admin} aria-current={dashboard ? "page" : undefined} to="/dashboard"><FiGrid />Dashboard</Link>}
        {!isLoggedIn && <Link className={s.mobileRegister} to="/registro">Registro</Link>}
      </div>
    </nav>
  </header>;
}
