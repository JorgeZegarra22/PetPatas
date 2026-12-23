import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LuBanknote, LuBone, LuCalendarDays, LuChevronDown, LuDownload, LuPackageSearch,
  LuPawPrint, LuShoppingBag,
} from 'react-icons/lu';
import VarianteBajoStock from '../../components/admin/ui/VarianteBajoStock';
import ReporteVentas from '../../components/admin/ui/ReporteVentas';
import { fetchReporteVentas, fetchVariantesBajoStock } from '../../services/api';
import { formatearPrecio } from '../../services/precios';
import s from './styles/Panel.module.css';

function fechaLocal(dias = 0) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  return [fecha.getFullYear(), String(fecha.getMonth() + 1).padStart(2, '0'), String(fecha.getDate()).padStart(2, '0')].join('-');
}

function Indicador({ icono, nombre, valor, nota, tono, pendiente }) {
  return <div className={s.metric} data-tone={tono}>
    <div><span>{icono}</span>{nombre}</div>
    {pendiente ? <div className={s.skeleton} aria-label="Cargando" /> : <strong>{valor ?? '—'}</strong>}
    <small>{nota}</small>
    {tono === 'mar' && <LuPawPrint className={s.watermark} aria-hidden="true" />}
  </div>;
}

export default function Panel() {
  const [periodo, setPeriodo] = useState('30');
  const [fechas, setFechas] = useState(() => ({ desde: fechaLocal(29), hasta: fechaLocal() }));
  const [exportando, setExportando] = useState(false);
  const [fallo, setFallo] = useState('');
  const rango = periodo === 'manual' ? fechas : { desde: fechaLocal(Number(periodo) - 1), hasta: fechaLocal() };
  const valido = Boolean(rango.desde && rango.hasta && rango.desde <= rango.hasta);
  const reporte = useQuery({
    queryKey: ['reporte-ventas', rango],
    queryFn: ({ signal }) => fetchReporteVentas(rango, { signal }),
    enabled: valido,
    retry: 1,
  });
  const stock = useQuery({
    queryKey: ['stock-bajo'],
    queryFn: ({ signal }) => fetchVariantesBajoStock(signal),
    refetchInterval: 60000,
    retry: 1,
  });
  const datos = reporte.data;
  const unidades = datos?.ventasPorProducto.reduce((sum, p) => sum + p.cantidadVendida, 0);
  const cargando = valido && reporte.isPending;

  async function exportar() {
    setExportando(true);
    setFallo('');
    try {
      const archivo = await fetchReporteVentas(rango, { excel: true });
      const enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(archivo);
      enlace.download = 'PetPatas-ventas-' + rango.desde + '-' + rango.hasta + '.xlsx';
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
    } catch {
      setFallo('No pudimos descargar el Excel. Vuelve a intentarlo.');
    } finally {
      setExportando(false);
    }
  }

  return <main className={s.panel}>
    <header className={s.head}>
      <h1>Panel general</h1>
      <div className={s.tools}>
        <label className={s.period}>
          <LuCalendarDays aria-hidden="true" />
          <select aria-label="Período del reporte" value={periodo} onChange={e => {
            setFallo('');
            if (e.target.value === 'manual') setFechas(rango);
            setPeriodo(e.target.value);
          }}>
            <option value="1">Hoy</option>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
            <option value="manual">Personalizado</option>
          </select>
          <LuChevronDown aria-hidden="true" />
        </label>
        <button className={s.export} onClick={exportar} disabled={!datos || !valido || exportando}>
          <LuDownload />{exportando ? 'Descargando…' : 'Exportar Excel'}
        </button>
      </div>
    </header>
    {periodo === 'manual' && <div className={s.dates}>
      {['desde', 'hasta'].map(k => <label key={k}>{k === 'desde' ? 'Desde' : 'Hasta'}
        <input type="date" value={fechas[k]} required onChange={e => {
          setFallo('');
          setFechas({ ...fechas, [k]: e.target.value });
        }} />
      </label>)}
    </div>}
    {!valido && <p className={s.error} role="alert">Elige ambas fechas en orden cronológico.</p>}
    {fallo && <p className={s.error} role="alert">{fallo}</p>}
    <div className={s.metrics}>
      <Indicador nombre="Ventas totales" tono="mar" icono={<LuBanknote />} pendiente={cargando}
        valor={datos && formatearPrecio(datos.montoTotal)} nota="Importe del período" />
      <Indicador nombre="Pedidos" tono="coral" icono={<LuShoppingBag />} pendiente={cargando}
        valor={datos?.ventasHoy} nota="Todos los estados" />
      <Indicador nombre="Unidades vendidas" tono="miel" icono={<LuBone />} pendiente={cargando}
        valor={unidades} nota="Productos del período" />
      <Indicador nombre="Stock bajo" tono="menta" icono={<LuPackageSearch />} pendiente={stock.isPending}
        valor={stock.data?.length} nota="Variantes · Ahora" />
    </div>
    {reporte.isError && <p className={s.error} role="alert">No se pudo cargar el reporte. <button onClick={() => reporte.refetch()}>Reintentar</button></p>}
    {cargando && <div role="status" className={s.loading}>Cargando ventas…</div>}
    {datos ? <ReporteVentas datos={datos}><VarianteBajoStock consulta={stock} /></ReporteVentas> : <VarianteBajoStock consulta={stock} />}
  </main>;
}

