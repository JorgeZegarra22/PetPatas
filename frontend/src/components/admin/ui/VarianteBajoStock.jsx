import { Link } from 'react-router-dom';
import { LuArrowRight, LuCircleCheck, LuPackageSearch, LuTriangleAlert } from 'react-icons/lu';
import IconoProducto from '../../shared/IconoProducto';
import s from '../../../pages/admin/styles/Panel.module.css';

import Mascota from '../../shared/Mascota';

function EstadoStock({ variantes }) {
  const alerta = variantes.length > 0;
  const agotadas = variantes.filter(v => v.stockUtil === 0).length;
  const Icono = alerta ? LuTriangleAlert : LuCircleCheck;
  return <div className={s.ok} data-alerta={alerta} role="status">
    <Icono aria-hidden="true" />
    <div>
      <strong>{alerta ? '¡Hora de reponer!' : '¡Todo en orden!'}</strong>
      <p>{alerta
        ? `Con pocas unidades: ${variantes.length - agotadas} · Sin stock: ${agotadas}`
        : 'No hay productos con stock bajo.'}</p>
    </div>
    <Mascota className={s.pet} key={String(alerta)} alerta={alerta} />
  </div>;
}

export default function VarianteBajoStock({ consulta }) {
  const { data, isPending, isError, refetch } = consulta;
  return <section className={s.card}>
    <div className={s.between}>
      <h2><LuPackageSearch />Productos con stock bajo</h2>
      <Link className={s.link} to="/dashboard/lotes">Ver lotes <LuArrowRight /></Link>
    </div>
    {isPending ? <p role="status">Consultando existencias…</p>
      : isError ? <p className={s.error} role="alert">No se pudo consultar el stock. <button onClick={() => refetch()}>Reintentar</button></p>
      : <EstadoStock variantes={data} />}
    {!isPending && !isError && data.length > 0 && <div className={s.stockList}>{data.map(v =>
        <details key={v.varianteId}>
          <summary><div className={s.product}><IconoProducto nombre={v.nombre} />
            <div><strong>{v.nombre}</strong><small>Variante #{v.varianteId} · Mínimo {v.stockMinimo}</small></div>
          </div>
          <span className={s.warning} data-agotado={v.stockUtil === 0}>
            <LuTriangleAlert aria-hidden="true" />
            {v.sinLotes ? 'Sin lotes' : v.stockUtil === 0 ? 'Agotado'
              : v.stockUtil === 1 ? '1 disponible' : v.stockUtil + ' disponibles'}
          </span>
          </summary>
          <dl className={s.facts}>
            <div><dt>Stock útil</dt><dd>{v.stockUtil}</dd></div>
            <div><dt>Vencido</dt><dd>{v.stockVencido}</dd></div>
            <div><dt>Faltan para el mínimo</dt><dd>{Math.max(0, v.stockMinimo - v.stockUtil)}</dd></div>
            <div><dt>Demanda recurrente</dt><dd>{v.cantidadRecurrenteSugerida || 'Sin estimación'}</dd></div>
            <div><dt>Próxima compra</dt><dd>{v.fechaProximaRecompra || 'Sin fecha'}</dd></div>
          </dl>
          {!!v.usuariosFrecuentes?.length && <div className={s.scroll}>
            <table><caption>Clientes frecuentes</caption>
              <thead><tr><th>Cliente</th><th>Promedio</th><th>Última compra</th><th>Próxima compra</th></tr></thead>
              <tbody>{v.usuariosFrecuentes.map(u => <tr key={u.usuarioId}>
                <th scope="row">{u.nombreUsuario}</th><td>{u.cantidadPromedio}</td>
                <td>{u.fechaUltimaCompra}</td><td>{u.fechaProximaRecompra || 'Sin fecha'}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        </details>)}</div>}
  </section>;
}
