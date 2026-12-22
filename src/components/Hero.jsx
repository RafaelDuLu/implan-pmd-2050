import { useEffect } from 'react';
import { useScanner } from '../hooks/useScanner.js';
import LeonMap from './LeonMap.jsx';
import ScannerOverlay from './ScannerOverlay.jsx';
import ImplanLogo from './ImplanLogo.jsx';

export default function Hero({ count, onOpenAxes, onOpenIndicators, onOpenData }) {
  const scanner = useScanner();
  useEffect(() => {
    const surface = scanner.ref.current;
    const title = surface.querySelector('.hero-title-plot');
    const map = surface.querySelector('.leon-map-canvas');
    const future = surface.querySelector('.hero-future');
    const measure = () => {
      const origin = surface.getBoundingClientRect(), plot = title.getBoundingClientRect();
      surface.style.setProperty('--title-x', `${plot.left - origin.left}px`);
      surface.style.setProperty('--title-y', `${plot.top - origin.top}px`);
      const bounds = map.getBoundingClientRect();
      surface.style.setProperty('--map-x', `${bounds.left - origin.left}px`);
      surface.style.setProperty('--map-y', `${bounds.top - origin.top}px`);
      const phrase = future.getBoundingClientRect();
      surface.style.setProperty('--future-x', `${phrase.left - origin.left}px`);
      surface.style.setProperty('--future-y', `${phrase.top - origin.top}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(surface); observer.observe(title); observer.observe(map); observer.observe(future); measure();
    document.fonts.ready.then(() => { if (surface.isConnected) measure(); });
    return () => observer.disconnect();
  }, [scanner.ref]);

  const headline = <><span className="headline-line"><span>Una ciudad.</span></span><span className="headline-line"><span>Todas sus</span></span><span className="headline-line"><span>perspectivas<span className="headline-period">.</span></span></span></>;
  const open = (e, fn) => { if (!fn || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); fn(); };

  return <>
    <header className="site-header site-header-dark">
      <a href="#inicio" className="brand" aria-label="IMPLAN León, inicio"><ImplanLogo/></a>
      <nav className="cover-nav" aria-label="Principal">
        <a href="#directorio" onClick={e => open(e, onOpenAxes)}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1.2"/><rect x="11" y="3" width="6" height="6" rx="1.2"/><rect x="3" y="11" width="6" height="6" rx="1.2"/><rect x="11" y="11" width="6" height="6" rx="1.2"/></svg>
          <span>Los ejes</span>
          <small className="nav-pill-count">07</small>
          <span className="nav-preview" aria-hidden="true">
            <img src="./previews/ejes.jpg" alt="" width="640" height="400" loading="lazy" decoding="async"/>
            <span className="nav-preview-caption"><strong>Siete ejes de ciudad</strong><span>Directorio estratégico del Plan León 2050</span></span>
          </span>
        </a>
        <a href="#indicadores" onClick={e => open(e, onOpenIndicators)}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 16h14"/><path d="M6 16V10"/><path d="M10 16V6"/><path d="M14 16V4"/></svg>
          <span>Indicadores</span>
          <small className="nav-pill-count">{count}</small>
          <span className="nav-preview" aria-hidden="true">
            <img src="./previews/indicadores.jpg" alt="" width="640" height="400" loading="lazy" decoding="async"/>
            <span className="nav-preview-caption"><strong>Avance de indicadores</strong><span>Semáforo, barras de progreso y simulador 2030</span></span>
          </span>
        </a>
        <a href="#datos" onClick={e => open(e, onOpenData)}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3v10"/><path d="m6.5 9.5 3.5 3.5 3.5-3.5"/><path d="M4 16h12"/></svg>
          <span>Datos abiertos</span>
          <span className="nav-preview" aria-hidden="true">
            <img src="./previews/datos.jpg" alt="" width="640" height="400" loading="lazy" decoding="async"/>
            <span className="nav-preview-caption"><strong>Datos abiertos</strong><span>Tabla completa, filtros por eje y descarga CSV</span></span>
          </span>
        </a>
      </nav>
      <span className="header-plan-brand"><img className="header-plan-logo" src="./brand/plan-vision-2050.png" alt="Plan Visión 2050 · Plan Municipal de Desarrollo · León, Guanajuato" width="352" height="246"/></span>
    </header>
    <section className="hero scanner-surface" {...scanner} data-page-layer id="inicio" aria-labelledby="hero-title">
      <div className="hero-composition"><div className="hero-story"><h1 id="hero-title" aria-label="Una ciudad. Todas sus perspectivas."><span className="hero-title-plot" aria-hidden="true"><span className="hero-title-outline">{headline}</span><span className="hero-title-fill">{headline}</span></span></h1><div className="hero-side"><p className="hero-message"><span>El presente de León,</span><span className="hero-future">con la mirada hacia el futuro.</span></p></div></div><LeonMap/></div>
      <div className="hero-bottom">
        <button type="button" className="hero-stat hero-stat-action" onClick={onOpenAxes}><strong>07</strong><span className="micro">EJES DE CIUDAD</span></button>
        <button type="button" className="hero-stat hero-stat-action" onClick={onOpenIndicators}><strong>{count}</strong><span className="micro">INDICADORES DISPONIBLES</span></button>
      </div>
      <ScannerOverlay/>
    </section>
  </>;
}
