import { useLayoutEffect, useRef } from 'react';
import { Atmosphere, paintAtmosphere } from '../arrival/Atmosphere';
import { AircraftSculpture } from '../arrival/Architecture';
import { arrivalGeometry, ARCH_HIT, PRISM_APEX, FAN_LAND, AXIS_SPECTRUM } from '../arrival/geometry';
import { GROUND_LAND, GROUND_LAUNCH, groundImpact, groundDropletCount, liquidContour } from '../arrival/ground-impact';
import { leonGlyphs, LETTERS_TAKEOFF } from '../arrival/leon-letters';
import { liquidBirth } from '../arrival/liquid-geometry';
import { clamp, ease, lerp } from '../arrival/choreography';

// Balanced scroll cadence: zero dead-zone at the end, smooth climb over the Arco into the 7 axes.
const phases = [0, .18, GROUND_LAND, GROUND_LAUNCH, LETTERS_TAKEOFF, ARCH_HIT, PRISM_APEX, FAN_LAND, 1];
const marks  = [0, .11, .22,         .31,           .55,             .67,      .76,        .92,      1];
function phaseAt(scroll) {
  const i = Math.max(1, marks.findIndex(mark => scroll <= mark));
  return lerp(phases[i - 1], phases[i], clamp((scroll - marks[i - 1]) / (marks[i] - marks[i - 1])));
}

