import { useCallback, useEffect, useRef } from 'react';

// Movement never enters React state. At most one rAF writes CSS per frame.
export function useScanner() {
  const ref = useRef(null);
  const frame = useRef(0);
  const reduced = useRef(false);
  const pointer = useRef({
    x: 0, y: 0, drawnX: 0, drawnY: 0, time: 0,
    rect: null, radius: 112, targets: null,
    labelX: null, labelY: null,
    scanTitle: '', scanMap: '', scanFuture: '',
  });

  const measureTargets = element => {
    const origin = element.getBoundingClientRect();
    const box = sel => {
      const node = element.querySelector(sel);
      if (!node) return null;
      const r = node.getBoundingClientRect();
      return {
        left: r.left - origin.left,
        top: r.top - origin.top,
        right: r.right - origin.left,
        bottom: r.bottom - origin.top,
      };
    };
    const radius = parseFloat(getComputedStyle(element).getPropertyValue('--lens-radius')) || 112;
    return {
      rect: origin,
      radius,
      targets: {
        title: box('.hero-title-plot'),
        map: box('.leon-map-canvas'),
        future: box('.hero-future'),
      },
    };
  };

  const paint = useCallback(function draw(time) {
    frame.current = 0;
    const element = ref.current;
    if (!element) return;
    const p = pointer.current;
    const dt = Math.min(48, p.time ? time - p.time : 16);
    const alpha = 1 - Math.exp(-dt / 32);
    p.time = time;
    p.drawnX += (p.x - p.drawnX) * alpha;
    p.drawnY += (p.y - p.drawnY) * alpha;
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    const rx = Math.max(76, Math.min(w - 76, p.drawnX));
    const ry = Math.max(6, Math.min(h - 23, p.drawnY - p.radius - 25));
    element.style.setProperty('--mouse-x', `${p.drawnX.toFixed(1)}px`);
    element.style.setProperty('--mouse-y', `${p.drawnY.toFixed(1)}px`);
    element.style.setProperty('--readout-x', `${rx.toFixed(1)}px`);
    element.style.setProperty('--readout-y', `${ry.toFixed(1)}px`);

    // Activate each radial mask only when the lens circle actually overlaps that target.
    if (p.targets) {
      const pad = p.radius + 14;
      const hits = b => b ? (p.drawnX + pad >= b.left && p.drawnX - pad <= b.right && p.drawnY + pad >= b.top && p.drawnY - pad <= b.bottom) : false;
      const t = hits(p.targets.title) ? 'true' : 'false';
      const m = hits(p.targets.map) ? 'true' : 'false';
      const f = hits(p.targets.future) ? 'true' : 'false';
      if (t !== p.scanTitle) { p.scanTitle = t; element.dataset.scanTitle = t; }
      if (m !== p.scanMap) { p.scanMap = m; element.dataset.scanMap = m; }
      if (f !== p.scanFuture) { p.scanFuture = f; element.dataset.scanFuture = f; }
    }

    if (p.labelX === null) p.labelX = element.querySelector(':scope > .scanner-instrument [data-scan-x]') || false;
    if (p.labelY === null) p.labelY = element.querySelector(':scope > .scanner-instrument [data-scan-y]') || false;
    if (p.labelX) p.labelX.textContent = String(Math.round(p.drawnX)).padStart(4, '0');
    if (p.labelY) p.labelY.textContent = String(Math.round(p.drawnY)).padStart(4, '0');
    // Stop the loop when the pointer settles; there is no idle animation.
    if (Math.abs(p.x - p.drawnX) + Math.abs(p.y - p.drawnY) > 0.2)
      frame.current = requestAnimationFrame(draw);
  }, []);

  const move = useCallback(event => {
    const element = ref.current;
    if (!element || reduced.current) return;
    const p = pointer.current;
    if (!p.rect) {
      const m = measureTargets(element);
      p.rect = m.rect; p.radius = m.radius; p.targets = m.targets;
    }
    p.x = Math.max(0, Math.min(element.offsetWidth, (event.clientX - p.rect.left) * element.offsetWidth / p.rect.width));
    p.y = Math.max(0, Math.min(element.offsetHeight, (event.clientY - p.rect.top) * element.offsetHeight / p.rect.height));
    if (element.dataset.scanning !== 'true') {
      p.drawnX = p.x; p.drawnY = p.y; p.time = 0;
      element.dataset.scanning = 'true';
    }
    if (!frame.current) frame.current = requestAnimationFrame(paint);
  }, [paint]);

  const enter = useCallback(event => {
    if (ref.current) {
      const m = measureTargets(ref.current);
      pointer.current.rect = m.rect;
      pointer.current.radius = m.radius;
      pointer.current.targets = m.targets;
    }
    move(event);
  }, [move]);

  const leave = useCallback(() => {
    const element = ref.current;
    const p = pointer.current;
    if (element) {
      element.dataset.scanning = 'false';
      element.dataset.scanTitle = 'false';
      element.dataset.scanMap = 'false';
      element.dataset.scanFuture = 'false';
    }
    p.scanTitle = 'false'; p.scanMap = 'false'; p.scanFuture = 'false';
    p.rect = null; p.targets = null;
    cancelAnimationFrame(frame.current); frame.current = 0;
  }, []);

  useEffect(() => {
    const invalidate = () => { pointer.current.rect = null; pointer.current.targets = null; };
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => { reduced.current = media.matches || !matchMedia('(hover: hover) and (pointer: fine)').matches; if (media.matches) leave(); };
    preference();
    if (media.addEventListener) media.addEventListener('change', preference);
    else if (media.addListener) media.addListener(preference);
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('scroll', invalidate);
      if (media.removeEventListener) media.removeEventListener('change', preference);
      else if (media.removeListener) media.removeListener(preference);
    };
  }, [leave]);
  return { ref, onMouseMove: move, onMouseEnter: enter, onMouseLeave: leave,
    onPointerDown: event => { if (event.pointerType !== 'mouse') enter(event); },
    onPointerUp: event => { if (event.pointerType !== 'mouse') leave(); } };
}
