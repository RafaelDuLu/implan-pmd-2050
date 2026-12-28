import { useLayoutEffect, useRef } from 'react';

// Pixel interpolation only. No intermediate measurements enter the data model.
export function useChartMotion(target, baseline = 233) {
  const ref = useRef(null), current = useRef(null);
  const key = target.join(',');
  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    const line = group.querySelector('.chart-scenario-line');
    const area = group.querySelector('.chart-scenario-area');
    const node = group.querySelector('.chart-end-node');
    const label = group.querySelector('.chart-end-label');
    const crossing = group.querySelector('.chart-crossing-node');
    const gap = group.querySelector('.chart-gap-line');
    const next = key.split(',').map(Number);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const paint = values => {
      current.current = values;
      line?.setAttribute('d', `M${values[0]},${values[1]}L${values[2]},${values[3]}L${values[4]},${values[5]}`);
      area?.setAttribute('d', `M${values[0]},${values[1]}L${values[2]},${values[3]}L${values[4]},${values[5]}L${values[4]},${baseline}L${values[0]},${baseline}Z`);
      node?.setAttribute('transform', `translate(${values[4]} ${values[5]})`);
      label?.setAttribute('transform', `translate(${values[4]} ${values[6]})`);
      crossing?.setAttribute('transform', `translate(${values[2]} ${values[3]})`);
      if (gap) {
        gap.setAttribute('x1', String(values[4]));
        gap.setAttribute('x2', String(values[4]));
        gap.setAttribute('y1', String(values[5]));
        gap.setAttribute('y2', String(values[7]));
      }
    };
    const finish = () => { cancelAnimationFrame(frame); paint(next); };
    if (!current.current || media.matches) finish();
    else {
      const from = current.current.slice(), start = performance.now();
      paint(from);
      const draw = time => {
        const t = Math.min(1, (time - start) / 110), ease = 1 - (1 - t) ** 3;
        paint(next.map((value, i) => from[i] + (value - from[i]) * ease));
        if (t < 1) frame = requestAnimationFrame(draw); else paint(next);
      };
      frame = requestAnimationFrame(draw);
    }
    const preference = () => { if (media.matches) finish(); };
    if (media.addEventListener) media.addEventListener('change', preference);
    else if (media.addListener) media.addListener(preference);
    return () => { cancelAnimationFrame(frame); if (media.removeEventListener) media.removeEventListener('change', preference); else if (media.removeListener) media.removeListener(preference); };
  }, [key, baseline]);
  return ref;
}
