import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { LuPackageCheck } from 'react-icons/lu';
import { FiArrowRight } from 'react-icons/fi';
import { registrarCalificacionProducto, editarCalificacionProducto, verificarCalificacionUsuario } from '../../services/clienteApi';
import CalificacionForm from './CalificacionForm';
import s from './styles/CalificacionProductoForm.module.css';

export default function CalificacionProductoForm({ productoId, usuarioId, existente, onSave, onCancelar }) {
  const permiso = useQuery({
    queryKey: ['permiso-resena', usuarioId, productoId],
    queryFn: () => verificarCalificacionUsuario(usuarioId, productoId),
    enabled: !existente,
  });

  if (!existente && permiso.isLoading) return <p role="status">Consultando tu compra…</p>;
  if (!existente && permiso.isError) return <p role="alert">No pudimos comprobar tu compra. <button onClick={() => permiso.refetch()}>Reintentar</button></p>;
  const previa = existente ?? permiso.data?.calificacionExistente;
  if (!previa && !permiso.data?.puedeCalificar) return (
    <div className={s.pending}>
      <LuPackageCheck aria-hidden="true" />
      <h3>Reseñas de compradores</h3>
      <p>Podrás compartir tu opinión cuando tu pedido con este producto figure como entregado o completado.</p>
      <Link to="/pedido">Ver mis pedidos <FiArrowRight /></Link>
    </div>
  );

  function guardarProducto(datos) {
    const payload = { ...datos, productoId };
    return previa ? editarCalificacionProducto(previa.id, payload) : registrarCalificacionProducto(payload);
  }

  return <CalificacionForm usuarioId={usuarioId} existente={previa} guardarProducto={guardarProducto}
    onSave={onSave} onCancelar={onCancelar} />;
}
