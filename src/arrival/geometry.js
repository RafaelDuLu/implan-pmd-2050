import { clamp, ease, lerp, storyBallRadius, trajectory } from './choreography';
import { GROUND_LAND, GROUND_LAUNCH } from './ground-impact';
import { createLetterSequence, LETTERS_TAKEOFF } from './leon-letters';
import contact from './arch-contact.json';

export const ARCH_HIT = 0.545;
export const PRISM_APEX = 0.640;
export const FAN_LAND = 0.865;

/** Official Plan León 2050 axis colors in order (01 Sociedad → 07 Gobierno). */
export const AXIS_SPECTRUM = [
  '#f9c217',
  '#00b8a3',
  '#a82167',
  '#ff8201',
  '#4fb348',
  '#2b3990',
  '#0194fe',
];

export function arrivalGeometry(w, h) {
  const r = storyBallRadius(w), planeScale = Math.min(1.5, w / 800 + .45);
  const plane = (p) => ({ x: w * (-.32 + p * 3.6 + Math.max(0, p - .18) ** 2 * 50), y: h * (.64 - Math.sin(p * Math.PI) * .07) });
  const hit = { x: plane(.18).x, y: plane(.18).y - 3 * planeScale - r };
  const portrait = w / h < .9;
  const archW = Math.min(w * (portrait ? 1.14 : .64), h * (portrait ? .94 : .82), 840), archH = archW * .75;
  const archX = w * 1.45, base = h * (portrait ? .87 : .92), archY = base - archH;
  const crown = { x: archX - archW / 2 + archW * contact.x, y: archY + archH * contact.y - r };
  // The visible plinth ends before the transparent margin of the source image.
  const groundY = archY + archH * (1057 / contact.height);
  const ground = { x: archX - archW / 2 - w * (portrait ? .25 : .24), y: groundY - r };
  const letters = createLetterSequence(w, h, ground, r);
  const floorCamera = ground.x - w * (portrait ? .33 : .36);
  const archCamera = archX - w * .5;

  // Apex sits cleanly above the lion sculpture with clear sky headroom on desktop, mobile, and reduced-motion.
  const apexWorld = {
    x: archCamera + w * .5,
    y: Math.max(h * (portrait ? .12 : .09), Math.min(crown.y - h * (portrait ? .14 : .13), h * .22)),
  };
  const crownLiftY = Math.min(letters.takeoff.y, crown.y) - h * (portrait ? .26 : .30);

  const sections = [
    { a: 0, b: .18, path: trajectory(`M${w * .76},0 C${w * .8},${h * .41} ${hit.x},${hit.y - h * .35} ${hit.x},${hit.y}`) },
    { a: .18, b: GROUND_LAND, path: trajectory(`M${hit.x},${hit.y} C${hit.x + w * .19},${hit.y - h * .43} ${ground.x},${base - h * .53} ${ground.x},${ground.y}`) },
    { a: LETTERS_TAKEOFF, b: ARCH_HIT, path: trajectory(`M${letters.takeoff.x},${letters.takeoff.y} C${letters.takeoff.x + w * .04},${crownLiftY} ${crown.x - w * .18},${crown.y - h * .28} ${crown.x},${crown.y}`) },
    { a: ARCH_HIT, b: PRISM_APEX, path: trajectory(`M${crown.x},${crown.y} C${crown.x + w * (portrait ? .06 : .05)},${apexWorld.y - h * .09} ${apexWorld.x + w * (portrait ? .04 : .03)},${apexWorld.y - h * .04} ${apexWorld.x},${apexWorld.y}`) },
  ];

  const point = (p) => {
    if (p > GROUND_LAND && p < GROUND_LAUNCH) return ground;
    if (p >= GROUND_LAUNCH && p < LETTERS_TAKEOFF) return letters.ball(p);
    if (p >= PRISM_APEX) return apexWorld;
    const section = sections.find(s => p <= s.b) || sections[sections.length - 1];
    return section.path((p - section.a) / (section.b - section.a));
  };

  const camera = (p) => {
    if (p <= GROUND_LAND) return ease((p - .22) / (GROUND_LAND - .22)) * floorCamera;
    if (p < LETTERS_TAKEOFF) return floorCamera;
    if (p <= ARCH_HIT) return lerp(floorCamera, archCamera, ease((p - LETTERS_TAKEOFF) / (ARCH_HIT - LETTERS_TAKEOFF)));
    return archCamera;
  };

  // Screen-space prism fan trajectories from the centered apex down to the 7 spectral bar slots.
  const apexScreen = { x: w * .5, y: apexWorld.y };
  const bandW = w / AXIS_SPECTRUM.length;
  const barH = 6;
  const fan = AXIS_SPECTRUM.map((color, i) => {
    const spread = (i - 3) / 3; // -1..1
    const targetX = bandW * (i + .5);
    const targetY = h - barH / 2;
    const c1x = apexScreen.x + spread * w * (portrait ? .32 : .28);
    const c1y = apexScreen.y - h * (.035 - Math.abs(spread) * .018);
    const c2x = targetX + spread * w * .04;
    const c2y = h * (portrait ? .56 : .50);
    const d = `M${apexScreen.x.toFixed(1)},${apexScreen.y.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${targetX.toFixed(1)},${targetY.toFixed(1)}`;
    const path = trajectory(d);
    return { color, d, path, targetX, targetY, slotX: bandW * i, slotW: bandW, stagger: Math.abs(i - 3) * .014 };
  });

  return {
    portrait, r, plane, planeScale, hit, crown, ground, groundY, letters,
    point, camera, archCamera, archW, archH, archX, archY, base, apexScreen, fan, barH,
  };
}
