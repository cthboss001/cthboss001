// The hero: seven projects as stations, shared technologies as lines.
import { LINES, THEMES, n1, svg, text } from './svg.mjs';

const STATIONS = {
  movievault: 'MovieVault',
  intcart: 'IntCart',
  thunder: 'Thunder',
  varsityadda: 'VarsityAdda',
  forumbd: 'Forum BD',
  retinarest: 'RetinaRest',
  texai: 'texAi',
};
const ORDER = Object.keys(STATIONS);

// Metro maps turn at 45 degrees with rounded elbows. The rounding is a
// quadratic through the corner, and the same points feed the train timing.
function track(points, radius = 16) {
  const samples = [points[0]];
  let d = `M${points[0]}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i], a = points[i - 1], b = points[i + 1];
    if (!b) { d += `L${p}`; samples.push(p); break; }
    const toward = (q) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const r = Math.min(radius, len / 2) / len;
      return [n1(p[0] + (q[0] - p[0]) * r), n1(p[1] + (q[1] - p[1]) * r)];
    };
    const s = toward(a), e = toward(b);
    d += `L${s}Q${p} ${e}`;
    for (let t = 0; t <= 1; t += 0.125) {
      samples.push([0, 1].map((k) => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * p[k] + t * t * e[k]));
    }
  }
  return { d, samples };
}

// How far along the track, 0 to 1, a train is when it is nearest to a stop.
function progress({ samples }, stop) {
  let run = 0, best = [Infinity, 0];
  for (let i = 1; i < samples.length; i++) {
    const [a, b] = [samples[i - 1], samples[i]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(dx, dy) || 1e-9;
    const t = Math.max(0, Math.min(1, ((stop[0] - a[0]) * dx + (stop[1] - a[1]) * dy) / len ** 2));
    const miss = Math.hypot(a[0] + dx * t - stop[0], a[1] + dy * t - stop[1]);
    if (miss < best[0]) best = [miss, run + len * t];
    run += len;
  }
  return { at: best[1] / run, length: run };
}

const SPEED = 70, DWELL = 1.4; // px per second, seconds at each platform
function train(line, stops, color, th, delay = 0) {
  const { length } = progress(line, stops[0]);
  const out = stops.map((s) => progress(line, s).at);
  const trip = [...out, ...out.toReversed().slice(1)];
  let clock = 0;
  const times = [], points = [];
  trip.forEach((p, i) => {
    if (i) clock += (Math.abs(p - trip[i - 1]) * length) / SPEED;
    times.push(clock); points.push(p);
    clock += DWELL;
    times.push(clock); points.push(p);
  });
  const windows = [-9, -3, 3].map((x) => `<rect x="${x}" y="-2" width="4" height="4" rx="1" fill="${color}"/>`).join('');
  // Resting at the first platform keeps the train on the track if animation is off.
  const rest = line.samples[0];
  return `<g class="moving" transform="translate(${rest})"><g><rect x="-13" y="-5.5" width="26" height="11" rx="4" fill="${th.stop}" stroke="${th.ring}" stroke-width="1.5"/>${windows}`
    + `<animateMotion dur="${n1(clock)}s" begin="${-delay}s" repeatCount="indefinite" rotate="auto" calcMode="linear" path="${shift(line, rest)}"`
    + ` keyPoints="${points.map((p) => p.toFixed(4)).join(';')}" keyTimes="${times.map((t) => (t / clock).toFixed(4)).join(';')}"/></g></g>`;
}
// animateMotion adds to the group's own position, so its path starts at 0,0.
const shift = ({ d }, [ox, oy]) =>
  d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n1(x - ox)},${n1(y - oy)}`);

