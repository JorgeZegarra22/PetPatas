import { Link, useMatch } from 'react-router-dom';
import { FiArrowUp, FiUser } from 'react-icons/fi';
import { LuBone, LuPawPrint, LuHeartPulse } from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/petpatas-logo.png';
import Mascota from './Mascota';
import s from './styles/StoreFooter.module.css';

function arriba() {
  window.scrollTo(0, 0);
  document.querySelector('header a')?.focus({ preventScroll: true });
}

function Grupo({ titulo, icono, enlaces }) {
  return <nav aria-label={titulo}>
    <h2>{icono}{titulo}</h2>
    {enlaces.map(([texto, ruta]) => <Link key={ruta} to={ruta} onClick={arriba}>{texto}</Link>)}
  </nav>;
}

export default function StoreFooter() {
  const home = useMatch("/");
  const { isLoggedIn } = useAuth();
  return <footer className={s.footer}>
    <div className={s.inner}>
      <div className={s.brand}>
        <Link to="/" onClick={arriba}><img src={logo} alt="PetPatas" width="738" height="271" /></Link>
        <p>Ellos te dan todo.<br/>Devuélveles lo mejor.</p>
      </div>
      <Grupo titulo="Tienda" icono={<LuBone />} enlaces={[
        ['Todos los productos','/productos'], ['Mi carrito','/carrito'], ['Ofertas','/productos?vista=ofertas'],
      ]} />
      <Grupo titulo="Cuidado" icono={<LuHeartPulse />} enlaces={[
        ['Servicios','/servicios'], ['Alimentos','/productos?vista=alimentos'],
        ['Juguetes','/productos?vista=juguetes'], ['Accesorios','/productos?vista=accesorios'],
      ]} />
      <Grupo titulo="Mi cuenta" icono={<FiUser />} enlaces={isLoggedIn ? [
        ['Mis mascotas','/mascotas'], ['Mis pedidos','/pedido'], ['Favoritos','/favoritos'], ['Mi perfil','/perfil'],
      ] : [['Iniciar sesión','/login'], ['Crear cuenta','/registro']]} />
    </div>
    <div className={s.base}>
      <div>
        <small><LuPawPrint />© {new Date().getFullYear()} PetPatas</small>
        {!home && <Mascota className={s.pet} />}
        <button type="button" onClick={arriba}>Volver arriba <FiArrowUp /></button>
      </div>
    </div>
  </footer>;
}
