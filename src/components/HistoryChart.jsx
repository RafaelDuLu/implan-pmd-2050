import { useEffect, useId, useRef, useState } from 'react';
import histories from '../../assets/histories.json';
import { displayValue, number, chartObservations } from '../lib/indicators.mjs';
import { paceChartPoints } from '../lib/pace-scenario.mjs';
import { useChartMotion } from '../hooks/useChartMotion.js';

/** Generate 4–5 clean, human-readable Y-axis ticks while preserving full data bounds. */
function niceAxis(bottom, top, percent) {
  const factor = percent ? 100 : 1;
  const dBottom = bottom * factor, dTop = top * factor;
  const rawSpan = Math.max(dTop - dBottom, Math.abs(dTop) * .08, .01);
  let min = dBottom - rawSpan * .16;
  let max = dTop + rawSpan * .22;
  if (dBottom >= 0 && min < 0) min = 0;
  if (percent && dTop <= 100 && max > 100) max = 100;
  const roughStep = (max - min) / 4;
  const pow = 10 ** Math.floor(Math.log10(roughStep));
  const frac = roughStep / pow;
  const mult = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
  const step = mult * pow;
  let tMin = Math.floor(min / step) * step;
  let tMax = Math.ceil(max / step) * step;
  if (dBottom >= 0 && tMin < 0) tMin = 0;
  if (percent && dTop <= 100 && tMax > 100) tMax = 100;
  const ticks = [];
  for (let v = tMin; v <= tMax + step * 1e-6; v += step) {
    ticks.push(Number(v.toFixed(6)) / factor);
  }
  if (ticks.length < 3) return { low: min / factor, high: max / factor, ticks: [min / factor, (min + max) / 2 / factor, max / factor], step };
  return { low: ticks[0], high: ticks[ticks.length - 1], ticks, step };
}

