import { axisCopy, axisTheme } from './AxisExplorer.jsx';
import { useMemo, useState } from 'react';
import { normalize, displayValue, observedState, deltaValue, signed, downloadCSV, movement } from '../lib/indicators.mjs';

export default function DataTable({ indicators, axes, axis, onSelectIndicator }) {
  const [query, setQuery] = useState('');
  const [axisFilter, setAxisFilter] = useState('all');
  const [year, setYear] = useState('all');
  const [change, setChange] = useState('all');
  const [sort, setSort] = useState({ key: 'id', direction: 1 });
  const years = [...new Set(indicators.map(d => d.year))].sort((a, b) => b - a);
  const rows = useMemo(() => indicators.filter(d =>
    normalize(`${d.name} ${d.id}`).includes(normalize(query))
    && (axis || axisFilter === 'all' || String(d.axis) === axisFilter)
    && (year === 'all' || String(d.year) === year)
    && (change === 'all' || observedState(d) === change)
  ).sort((a, b) => String(a[sort.key]).localeCompare(String(b[sort.key]), 'es', { numeric: true }) * sort.direction), [indicators, query, axis, axisFilter, year, change, sort]);

  function order(key) { setSort(previous => ({ key, direction: previous.key === key ? -previous.direction : 1 })); }
  const theme = axis ? axisTheme(axis.id) : { '--axis-color': '#00b8a3', '--axis-ink': '#121c24', '--axis-light': '#00b8a3', '--axis-tint': '#e5f7f4' };
  const csvName = axis ? `eje-${axis.id}-indicadores.csv` : 'indicadores-pmd-2050.csv';
  const scopeLabel = axis ? axis.name : axisFilter === 'all' ? 'Todos los ejes · Plan León 2050' : axes.find(a => String(a.id) === axisFilter)?.name;

  return <section className="table-section" style={theme} id="datos" aria-labelledby="data-title">
    <div className="section-intro" data-reveal><div><h2 id="data-title" tabIndex="-1">Datos abiertos.</h2></div><button className="solid-button" disabled={!rows.length} onClick={() => downloadCSV(rows, axes, csvName)}>Descargar CSV <span>↓</span></button></div>
    <div className="table-controls">
      <label><span className="micro">{axis ? 'BUSCAR EN EL EJE' : 'BUSCAR INDICADOR'}</span><input type="search" placeholder="Nombre o clave del indicador" value={query} onChange={event => setQuery(event.target.value)}/></label>
      {!axis && <label><span className="micro">EJE ESTRATÉGICO</span><select value={axisFilter} onChange={event => setAxisFilter(event.target.value)}><option value="all">Todos los ejes</option>{axes.map(a => <option key={a.id} value={String(a.id)}>0{a.id} · {axisCopy[a.id].title}</option>)}</select></label>}
      <label><span className="micro">ÚLTIMO AÑO DISPONIBLE</span><select value={year} onChange={event => setYear(event.target.value)}><option value="all">Todos los años</option>{years.map(year => <option key={year}>{year}</option>)}</select></label>
      <label><span className="micro">CAMBIO OBSERVADO</span><select value={change} onChange={event => setChange(event.target.value)}><option value="all">Todos</option><option value="favorable">En sentido favorable</option><option value="unfavorable">En sentido contrario</option><option value="same">Sin cambio</option></select></label>
    </div>
    <div className="table-caption micro"><span>{scopeLabel}</span><span role="status">{rows.length} INDICADORES</span></div>
    <p className="table-mobile-hint">Desliza la tabla para consultar todas las columnas →</p>
    <div className="table-scroll" role="region" aria-label="Tabla de indicadores, desplazable horizontalmente" tabIndex="0">
      <table>
        <caption className="sr-only">Valores publicados de los indicadores de {scopeLabel}</caption>
        <thead><tr><th scope="col" aria-sort={sort.key === 'id' ? sort.direction === 1 ? 'ascending' : 'descending' : 'none'}><button onClick={() => order('id')}>CLAVE ↕</button></th><th scope="col" aria-sort={sort.key === 'name' ? sort.direction === 1 ? 'ascending' : 'descending' : 'none'}><button onClick={() => order('name')}>INDICADOR ↕</button></th><th scope="col">LÍNEA BASE</th><th scope="col">ÚLTIMO DATO</th><th scope="col">META 2030</th><th scope="col">CAMBIO</th><th scope="col">UNIDAD</th></tr></thead>
        <tbody>{rows.map(d => <tr key={d.id}><td>{d.id}</td><th scope="row"><button className="table-indicator" onClick={() => onSelectIndicator(d.id)}>{d.name} <span>↗</span></button></th><td>{displayValue(d.base, d)}<small>{d.baseYear}</small></td><td>{displayValue(d.value, d)}<small>{d.year}</small></td><td>{displayValue(d.target2030, d)}</td><td className={observedState(d)}><span className="table-change-arrow" aria-label={movement(d).label}>{movement(d).arrow}</span> {signed(deltaValue(d))}<small>{d.percent ? 'puntos porcentuales' : d.unit}</small></td><td>{d.unit}</td></tr>)}</tbody>
      </table>
      {!rows.length && <div className="no-results"><h3>No hay resultados para estos filtros.</h3><button className="text-button" onClick={() => { setQuery(''); setAxisFilter('all'); setYear('all'); setChange('all'); }}>Restablecer consulta ↗</button></div>}
    </div>
  </section>;
}
