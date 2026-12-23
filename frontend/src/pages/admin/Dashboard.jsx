import { useEffect, useRef, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LuPanelLeft, LuX } from 'react-icons/lu';
import NavbarAdmin from '../../components/admin/ui/NavbarAdmin';
import { useAuth } from '../../context/AuthContext';
import styles from './styles/dashboard.module.css';

const movil = window.matchMedia('(max-width: 768px)');

export default function Dashboard() {
  const [isMobile, setIsMobile] = useState(movil.matches);
  const menu = useRef(null);
  const { role } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const actualizar = e => setIsMobile(e.matches);
    movil.addEventListener('change', actualizar);
    return () => movil.removeEventListener('change', actualizar);
  }, []);

  useEffect(() => { menu.current?.close(); }, [pathname]);

  if (pathname.replace(/\/$/, '') === '/dashboard' && role === 'VENDEDOR') {
    return <Navigate to="pedidos" replace />;
  }

  return (
    <div className={styles.adminLayout}>
      {isMobile ? <>
        <button className={styles.toggleButton} onClick={() => menu.current.showModal()} aria-haspopup="dialog">
          <LuPanelLeft aria-hidden="true" /> Menú del panel
        </button>
        <dialog ref={menu} className={styles.drawer} aria-label="Menú del panel"
          onClick={e => { if (e.target === e.currentTarget) menu.current.close(); }}>
          <div className={styles.bar}>
            Menú del panel
            <button type="button" aria-label="Cerrar menú" onClick={() => menu.current.close()}><LuX /></button>
          </div>
          <NavbarAdmin onClose={() => menu.current.close()} />
        </dialog>
      </> : <aside className={styles.rail}><NavbarAdmin /></aside>}
      <div className={styles.adminContent}><Outlet /></div>
    </div>
  );
}