/** Presentation only: the approved observations, scale and scenario stay intact. */
export default function HistoryChart({ indicator: d, projected }) {
  const uid = useId(), ref = useRef(null), canvas = useRef(null);
  const [size, setSize] = useState({ width: 740, height: 340 });
  const compact = size.width < 500;
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize(previous => Math.abs(previous.width - width) < 1 && Math.abs(previous.height - height) < 1 ? previous : { width, height });
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  const observations = chartObservations(d, histories.series[d.id]);
  const first = observations[0], last = observations.at(-1), factor = d.percent ? 100 : 1;
  const showScenario = projected.state !== 'unavailable' && d.year < 2030;
  const scenarioPoints = paceChartPoints(d, projected);

  const width = size.width, height = size.height;
  const left = compact ? 54 : 74, right = width - (compact ? 22 : 34);
  const plotTop = compact ? 42 : 46;
  const baseline = height - 34, plotBottom = baseline - 8, plotHeight = Math.max(80, plotBottom - plotTop);

  // Lock Y-axis domain to published observations + target so the axis never shifts while adjusting pace.
  const values = [...observations.map(p => p.value), d.target2030];
  const { low, high, ticks: yTicks, step } = niceAxis(Math.min(...values), Math.max(...values), d.percent);

  const x = year => left + (year - first.year) / Math.max(1, 2030 - first.year) * (right - left);
  const y = value => plotBottom - (value - low) / Math.max(1e-9, high - low) * plotHeight;

  const path = observations.map((p, i) => `${i ? 'L' : 'M'}${x(p.year)},${y(p.value)}`).join(' ');
  const scenarioPath = scenarioPoints.map((p, i) => `${i ? 'L' : 'M'}${x(p.year)},${y(p.value)}`).join(' ');
  const decimals = step >= 1 ? 0 : step >= .1 ? 1 : 2;
  const formatAxis = value => Math.abs(value * factor) >= 10000
    ? new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 1 }).format(value * factor)
    : number(value * factor, decimals);
  const xTicks = [...new Set([first.year, last.year, 2030])];

  // Direct labels with automatic vertical placement to avoid collisions or clipping.
  const targetY = y(d.target2030);
  const targetText = `${compact ? 'Meta' : 'Meta 2030'} · ${displayValue(d.target2030, d)}`;
  const targetPillW = Math.max(86, targetText.length * (compact ? 6.6 : 7.1) + 18);
  const targetLabelBelow = targetY < plotTop + 28;
  const targetPillY = targetLabelBelow ? targetY + 7 : targetY - 27;

  const firstX = x(first.year), firstY = y(first.value);
  const lastX = x(last.year), lastY = y(last.value);
  const firstLabelBelow = firstY < plotTop + 26 || (Math.abs(firstY - targetY) < 26 && !targetLabelBelow);
  const lastLabelBelow = lastY < plotTop + 26 || (Math.abs(lastY - targetY) < 24 && lastY >= targetY);

  const end = scenarioPoints.at(-1) || { year: 2030, value: d.value };
  const middle = scenarioPoints.length === 3 ? scenarioPoints[1] : end;
  const endY = y(end.value);
  const endBubbleBelow = endY < plotTop + 46;
  const endLabelY = endBubbleBelow ? endY + 18 : endY - 18;
  const endText = displayValue(end.value, d);
  const bubbleWidth = Math.max(70, endText.length * 8.6 + 26);
  const bubblePath = endBubbleBelow
    ? `M${-bubbleWidth + 12},8H-6L0,0L6,8H4Q12,8 12,16V30Q12,38 4,38H${-bubbleWidth + 20}Q${-bubbleWidth + 12},38 ${-bubbleWidth + 12},30V16Q${-bubbleWidth + 12},8 ${-bubbleWidth + 20},8Z`
    : `M${-bubbleWidth + 12},-30H4Q12,-30 12,-22V-8Q12,0 4,0H6L0,8L-6,0H${-bubbleWidth + 20}Q${-bubbleWidth + 12},0 ${-bubbleWidth + 12},-8V-22Q${-bubbleWidth + 12},-30 ${-bubbleWidth + 20},-30Z`;

  const hasGap = showScenario && projected.state === 'at-risk' && Math.abs(endY - targetY) > 12;
  const onTrack = projected.state === 'on-track';
  const crossingYear = projected.capped && projected.reachedAt ? Math.ceil(projected.reachedAt - 1e-9) : null;
  const showCrossing = showScenario && crossingYear !== null && crossingYear < 2030 && (right - x(projected.reachedAt)) > 36;
  const crossingYearText = showCrossing ? `${compact ? '' : 'Llega en '}${crossingYear}` : '';
  const crossingBadgeW = Math.max(44, crossingYearText.length * 6.8 + 16);
  // Always place the crossing badge on the opposite vertical side of the 2030 value bubble to prevent overlap.
  const crossingBelow = !endBubbleBelow || targetY < plotTop + 34;

  const motion = useChartMotion([lastX, lastY, x(middle.year), y(middle.value), x(end.year), endY, endLabelY, targetY], baseline);

  return <div className="history-chart clean-chart editorial-chart" ref={ref} data-compact={compact} data-state={projected.state} style={{ '--chart-accent': '#23ded0' }}>
    <div className="clean-chart-heading"><h4>Evolución hacia la meta</h4><span>{d.percent ? '%' : d.unit}</span></div>
    <div className="history-canvas" ref={canvas}><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${uid}-title ${uid}-description`}>
      <title id={`${uid}-title`}>{d.name}</title>
      <desc id={`${uid}-description`}>Base {d.baseYear}: {displayValue(d.base, d)}. Último dato {d.year}: {displayValue(d.value, d)}. Meta 2030: {displayValue(d.target2030, d)}. {showScenario ? `Escenario simulado a 2030: ${displayValue(projected.value, d)}; no es un dato observado ni un pronóstico oficial.${projected.capped ? ' El escenario alcanza la meta y la mantiene hasta 2030.' : projected.maintained ? ' Se conserva el resultado ya alcanzado.' : ''}` : 'La continuación a 2030 no es interpretable dentro de la escala y no se representa.'} Las líneas entre observaciones son guías visuales; no añaden datos para años sin observación.</desc>
      <defs>
        <linearGradient id={`${uid}-history-fill`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#35dfd6" stopOpacity=".24"/><stop offset="100%" stopColor="#091b24" stopOpacity="0"/></linearGradient>
        <linearGradient id={`${uid}-scenario-fill`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#90c8e8" stopOpacity=".22"/><stop offset="100%" stopColor="#091b24" stopOpacity=".02"/></linearGradient>
      </defs>

      {showScenario && <rect className="chart-sim-zone" x={lastX} y={plotTop} width={Math.max(0, right - lastX)} height={baseline - plotTop}/>}

      {yTicks.map(value => {
        const yy = y(value);
        return <g key={value}><line className="chart-grid" x1={left} x2={right} y1={yy} y2={yy}/><text className="chart-axis-label" x={left - 10} y={yy + 4} textAnchor="end">{formatAxis(value)}</text></g>;
      })}

      <path className="chart-frame-axis" d={`M${left - 5},${plotTop}V${baseline}H${right + 8}`}/>
      {showScenario && <line className="chart-split-line" x1={lastX} x2={lastX} y1={plotTop} y2={baseline}/>}

      {lastX - left > (compact ? 70 : 102) && <text className="chart-zone-label" x={(left + lastX) / 2} y={plotTop - 12} textAnchor="middle">OBSERVADO</text>}
      {showScenario && right - lastX > (compact ? 64 : 106) && <text className="chart-zone-label chart-zone-sim" x={(lastX + right) / 2} y={plotTop - 12} textAnchor="middle">{compact ? 'SIMULADO' : 'ESCENARIO SIMULADO'}</text>}

      <line className="chart-target" x1={left} x2={right} y1={targetY} y2={targetY}/>
      <g className="chart-target-pill" transform={`translate(${left + 6} ${targetPillY})`}>
        <rect width={targetPillW} height="20" rx="4"/>
        <text x="9" y="13.5">{targetText}</text>
      </g>

      <path className="chart-history-area" fill={`url(#${uid}-history-fill)`} d={`${path}L${lastX},${baseline}L${firstX},${baseline}Z`}/>
      <path className="chart-observed-line" pathLength="1" d={path}/>

      {showScenario && <g ref={motion} className="chart-scenario-motion">
        <path className="chart-scenario-area" fill={`url(#${uid}-scenario-fill)`} d={`${scenarioPath}L${right},${baseline}L${lastX},${baseline}Z`}/>
        <line className="chart-gap-line" x1={right} x2={right} y1={endY} y2={targetY} visibility={hasGap ? 'visible' : 'hidden'}/>
        <path className="chart-scenario-line" d={scenarioPath}/>
        {showCrossing && <g className="chart-crossing-node" transform={`translate(${x(projected.reachedAt)} ${targetY})`}>
          <circle r="4.5"/>
          <g transform={`translate(0 ${crossingBelow ? 22 : -14})`}>
            <rect x={-crossingBadgeW / 2} y="-12" width={crossingBadgeW} height="18" rx="4"/>
            <text y="0.5" textAnchor="middle">{crossingYearText}</text>
          </g>
        </g>}
        <g className="chart-end-node" data-ontrack={onTrack} transform={`translate(${x(2030)} ${endY})`}><circle className="chart-end-ring" r="7.5"/><circle className="chart-end-core" r="3"/></g>
        <g className="chart-end-label" data-ontrack={onTrack} transform={`translate(${right} ${endLabelY})`}>
          <path className="chart-value-bubble" d={bubblePath}/>
          <text x={-bubbleWidth / 2 + 12} y={endBubbleBelow ? 27 : -11} textAnchor="middle">{endText}</text>
        </g>
      </g>}

      <g className="chart-observed-marks">
        {observations.map(p => <circle key={p.year} className="clean-observed-dot" cx={x(p.year)} cy={y(p.value)} r={p.year === last.year ? 4.5 : 3.5}/>)}
        <text className="chart-point-label" x={firstX + 6} y={firstLabelBelow ? firstY + 18 : firstY - 10} textAnchor="start">{displayValue(first.value, d)}</text>
        {last.year !== first.year && <text className="chart-point-label chart-point-latest" x={lastX} y={lastLabelBelow ? lastY + 18 : lastY - 11} textAnchor="middle">{displayValue(last.value, d)}</text>}
      </g>

      {xTicks.map((year, i) => <g key={year}><line className="chart-year-tick" x1={x(year)} x2={x(year)} y1={baseline} y2={baseline + 5}/><text className="chart-year" x={x(year)} y={baseline + 22} textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}>{year}</text></g>)}
    </svg></div>
    <div className="reference-chart-legend"><span><i/>Datos disponibles</span>{showScenario && <span><i/>Escenario simulado</span>}<span><i/>Meta 2030</span></div>
    {!showScenario && <p className="chart-unavailable" role="status">{projected.reason || 'La continuación a 2030 no es evaluable.'}</p>}
  </div>;
}
