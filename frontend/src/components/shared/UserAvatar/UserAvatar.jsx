import { createElement, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiChevronDown, FiClock, FiHeart, FiLogOut, FiShoppingCart, FiTruck, FiUser } from 'react-icons/fi';
import { LuPawPrint } from 'react-icons/lu';
import { useAuth } from '../../../context/AuthContext';
import s from './UserAvatar.module.css';

const items = [
  ['/perfil', 'Mi perfil', FiUser],
  ['/mascotas', 'Mis mascotas', LuPawPrint],
  ['/pedido', 'Mis pedidos', FiTruck],
  ['/carrito', 'Mi carrito', FiShoppingCart],
  ['/favoritos', 'Mis favoritos', FiHeart],
  ['/historial', 'Historial', FiClock],
];

export default function UserAvatar() {
  const { nombre, imagenPerfil, logout } = useAuth();
  const name = nombre?.trim() || 'Mi cuenta';
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const { key } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [key]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return <div ref={root} className={s.account}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); trigger.current.focus(); } }}>
    <button ref={trigger} type="button" className={s.trigger} aria-expanded={open}
      aria-label="Mi cuenta" aria-controls={open ? 'perfil-menu' : undefined} onClick={() => setOpen(!open)}>
      {imagenPerfil?.trim() ? <img src={imagenPerfil} alt="" /> : <span>{name[0].toUpperCase()}</span>}
      <b>Mi cuenta</b><FiChevronDown />
    </button>
    {open && <div className={s.menu} id="perfil-menu">
      <strong><LuPawPrint />{name}</strong>
      {items.map(([path,label,icon]) => <Link key={path} to={path} onClick={() => setOpen(false)}>
        {createElement(icon, { 'aria-hidden': true })}{label}
      </Link>)}
      <div className={s.exit}>
        <button type="button" onClick={() => { setOpen(false); logout(); }}><FiLogOut />Cerrar sesión</button>
      </div>
    </div>}
  </div>;
}