const LAYOUT = {
  wide: {
    w: 840, h: 566, lift: 14, tagline: 'I build full-stack, backend and real-time systems. Final year CSE at Daffodil International University.', name: [0, 62, 72], role: [2, 101, 21], sub: [2, 128, 16],
    river: 'M-30,508C120,486 220,556 420,540S690,566 880,524', riverText: [640, 557], riverWidth: 34,
    tracks: {
      ts: [[84, 226], [84, 266], [158, 340], [628, 340], [700, 412], [738, 412]],
      pg: [[74, 226], [74, 270.1], [153.9, 350], [623.9, 350], [695.9, 422], [738, 422]],
      rt: [[196, 480], [285, 480], [345, 420], [345, 250], [385, 210], [450, 210], [490, 250], [490, 440], [530, 480], [560, 480]],
      win: [[738, 417], [764, 417], [800, 381], [800, 312]],
      ai: [[800, 312], [800, 200]],
  },
    stops: { movievault: [79, 226], intcart: [205, 345], thunder: [345, 345], varsityadda: [490, 345], forumbd: [604, 345], retinarest: [738, 417], texai: [800, 312] },
    vertical: ['movievault'],
    labels: { movievault: [104, 233, 'start'], intcart: [205, 318, 'middle'], thunder: [363, 318, 'start'], varsityadda: [508, 380, 'start'], forumbd: [604, 318, 'middle'], retinarest: [738, 456, 'middle'], texai: [778, 319, 'end'] },
    names: [['ts', 287, 330, 'middle'], ['pg', 287, 370, 'middle'], ['rt', 417, 196, 'middle'], ['win', 780, 350, 'end'], ['ai', 780, 258, 'end']],
    minor: [
      { at: [196, 480], label: [184, 478, 'end'], name: 'Web and Android', note: 'Next.js, Kotlin' },
      { at: [560, 480], label: [574, 478, 'start'], name: '628 campuses', note: 'across Bangladesh' },
      { at: [800, 200], label: [778, 198, 'end'], name: 'Thesis', note: 'under construction', planned: true },
    ],
  },
  tall: {
    w: 400, h: 846, lift: 0, tagline: 'I build full-stack, backend and real-time systems.', name: [0, 46, 53], role: [1, 78, 18], sub: [1, 101, 14.5],
    river: 'M-20,696C80,660 170,740 260,708S360,660 430,680', riverText: [262, 713], riverWidth: 30,
    tracks: {
      ts: [[36, 160], [36, 650]], pg: [[46, 160], [46, 650]],
      rt: [[41, 340], [262, 340], [292, 370], [292, 440], [262, 470], [41, 470]],
      win: [[41, 650], [41, 740]], ai: [[41, 740], [41, 816]],
  },
    stops: { movievault: [41, 160], intcart: [41, 250], thunder: [41, 340], varsityadda: [41, 470], forumbd: [41, 560], retinarest: [41, 650], texai: [41, 740] },
    vertical: ORDER,
    // Thunder and VarsityAdda sit above the red line instead of beside it.
    labels: Object.fromEntries([['movievault', 167], ['intcart', 257], ['thunder', 326], ['varsityadda', 456], ['forumbd', 567], ['retinarest', 657], ['texai', 747]].map(([k, y]) => [k, [66, y, 'start']])),
    names: [['ts', 66, 203, 'start'], ['pg', 142, 203, 'start'], ['rt', 200, 330, 'middle'], ['win', 56, 700, 'start'], ['ai', 56, 782, 'start']],
    minor: [
      { at: [292, 384], label: [308, 382, 'start'], name: 'Android', note: 'Kotlin' },
      { at: [292, 426], label: [308, 424, 'start'], name: '628', note: 'campuses' },
      { at: [41, 816], label: [66, 814, 'start'], name: 'Thesis', note: 'under construction', planned: true },
    ],
  },
};

export function map(mode, theme) {
  const L = LAYOUT[mode], th = THEMES[theme];
  const T = Object.fromEntries(Object.entries(L.tracks).map(([k, p]) => [k, track(p)]));
  let s = text(...L.name, th.ink, 'Tazim Hossen', { bold: true, extra: 'letter-spacing="-1.5"' })
    + text(...L.role, th.ink, 'Software engineer in Dhaka')
    + text(...L.sub, th.mute, L.tagline) + `<g transform="translate(0,${-L.lift})">`;
  s += `<path d="${L.river}" fill="none" stroke="${th.river}" stroke-width="${L.riverWidth}"/>`
    + text(...L.riverText, 13, th.riverInk, 'Buriganga');
  for (const [k, t] of Object.entries(T)) {
    s += `<path d="${t.d}" fill="none" stroke="${th[k]}" stroke-width="8" stroke-linecap="${k === 'ai' ? 'butt' : 'round'}" ${k === 'ai' ? 'stroke-dasharray="7 5"' : ''}/>`;
  }
  for (const m of L.minor) {
    const [x, y, anchor] = m.label;
    s += `<circle cx="${m.at[0]}" cy="${m.at[1]}" r="7" fill="${th.stop}" stroke="${m.planned ? th.ai : th.ring}" stroke-width="2.5" ${m.planned ? 'stroke-dasharray="3 2"' : ''}/>`
      + text(x, y, 15, th.ink, m.name, { anchor }) + text(x, y + 17, 13, th.mute, m.note, { anchor });
  }
  for (const id of ORDER) {
    const [cx, cy] = L.stops[id], [x, y, anchor] = L.labels[id], name = STATIONS[id];
    // A capsule wide enough to cover both parallel tracks is an interchange.
    const [w, h] = id === 'texai' ? [20, 20] : L.vertical.includes(id) ? [30, 20] : [20, 30];
    s += `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="10" fill="${th.stop}" stroke="${th.ring}" stroke-width="3"/>`
      + text(x, y, 19, th.ink, name, { bold: true, anchor });
  }
  const { stops } = L;
  const trunk = ORDER.slice(0, 6).map((id) => stops[id]);
  s += train(T.ts, trunk, th.ts, th) + train(T.pg, trunk, th.pg, th, 17)
    + train(T.rt, mode === 'wide' ? [L.minor[0].at, stops.thunder, stops.varsityadda, L.minor[1].at] : [stops.thunder, L.minor[0].at, L.minor[1].at, stops.varsityadda], th.rt, th, 3)
    + train(T.win, [stops.retinarest, stops.texai], th.win, th, 1);
  for (const [k, x, y, anchor] of L.names) s += text(x, y, 13, th[k], LINES[k], { bold: true, anchor });
  s += '</g>';
  return svg(L.w, L.h, 'Metro map of the projects Tazim Hossen has shipped', s);
}
