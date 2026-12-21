import RepeatStepButton from './RepeatStepButton.jsx';
import { paceKeyStep } from '../lib/goal-plan.mjs';
import { displayValue, number, progress } from '../lib/indicators.mjs';
import { indicatorActions } from '../lib/indicator-actions.mjs';
import { paceContext } from '../lib/pace-context.mjs';

const rateUnits = { '1.3.2': 'años de escolaridad por año', '5.3.1': 'litros diarios por habitante, cada año', '4.5.2': 'kg diarios por persona, cada año', '6.2.1': 'usuarios diarios, cada año', '4.1.3': 'habitantes por hectárea, cada año' };
const annualUnit = d => rateUnits[d.id] || (d.percent ? 'puntos porcentuales por año' : /^Escala/i.test(d.unit) ? 'puntos del índice por año' : `${d.unit.toLocaleLowerCase('es-MX')} por año`);
const rate = (value, d) => `${number(Math.abs(value) * (d.percent ? 100 : 1), 3)} ${annualUnit(d)}`;

export default function GoalPlan({ indicator: d, plan, profile, projected, pace, onPace, onReset }) {
  const achieved = plan.status === 'achieved';
  const exceeded = achieved && (progress(d) ?? 0) > 100;
  const title = projected.state === 'unavailable'
    ? 'El escenario sale de la escala'
    : plan.crossingYear !== null
      ? plan.crossingYear <= 2030 ? 'La meta se alcanzaría en' : 'La meta se alcanzaría después de 2030'
      : 'Con este ritmo no se alcanza la meta';
  const actions = indicatorActions[d.id];
  const direction = plan.annual === null || plan.annual === 0 ? 'Sin cambio anual' : `${plan.annual > 0 ? 'Aumento' : 'Reducción'} de ${rate(plan.annual, d)}`;
  const context = paceContext(d, plan.annual);
  const needed = paceContext(d, plan.required);
  const liveCopy = pace > 0 ? (projected.state === 'unavailable' ? 'El escenario sale de la escala del indicador.' : context || direction) : (needed || rate(plan.required, d));
  const adjustPace = delta => onPace(Number(Math.max(0, Math.min(profile.max, pace + delta * profile.step)).toFixed(2)));
  const fillPct = profile.max > 0 ? Math.max(0, Math.min(100, (pace / profile.max) * 100)) : 0;
  const targetPct = profile.requiredPace !== null && profile.max > 0 ? Math.max(4, Math.min(96, (profile.requiredPace / profile.max) * 100)) : null;

  return <aside id="detail-rhythm" className="goal-plan" aria-label={achieved ? 'Estado de cumplimiento de la meta' : 'Simulador del ritmo hacia la meta'}>
    <h4>{achieved ? 'Estado de la meta' : d.direction === 'D' ? 'Ritmo de reducción' : 'Ritmo de aumento'}</h4>
    {!achieved && plan.required !== null && <div className="pace-priority">
      <div className="pace-priority-head">
        <div className="pace-priority-metric">
          <h5>Meta 2030 requiere</h5>
          {profile.requiredPace !== null && <strong className="pace-required-num">{number(profile.requiredPace, 2)}×</strong>}
        </div>
        {profile.requiredPace !== null && <button className="pace-goal-button" onClick={() => onPace(profile.requiredPace)} aria-label="Ajustar al ritmo necesario para llevar el indicador a la meta 2030">Llevar a 2030 <span aria-hidden="true">↗</span></button>}
      </div>
      <p className="pace-priority-copy" aria-live="polite">{liveCopy}.</p>
    </div>}
    {achieved ? <div className="pace-achieved-card" role="status">
      <span className="pace-achieved-pill">{exceeded ? 'Meta superada' : 'Meta cumplida'}</span>
      <p className="pace-achieved-summary">El último dato registrado ({d.year}: <strong>{displayValue(d.value, d)}</strong>) ya cumple la meta 2030 (<strong>{displayValue(d.target2030, d)}</strong>).</p>
      {actions && <div className="pace-achieved-sustain"><h5>Cómo sostenerla</h5><p>{actions[1]}</p></div>}
    </div> : <div className="pace-workspace pace-workspace-horizontal">
      <div className="pace-result-top">
        <div className="pace-result" aria-live="polite" aria-atomic="true">
          <p className="goal-plan-status">{title}</p>
          <strong className={`goal-plan-year${plan.status === 'approaching' && projected.state !== 'unavailable' ? '' : ' is-placeholder'}`} aria-hidden={!(plan.status === 'approaching' && projected.state !== 'unavailable')}>
            {plan.status === 'approaching' && projected.state !== 'unavailable' ? String(plan.crossingYear) : '—'}
          </strong>
        </div>
        <output className="pace-output-badge" htmlFor="pace">{plan.annual === 0 ? '→' : plan.annual > 0 ? '↑' : '↓'} {number(pace, 2)}×</output>
      </div>
      <p className="pace-guide">{projected.state === 'unavailable' ? 'Ajusta el ritmo dentro de la escala del indicador.' : 'Ajusta el ritmo para llevarlo a 2030'}</p>
      <div className="pace-tool pace-tool-horizontal" data-direction={d.direction}>
        <label className="sr-only" htmlFor="pace">Ritmo simulado</label>
        <div className="pace-horizontal-wrap" style={{ '--pace-fill': `${fillPct}%` }}>
          <div className="pace-track-bg" aria-hidden="true"><span className="pace-track-fill"/></div>
          {targetPct !== null && <span className="pace-target-pin" style={{ left: `${targetPct}%` }} aria-hidden="true"><span>2030</span></span>}
          <input id="pace" type="range" min="0" max={profile.max} step={profile.step} value={pace} aria-valuetext={`${direction}. ${number(pace, 2)} veces ${profile.flatReference ? 'el ritmo necesario para 2030' : 'la magnitud del cambio observado'}, hacia la meta.`} onKeyDown={e => { const step = paceKeyStep(d.direction, e.key); if (step) { e.preventDefault(); adjustPace(step); } }} onChange={e => onPace(Number(e.target.value))}/>
        </div>
        <div className="pace-scale-ends" aria-hidden="true">
          <span>0× Pausa</span>
          <span>{number(profile.max)}× {d.direction === 'D' ? '↓' : '↑'}</span>
        </div>
      </div>
      <div className="pace-actions">
        <div className="pace-fine-controls" role="group" aria-label="Ajuste preciso del ritmo">
          <RepeatStepButton onStep={() => adjustPace(-1)} disabled={pace <= 0} aria-label="Reducir ritmo en 0.01" title="Reducir 0.01×">−</RepeatStepButton>
          <RepeatStepButton onStep={() => adjustPace(1)} disabled={pace >= profile.max} aria-label="Aumentar ritmo en 0.01" title="Aumentar 0.01×">+</RepeatStepButton>
        </div>
        <button onClick={onReset} disabled={pace <= 0}>Volver a 0</button>
      </div>
    </div>}
    {actions && !achieved && <div className="goal-plan-required"><h5>Prioridades para cerrar la brecha</h5><p className="action-suggestion">Prioridades sugeridas</p><p>{actions[0]}</p></div>}
  </aside>;
}