/** One native-scroll clock owns sky, impacts, typography, Arco bounce, 7-axis prism fan, and directory handoff. */
export default function LeonAxisJourney() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const track = ref.current;
    const stage = track.querySelector('.axis-journey-stage');
    const svg = track.querySelector('svg');
    const title = track.querySelector('h2');
    const world = svg.querySelector('[data-world]');
    const plane = svg.querySelector('[data-aircraft]');
    const archWrap = svg.querySelector('[data-arch-wrap]');
    const arch = svg.querySelector('[data-arch]');
    const archRipple = svg.querySelector('[data-arch-ripple]');
    const floor = svg.querySelector('[data-floor]');
    const paperVeil = svg.querySelector('[data-paper-veil]');
    const ball = svg.querySelector('[data-ball]');
    const flash = svg.querySelector('[data-prism-flash]');
    const birth = svg.querySelector('[data-birth]');
    const liquid = svg.querySelector('[data-ground-impact]');
    const pool = liquid.querySelector('path');
    const drops = [...liquid.querySelectorAll('circle')];
    const letters = [...svg.querySelectorAll('[data-leon-glyph]')];
    const trails = [...svg.querySelectorAll('[data-prism-trail]')];
    const bars = [...svg.querySelectorAll('[data-prism-bar]')];
    const clouds = [...svg.querySelectorAll('[data-cloud]')];

    // Gently pre-decode the Arco image so it is ready before the scroll reaches it.
    const archPreload = new Image();
    archPreload.decoding = 'async';
    archPreload.src = './arrival/calzada.webp';

    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, g, w, h, sh, quiet, top, travel, titleW, trailLengths = [];
    let lastP = -1, lettersHidden = false, prismHidden = false, birthHidden = false;

    const paint = (force = false) => {
      raf = 0;
      const scroll = quiet ? 1 : clamp((window.scrollY - top) / travel);
      const p = quiet ? 1 : phaseAt(scroll);
      if (!force && Math.abs(p - lastP) < 1e-5) return;
      lastP = p;
      const camera = g.camera(p);

      // Gentle upward lift of the Arco world so its plinth settles cleanly on the rising #f6f7f8 horizon.
      const horizonProgress = quiet ? 1 : ease((p - (PRISM_APEX + .02)) / (.26));
      const worldLift = horizonProgress * sh * (quiet ? .015 : w < 700 ? .04 : .055);
      world.setAttribute('transform', `translate(${(-camera).toFixed(1)} ${(-worldLift).toFixed(1)})`);

      paintAtmosphere(clouds, w, sh, quiet ? .55 : p);

      // Aircraft flight + wing recoil on contact.
      const showPlane = !quiet && p <= .32;
      if (showPlane) {
        const flight = g.plane(p);
        const recoil = p > .18 && p < .29 ? Math.sin((p - .18) / .11 * Math.PI * 2) * Math.exp(-(p - .18) * 30) : 0;
        plane.setAttribute('transform', `translate(${flight.x.toFixed(1)} ${(flight.y + recoil * 7).toFixed(1)}) rotate(${(recoil * 1.8).toFixed(2)}) scale(${g.planeScale.toFixed(4)})`);
        if (plane.style.visibility !== 'visible') plane.style.visibility = 'visible';
      } else if (plane.style.visibility !== 'hidden') {
        plane.style.visibility = 'hidden';
      }

      // LEÓN letters fall, squeeze the ball, and fade cleanly as the ball climbs to the Arco.
      const showLetters = !quiet && p >= .24 && p <= LETTERS_TAKEOFF + .08;
      if (showLetters) {
        lettersHidden = false;
        const letterFade = 1 - ease((p - (LETTERS_TAKEOFF + .012)) / .055);
        g.letters.glyphs(p).forEach((glyph, i) => {
          const op = glyph.visible ? letterFade : 0;
          letters[i].setAttribute('opacity', op.toFixed(3));
          letters[i].setAttribute('transform', `translate(${glyph.x.toFixed(1)} ${glyph.y.toFixed(1)}) rotate(${glyph.angle.toFixed(2)}) scale(1 ${glyph.squash.toFixed(3)})`);
        });
      } else if (!lettersHidden) {
        lettersHidden = true;
        for (let i = 0; i < letters.length; i++) letters[i].setAttribute('opacity', '0');
      }

      // Floor line appears for the ground impact and disappears before the Arco handoff.
      const floorOp = quiet ? 0 : .35 * ease((p - .245) / .065) * (1 - ease((p - (LETTERS_TAKEOFF + .015)) / .075));
      floor.setAttribute('opacity', floorOp.toFixed(3));

      // Subtle damped recoil + contact ring on the Arco crown at ARCH_HIT.
      const archHitT = clamp((p - ARCH_HIT) / .085);
      const archDip = !quiet && p >= ARCH_HIT && p <= ARCH_HIT + .085
        ? Math.sin(archHitT * Math.PI * 2.4) * Math.exp(-archHitT * 5.2) * 3.8
        : 0;
      archWrap.setAttribute('transform', archDip ? `translate(0 ${archDip.toFixed(2)})` : '');
      if (!quiet && p >= ARCH_HIT && p <= ARCH_HIT + .095) {
        const rt = clamp((p - ARCH_HIT) / .095);
        const re = ease(rt);
        archRipple.setAttribute('visibility', 'visible');
        archRipple.setAttribute('r', lerp(g.r * .55, g.r * 3.1, re).toFixed(2));
        archRipple.setAttribute('opacity', ((1 - re) * .72).toFixed(3));
        archRipple.setAttribute('stroke-width', lerp(2.4, .6, re).toFixed(2));
      } else if (archRipple.getAttribute('visibility') !== 'hidden') {
        archRipple.setAttribute('visibility', 'hidden');
      }

      // Main city ball kinematics (cover → plane → ground → E–Ó squeeze → Arco → Apex split).
      const pt = g.point(p);
      const x = pt.x - camera;
      const y = pt.y - worldLift;
      const acting = !quiet && p >= GROUND_LAUNCH && p < LETTERS_TAKEOFF ? g.letters.ball(p) : null;
      const splash = !quiet && p >= GROUND_LAND && p <= GROUND_LAUNCH ? groundImpact(p, x, g.groundY - worldLift, g.r) : null;
      const nerves = acting?.nerves ?? 0;
      const wet = (splash && splash.spread > .0001) || nerves > .0001;

      const splitFade = quiet ? 1 : ease((p - PRISM_APEX) / .042);
      const ballVisible = !quiet && !wet && p >= .04 && splitFade < .995;

      ball.setAttribute('visibility', ballVisible ? 'visible' : 'hidden');
      if (ballVisible) {
        ball.setAttribute('cx', x.toFixed(2));
        ball.setAttribute('cy', y.toFixed(2));
        ball.setAttribute('r', (g.r * lerp(1, .68, splitFade)).toFixed(2));
        ball.setAttribute('opacity', (1 - splitFade).toFixed(3));
        ball.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        if (acting) {
          const sx = 1 + acting.squash - acting.press - acting.stretch * .42;
          const sy = 1 - acting.squash + acting.press * .62 + acting.stretch * .72;
          ball.style.transform = `translateY(${(g.r * (1 - sy) * (1 - acting.press) * (1 - acting.launch)).toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
        } else if (p >= LETTERS_TAKEOFF && p < PRISM_APEX) {
          const hitAmt = Math.max(0, 1 - Math.abs(p - ARCH_HIT) / .022) ** 1.6;
          if (hitAmt > .02) {
            const sx = 1 + hitAmt * .36;
            const sy = 1 / sx;
            ball.style.transform = `translateY(${(g.r * (1 - sy)).toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
          } else {
            const p0 = Math.max(LETTERS_TAKEOFF, p - .0025);
            const p1 = Math.min(PRISM_APEX, p + .0025);
            const a = g.point(p0), b = g.point(p1);
            const dx = (b.x - g.camera(p1)) - (a.x - g.camera(p0));
            const dy = b.y - a.y;
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            const flightU = p < ARCH_HIT
              ? (p - LETTERS_TAKEOFF) / (ARCH_HIT - LETTERS_TAKEOFF)
              : (p - ARCH_HIT) / (PRISM_APEX - ARCH_HIT);
            // Continuous stretch from E-Ó launch (0.28) across the climb, and crisp rebound stretch off the Arco.
            const stretch = p < ARCH_HIT
              ? lerp(.28, .08, ease(Math.min(1, flightU * 1.4))) + Math.max(0, flightU - .68) * .28
              : .24 * (1 - ease(flightU));
            const sx = 1 + stretch * .85;
            const sy = 1 / (1 + stretch * .55);
            ball.style.transform = `rotate(${angle.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
          }
        } else {
          const planeHit = Math.max(0, 1 - Math.abs(p - .18) / .014) * .3;
          const sx = 1 + planeHit;
          const sy = 1 / sx;
          ball.style.transform = `translateY(${(g.r * (1 - sy)).toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
        }
      }

      // Brief luminous core bloom at the exact prism split moment above the Arco.
      if (!quiet && p >= PRISM_APEX - .015 && p <= PRISM_APEX + .065) {
        const ft = clamp((p - (PRISM_APEX - .015)) / .08);
        const pulse = Math.sin(ft * Math.PI);
        flash.setAttribute('visibility', 'visible');
        flash.setAttribute('cx', g.apexScreen.x.toFixed(1));
        flash.setAttribute('cy', g.apexScreen.y.toFixed(1));
        flash.setAttribute('r', (g.r * (1 + pulse * 1.35)).toFixed(2));
        flash.setAttribute('opacity', (pulse * .55).toFixed(3));
      } else if (flash.getAttribute('visibility') !== 'hidden') {
        flash.setAttribute('visibility', 'hidden');
      }

      // Ground splash + birth droplet from cover.
      liquid.setAttribute('visibility', wet ? 'visible' : 'hidden');
      if (wet) {
        pool.setAttribute('d', splash ? splash.path : liquidContour(x, g.groundY - worldLift, g.r, nerves * .78, w < 700 ? 1.25 : 1.9));
        drops.forEach((drop, i) => {
          const d = splash?.drops[i] ?? { x, y: g.groundY - worldLift, r: 0 };
          drop.setAttribute('cx', d.x);
          drop.setAttribute('cy', d.y);
          drop.setAttribute('r', d.r);
        });
      }
      if (!quiet && p < .04) {
        birthHidden = false;
        const birthEnd = g.point(.04);
        const b = liquidBirth(w, sh, clamp(p / .04) * .22, g.r, birthEnd.y, lerp(w * .76, birthEnd.x, ease(p / .04)));
        birth.setAttribute('d', b.path);
        birth.setAttribute('visibility', 'visible');
      } else if (!birthHidden) {
        birthHidden = true;
        birth.setAttribute('visibility', 'hidden');
      }

      // Arched #f6f7f8 paper horizon rising cleanly to cradle the Arco plinth right above the 7-color bar.
      if (horizonProgress > .001) {
        const edgeY = lerp(sh + 24, sh * (w < 700 ? .88 : .87), horizonProgress);
        const curveDip = lerp(sh * .065, sh * .018, horizonProgress);
        paperVeil.setAttribute('visibility', 'visible');
        paperVeil.setAttribute('d', `M-2,${sh + 2} V${edgeY.toFixed(1)} Q${(w * .5).toFixed(1)},${(edgeY - curveDip).toFixed(1)} ${w + 2},${edgeY.toFixed(1)} V${sh + 2} Z`);
      } else if (paperVeil.getAttribute('visibility') !== 'hidden') {
        paperVeil.setAttribute('visibility', 'hidden');
      }

      // 7-axis chromatic prism fan (01 Sociedad → 07 Gobierno) docking into the 7-color Plan León 2050 spectral bar.
      const orbR = w < 700 ? 8.5 : 12;
      const showPrism = quiet || p >= PRISM_APEX;
      if (!showPrism) {
        if (!prismHidden) {
          prismHidden = true;
          for (let i = 0; i < g.fan.length; i++) {
            trails[i].setAttribute('visibility', 'hidden');
            bars[i].setAttribute('visibility', 'hidden');
          }
        }
      } else {
        prismHidden = false;
        for (let i = 0; i < g.fan.length; i++) {
          const lane = g.fan[i];
          const trail = trails[i];
          const bar = bars[i];
          const rawU = quiet ? 1 : clamp((p - (PRISM_APEX + lane.stagger)) / (FAN_LAND - PRISM_APEX - lane.stagger));
          const u = ease(rawU);
          const dock = quiet ? 1 : ease((p - (FAN_LAND - .03)) / (.965 - (FAN_LAND - .03)));
          const L = trailLengths[i] || 1;

          // Luminous comet trail along each axis arc; in quiet mode show delicate stationary guide arcs.
          if (quiet) {
            trail.setAttribute('visibility', 'visible');
            trail.setAttribute('stroke-dasharray', `${L} ${L}`);
            trail.setAttribute('stroke-dashoffset', '0');
            trail.setAttribute('stroke-opacity', '.20');
          } else if (rawU > .005 && dock < .98) {
            const head = u * L;
            const tail = Math.max(0, u - .28 * (1 - dock * .88)) * L;
            const vis = Math.max(0, head - tail);
            const op = ease(rawU / .14) * (1 - ease((dock - .08) / .84)) * .68;
            trail.setAttribute('visibility', op > .01 ? 'visible' : 'hidden');
            trail.setAttribute('stroke-dasharray', `${vis.toFixed(1)} ${(L + 20).toFixed(1)}`);
            trail.setAttribute('stroke-dashoffset', `${(-tail).toFixed(1)}`);
            trail.setAttribute('stroke-opacity', op.toFixed(3));
          } else if (trail.getAttribute('visibility') !== 'hidden') {
            trail.setAttribute('visibility', 'hidden');
          }

          // Single <rect> smoothly morphs from a perfect circle (rx = r) into its 1/7th spectral bar slot.
          const pos = lane.path(u);
          const curR = lerp(g.r * .62, orbR, ease(rawU / .22));
          const bw = lerp(curR * 2, lane.slotW + 1.2, dock);
          const bh = lerp(curR * 2, g.barH, dock);
          const bx = lerp(pos.x - curR, lane.slotX - .6, dock);
          const by = lerp(pos.y - curR, sh - g.barH, dock);
          const br = lerp(curR, 0, dock);
          const appear = quiet ? 1 : ease(rawU / .09);
          bar.setAttribute('visibility', appear > .01 ? 'visible' : 'hidden');
          bar.setAttribute('x', bx.toFixed(1));
          bar.setAttribute('y', by.toFixed(1));
          bar.setAttribute('width', bw.toFixed(1));
          bar.setAttribute('height', bh.toFixed(1));
          bar.setAttribute('rx', br.toFixed(2));
          bar.setAttribute('ry', br.toFixed(2));
          bar.setAttribute('opacity', appear.toFixed(3));
        }
      }

      // Editorial question moves right before the letters, then yields cleanly before the prism split.
      const move = quiet ? 0 : ease((p - .355) / .06);
      const titleExit = quiet ? 0 : ease((p - (ARCH_HIT + .01)) / .085);
      const margin = w < 700 ? 22 : 48;
      title.style.transform = `translate3d(${(move * Math.max(0, w - titleW - margin * 2)).toFixed(1)}px, ${(-titleExit * 18).toFixed(1)}px, 0)`;
      title.style.opacity = (1 - titleExit).toFixed(3);

      track.dataset.phase = p < .04 ? 'birth' : p < .18 ? 'sky' : p < GROUND_LAND ? 'aircraft' : p < GROUND_LAUNCH ? 'ground' : p < LETTERS_TAKEOFF ? 'letters' : p < ARCH_HIT ? 'launch' : p < PRISM_APEX ? 'arch' : p < FAN_LAND ? 'prism' : 'axes';
      track.dataset.progress = p.toFixed(5);
    };

    const request = () => { if (!raf) raf = requestAnimationFrame(() => paint(false)); };

    const build = () => {
      w = track.clientWidth;
      h = window.innerHeight;
      quiet = reduce.matches || h < 480;
      sh = quiet ? Math.max(420, Math.round(h * .76)) : h;
      track.dataset.quiet = String(quiet);
      stage.style.height = `${sh}px`;
      track.style.height = quiet ? 'auto' : `${h * (w < 700 ? 4.8 : 5.4)}px`;
      g = arrivalGeometry(w, sh);
      svg.setAttribute('viewBox', `0 0 ${w} ${sh}`);
      top = track.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, track.offsetHeight - h);
      titleW = title.offsetWidth;

      floor.setAttribute('d', `M${-w} ${g.groundY}H${w * 3.5}`);
      arch.setAttribute('x', g.archX - g.archW / 2);
      arch.setAttribute('y', g.archY);
      arch.setAttribute('width', g.archW);
      arch.setAttribute('height', g.archH);
      archRipple.setAttribute('cx', g.crown.x);
      archRipple.setAttribute('cy', g.crown.y + g.r);
      letters.forEach(l => l.setAttribute('font-size', g.letters.fontSize));

      trailLengths = g.fan.map((lane, i) => {
        trails[i].setAttribute('d', lane.d);
        trails[i].setAttribute('stroke-width', w < 700 ? '2.5' : '3.2');
        return trails[i].getTotalLength();
      });

      lastP = -1; lettersHidden = false; prismHidden = false; birthHidden = false;
      paint(true);
    };

    build();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', build);
    if (reduce.addEventListener) reduce.addEventListener('change', build);
    else if (reduce.addListener) reduce.addListener(build);
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) build(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', build);
      if (reduce.removeEventListener) reduce.removeEventListener('change', build);
      else if (reduce.removeListener) reduce.removeListener(build);
    };
  }, []);

  return <section className="axis-journey" ref={ref} aria-labelledby="axes-banner-title"><div className="axis-journey-stage">
    <h2 id="axes-banner-title">¿Cómo está<br/>cambiando León?</h2>
    <svg className="axis-journey-art" aria-hidden="true">
      <Atmosphere/>
      <g data-world>
        <path data-floor fill="none" stroke="#829ca2" strokeWidth="1"/>
        <g fill="#e8eeeb" fontFamily="Mona Sans" fontWeight="700" textAnchor="middle">
          {leonGlyphs.map(char => <text data-leon-glyph key={char} opacity="0">{char}</text>)}
        </g>
        <g data-aircraft><AircraftSculpture/></g>
        <g data-arch-wrap><image data-arch href="./arrival/calzada.webp" xlinkHref="./arrival/calzada.webp" preserveAspectRatio="xMidYMid meet"/></g>
        <circle data-arch-ripple fill="none" stroke="#e5f6f2" visibility="hidden"/>
      </g>
      <path data-paper-veil fill="#f6f7f8" visibility="hidden"/>
      <g data-prism>
        {AXIS_SPECTRUM.map((color, i) => <path key={`trail-${i}`} data-prism-trail fill="none" stroke={color} strokeLinecap="round" visibility="hidden"/>)}
        {AXIS_SPECTRUM.map((color, i) => <rect key={`bar-${i}`} data-prism-bar fill={color} visibility="hidden"/>)}
      </g>
      <circle data-prism-flash fill="#ffffff" visibility="hidden"/>
      <circle data-ball fill="#e5f6f2"/>
      <path data-birth fill="#e5f6f2"/>
      <g data-ground-impact fill="#e5f6f2" visibility="hidden">
        <path/>
        {Array.from({ length: groundDropletCount }, (_, i) => <circle key={i}/>)}
      </g>
      <Atmosphere front/>
    </svg>
  </div></section>;
}
