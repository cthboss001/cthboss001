// Draws every image in the README from data.json. No dependencies, no network,
// no clock: the same data always produces the same bytes, so a scheduled run
// with nothing new leaves nothing to commit.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const here = (p) => new URL(p, import.meta.url);
const data = JSON.parse(readFileSync(here('./data.json'), 'utf8'));

const THEMES = {
  dark: {
    ink: '#e6edf3', mute: '#9198a1', faint: '#30363d', river: '#13263a', riverInk: '#6f9cc4', stop: '#ffffff', ring: '#0d1117',
    ts: '#2fb36d', pg: '#4493f8', rt: '#f0524b', win: '#e3a008', ai: '#9198a1',
  },
  light: {
    ink: '#1f2328', mute: '#59636e', faint: '#d1d9e0', river: '#dcebf7', riverInk: '#3b6a93', stop: '#ffffff', ring: '#1f2328',
    ts: '#12824a', pg: '#0b66d8', rt: '#cf222e', win: '#a86400', ai: '#59636e',
  },
};
// Signs and the departure board are physical objects, dark in either theme.
const PANEL = { fill: '#12181f', edge: '#30363d', cell: '#1d252e', amber: '#ffc53d' };

const STATIONS = {
  movievault: { en: 'MovieVault', bn: 'মুভিভল্ট', lines: ['ts', 'pg'] },
  intcart: { en: 'IntCart', bn: 'ইন্টকার্ট', lines: ['ts', 'pg'] },
  thunder: { en: 'Thunder', bn: 'থান্ডার', lines: ['ts', 'pg', 'rt'] },
  varsityadda: { en: 'VarsityAdda', bn: 'ভার্সিটিআড্ডা', lines: ['ts', 'pg', 'rt'] },
  forumbd: { en: 'Forum BD', bn: 'ফোরাম বিডি', lines: ['ts', 'pg'] },
  retinarest: { en: 'RetinaRest', bn: 'রেটিনারেস্ট', lines: ['ts', 'pg', 'win'] },
  texai: { en: 'texAi', bn: 'টেক্সএআই', lines: ['win', 'ai'] },
};
const ORDER = Object.keys(STATIONS);
const LINES = [['ts', 'TypeScript'], ['pg', 'PostgreSQL'], ['rt', 'Real time'], ['win', 'Windows'], ['ai', 'AI, thesis in progress']];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayMonth = (iso) => `${Number(iso.slice(8))} ${MONTHS[iso.slice(5, 7) - 1]}`;
const n1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// GitHub serves images in isolation, so a linked webfont never loads. Inlining
// the subset is the only way the lettering looks the same on every machine.
const font = (name) => readFileSync(here(`./fonts/${name}.woff2`)).toString('base64');
const face = (family, weight, name) =>
  `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${font(name)})}`;
const LATIN = face('L', 400, 'latin-400') + face('L', 700, 'latin-700');
const BANGLA = face('B', 600, 'bangla-600');

function svg(w, h, title, body, { css = '', bangla = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title>`
    + `<style>${LATIN}${bangla ? BANGLA : ''}text{font-family:L,sans-serif;font-variant-numeric:tabular-nums}.b{font-weight:700}.bn{font-family:B,sans-serif;font-weight:600}${css}</style>${body}</svg>\n`;
}
const text = (x, y, size, fill, str, { cls = '', anchor = 'start', extra = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" class="${cls}" ${extra}>${esc(str)}</text>`;

// ---------- network map ----------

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
  return `<g class="train" transform="translate(${rest})"><g><rect x="-13" y="-5.5" width="26" height="11" rx="4" fill="${th.stop}" stroke="${th.ring}" stroke-width="1.5"/>${windows}`
    + `<animateMotion dur="${n1(clock)}s" begin="${-delay}s" repeatCount="indefinite" rotate="auto" calcMode="linear" path="${shift(line, rest)}"`
    + ` keyPoints="${points.map((p) => p.toFixed(4)).join(';')}" keyTimes="${times.map((t) => (t / clock).toFixed(4)).join(';')}"/></g></g>`;
}
// animateMotion adds to the group's own position, so its path starts at 0,0.
const shift = ({ d }, [ox, oy]) =>
  d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n1(x - ox)},${n1(y - oy)}`);

const LAYOUT = {
  wide: {
    w: 880, h: 562, lift: 28, tagline: 'Full-stack, backend and real-time systems, drawn as a metro network.', name: [0, 62, 72], role: [2, 100, 20], sub: [2, 126, 16],
    river: 'M-30,452C120,420 200,528 400,512S700,560 910,500', riverText: [676, 536], riverWidth: 40,
    tracks: {
      ts: [[84, 226], [84, 266], [158, 340], [640, 340], [720, 420], [770, 420]],
      pg: [[74, 226], [74, 270.1], [153.9, 350], [635.9, 350], [715.9, 430], [770, 430]],
      rt: [[196, 480], [285, 480], [345, 420], [345, 250], [385, 210], [450, 210], [490, 250], [490, 440], [530, 480], [560, 480]],
      win: [[770, 425], [796, 425], [830, 391], [830, 312]],
      ai: [[830, 312], [830, 200]],
    },
    stops: { movievault: [79, 226], intcart: [205, 345], thunder: [345, 345], varsityadda: [490, 345], forumbd: [612, 345], retinarest: [770, 425], texai: [830, 312] },
    vertical: ['movievault'],
    labels: { movievault: [100, 224, 'start'], intcart: [205, 304, 'middle'], thunder: [363, 304, 'start'], varsityadda: [508, 386, 'start'], forumbd: [612, 304, 'middle'], retinarest: [770, 464, 'middle'], texai: [808, 310, 'end'] },
    minor: [
      { at: [196, 480], label: [184, 478, 'end'], name: 'Web and Android', note: 'Next.js, Kotlin' },
      { at: [560, 480], label: [574, 478, 'start'], name: '628 campuses', note: 'across Bangladesh' },
      { at: [830, 200], label: [808, 198, 'end'], name: 'Thesis', note: 'under construction', planned: true },
    ],
    legend: [[0, 580], [130, 580], [262, 580], [380, 580], [494, 580]],
  },
  tall: {
    w: 400, h: 890, lift: 0, tagline: 'Full-stack, backend and real-time systems.', name: [0, 46, 53], role: [1, 78, 18], sub: [1, 101, 14.5],
    river: 'M-20,696C80,660 170,740 260,708S360,660 430,680', riverText: [262, 713], riverWidth: 30,
    tracks: {
      ts: [[36, 160], [36, 650]], pg: [[46, 160], [46, 650]],
      rt: [[41, 340], [262, 340], [292, 370], [292, 440], [262, 470], [41, 470]],
      win: [[41, 650], [41, 740]], ai: [[41, 740], [41, 816]],
    },
    stops: { movievault: [41, 160], intcart: [41, 250], thunder: [41, 340], varsityadda: [41, 470], forumbd: [41, 560], retinarest: [41, 650], texai: [41, 740] },
    vertical: ORDER,
    // Thunder and VarsityAdda sit above the red line instead of beside it.
    labels: Object.fromEntries([['movievault', 158], ['intcart', 248], ['thunder', 311], ['varsityadda', 441], ['forumbd', 558], ['retinarest', 648], ['texai', 738]].map(([k, y]) => [k, [66, y, 'start']])),
    minor: [
      { at: [292, 384], label: [308, 382, 'start'], name: 'Android', note: 'Kotlin' },
      { at: [292, 426], label: [308, 424, 'start'], name: '628', note: 'campuses' },
      { at: [41, 816], label: [66, 814, 'start'], name: 'Thesis', note: 'under construction', planned: true },
    ],
    legend: [[0, 858], [130, 858], [262, 858], [0, 882], [130, 882]],
  },
};

function map(mode, theme) {
  const L = LAYOUT[mode], th = THEMES[theme];
  const T = Object.fromEntries(Object.entries(L.tracks).map(([k, p]) => [k, track(p)]));
  let s = text(...L.name, th.ink, 'Tazim Hossen', { cls: 'b', extra: 'letter-spacing="-1.5"' })
    + text(...L.role, th.ink, 'Software engineer in Dhaka', {})
    + text(...L.sub, th.mute, L.tagline) + `<g transform="translate(0,${-L.lift})">`;
  s += `<path d="${L.river}" fill="none" stroke="${th.river}" stroke-width="${L.riverWidth}"/>`
    + text(...L.riverText, 13, th.riverInk, 'বুড়িগঙ্গা', { cls: 'bn' });
  for (const [k, t] of Object.entries(T)) {
    s += `<path d="${t.d}" fill="none" stroke="${th[k]}" stroke-width="8" stroke-linecap="${k === 'ai' ? 'butt' : 'round'}" ${k === 'ai' ? 'stroke-dasharray="7 5"' : ''}/>`;
  }
  for (const m of L.minor) {
    const [x, y, anchor] = m.label;
    s += `<circle cx="${m.at[0]}" cy="${m.at[1]}" r="7" fill="${th.stop}" stroke="${m.planned ? th.ai : th.ring}" stroke-width="2.5" ${m.planned ? 'stroke-dasharray="3 2"' : ''}/>`
      + text(x, y, 15, th.ink, m.name, { anchor }) + text(x, y + 17, 13, th.mute, m.note, { anchor });
  }
  for (const id of ORDER) {
    const [cx, cy] = L.stops[id], [x, y, anchor] = L.labels[id], st = STATIONS[id];
    // A capsule wide enough to cover both parallel tracks is an interchange.
    const [w, h] = id === 'texai' ? [20, 20] : L.vertical.includes(id) ? [30, 20] : [20, 30];
    s += `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="10" fill="${th.stop}" stroke="${th.ring}" stroke-width="3"/>`
      + text(x, y, 19, th.ink, st.en, { cls: 'b', anchor }) + text(x, y + 19, 14.5, th.mute, st.bn, { cls: 'bn', anchor });
  }
  const { stops } = L;
  const trunk = ORDER.slice(0, 6).map((id) => stops[id]);
  s += train(T.ts, trunk, th.ts, th) + train(T.pg, trunk, th.pg, th, 17)
    + train(T.rt, mode === 'wide' ? [L.minor[0].at, stops.thunder, stops.varsityadda, L.minor[1].at] : [stops.thunder, L.minor[0].at, L.minor[1].at, stops.varsityadda], th.rt, th, 3)
    + train(T.win, [stops.retinarest, stops.texai], th.win, th, 1);
  LINES.forEach(([k, label], i) => {
    const [x, y] = L.legend[i];
    s += `<path d="M${x + 3},${y - 5}h20" stroke="${th[k]}" stroke-width="7" ${k === 'ai' ? 'stroke-dasharray="6 4"' : 'stroke-linecap="round"'}/>` + text(x + 32, y, 14, th.mute, label);
  });
  s += '</g>';
  return svg(L.w, L.h, 'Metro map of the projects Tazim Hossen has shipped', s, { bangla: true, css: '@media(prefers-reduced-motion:reduce){.train{display:none}}' });
}

// ---------- station signs ----------

function sign(id, mode) {
  const st = STATIONS[id], i = ORDER.indexOf(id), wide = mode === 'wide';
  const w = wide ? 880 : 400, h = 112, mid = w / 2, th = THEMES.dark;
  const prev = i ? STATIONS[ORDER[i - 1]].en : '', next = STATIONS[ORDER[i + 1]]?.en ?? 'Thesis';
  const band = 24 / st.lines.length;
  let s = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="8" fill="${PANEL.fill}" stroke="${PANEL.edge}"/>`;
  s += text(mid, 45, wide ? 38 : 32, '#fff', st.en, { cls: 'b', anchor: 'middle', extra: 'letter-spacing="-.5"' })
    + text(mid, 70, 17, '#b4bcc6', st.bn, { cls: 'bn', anchor: 'middle' });
  const side = wide ? 16 : 13, pad = wide ? 24 : 14;
  const arrow = (x, dir) => `<path d="M${x + 6 * dir},31l${-6 * dir},6l${6 * dir},6M${x},37h${14 * dir}" fill="none" stroke="#b4bcc6" stroke-width="2"/>`;
  if (prev) s += arrow(pad, 1) + text(pad + 22, 42, side, '#b4bcc6', prev);
  s += arrow(w - pad, -1) + text(w - pad - 22, 42, side, '#b4bcc6', next, { anchor: 'end' });
  st.lines.forEach((k, j) => {
    s += `<rect x="0" y="${n1(82 + j * band)}" width="${w}" height="${n1(band)}" fill="${th[k]}" ${j === 1 && k === 'ai' ? 'opacity=".55"' : ''}/>`;
  });
  s += `<circle cx="${mid}" cy="94" r="9" fill="#fff" stroke="${PANEL.fill}" stroke-width="3.5"/>`;
  return svg(w, h, `${st.en} station sign`, s, { bangla: true });
}

// ---------- weekly contributions ----------

const UNIT = 5; // contributions per square; 697 in a week still fits, 3 still shows
function ridership(mode, theme) {
  const th = THEMES[theme], wide = mode === 'wide', { total, weeks } = data.contributions;
  const w = wide ? 880 : 400, cols = wide ? 3 : 2, cell = wide ? 5 : 3, gap = 1;
  const step = w / weeks.length;
  const peak = weeks.reduce((a, b) => (b[1] > a[1] ? b : a));
  const rows = Math.ceil(peak[1] / UNIT / cols), top = wide ? 92 : 88, base = top + rows * cell, h = base + 30;
  let s = text(0, 30, wide ? 28 : 23, th.ink, `${total.toLocaleString('en-US')} contributions in a year`, { cls: 'b' })
    + text(0, 54, wide ? 15 : 13.5, th.mute, `One column is a week. One square is ${UNIT} contributions.`);
  let normal = '', busy = '';
  weeks.forEach(([, n], i) => {
    let d = '';
    for (let q = 0; q < Math.ceil(n / UNIT); q++) {
      d += `M${n1(i * step + (q % cols) * cell)},${base - (Math.floor(q / cols) + 1) * cell}h${cell - gap}v${cell - gap}h${gap - cell}z`;
    }
    if (weeks[i] === peak) busy = d; else normal += d;
  });
  s += `<path d="${normal}" fill="${th.ts}"/><path d="${busy}" fill="${th.rt}"/><path d="M0,${base + 2.5}H${w}" stroke="${th.faint}"/>`;
  const px = weeks.indexOf(peak) * step, left = px > w / 2;
  s += text(n1(left ? px - 10 : px + 26), top + 12, wide ? 16 : 14, th.ink, `Rush hour: ${peak[1]} in one week`, { cls: 'b', anchor: left ? 'end' : 'start' })
    + text(n1(left ? px - 10 : px + 26), top + 31, wide ? 14 : 13, th.mute, `starting ${dayMonth(peak[0])}`, { anchor: left ? 'end' : 'start' });
  let last = '';
  weeks.forEach(([d], i) => {
    const m = d.slice(0, 7);
    const show = m !== last && i > 0 && i < weeks.length - 2 && (wide || (d.slice(5, 7) - 1) % 3 === 0);
    if (show) s += text(n1(i * step), base + 21, 13, th.mute, MONTHS[d.slice(5, 7) - 1]);
    last = m;
  });
  return svg(w, h, `${total} GitHub contributions in the last year, by week`, s);
}

// ---------- service board ----------

function board(mode) {
  const wide = mode === 'wide', w = wide ? 880 : 400, { checked, stations } = data.service;
  // Column positions in flap cells: start, width, heading.
  const col = wide
    ? { station: [0, 12, 'Station'], host: [13, 21, 'Platform'], release: [35, 7, 'Release'], status: [43, 9, 'Status'] }
    : { station: [0, 12, 'Station'], status: [15, 9, 'Status'] };
  const count = wide ? 52 : 24, pad = wide ? 24 : 18, pitch = (w - pad * 2) / count;
  const rowH = wide ? 34 : 32, top = wide ? 84 : 78, h = top + stations.length * rowH + 14, flap = rowH - 6;
  const x = (c) => n1(pad + c * pitch);
  let s = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="8" fill="${PANEL.fill}" stroke="${PANEL.edge}"/>`
    + text(pad, 38, wide ? 24 : 21, '#fff', 'Service status', { cls: 'b' })
    + text(w - pad, 38, 13, '#9aa4af', `Checked ${dayMonth(checked)}`, { anchor: 'end' });
  for (const [c, , label] of Object.values(col)) s += text(x(c), top - 12, 13, '#9aa4af', label);
  const css = '@keyframes flap{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}98%{transform:scaleY(1)}99%{transform:scaleY(.4)}}.r{transform-box:fill-box;transform-origin:center;animation:flap 11s infinite}@media(prefers-reduced-motion:reduce){.r{animation:none}}';
  stations.forEach((row, i) => {
    const y = top + i * rowH;
    const value = { station: STATIONS[row.id].en, host: row.host, release: data.releases[row.id]?.latest ?? '', status: row.up ? 'On time' : 'Delayed' };
    const fill = { station: '#ffffff', host: '#b4bcc6', release: PANEL.amber, status: row.up ? '#4cd48b' : PANEL.amber };
    let cells = '', words = '';
    for (const [key, [from, width]] of Object.entries(col)) {
      for (let c = from; c < from + width; c++) cells += `M${n1(pad + c * pitch + 0.75)},${y}h${n1(pitch - 1.5)}v${flap}h${n1(1.5 - pitch)}z`;
      const letters = [...value[key].toUpperCase().slice(0, width)].map((ch, c) => [ch, n1(pad + (from + c + 0.5) * pitch)]).filter(([ch]) => ch !== ' ');
      if (letters.length) {
        words += `<text class="b" font-size="${wide ? 17 : 16}" text-anchor="middle" fill="${fill[key]}" x="${letters.map((l) => l[1]).join(' ')}" y="${y + flap / 2 + 6}">${esc(letters.map((l) => l[0]).join(''))}</text>`;
      }
    }
    s += `<g class="r" style="animation-delay:${n1(i * 0.18)}s"><path d="${cells}" fill="${PANEL.cell}"/>${words}`
      + `<path d="M${pad},${y + flap / 2}H${w - pad}" stroke="${PANEL.fill}" stroke-width=".8" opacity=".55"/></g>`;
  });
  return svg(w, h, 'Status board: which projects answered at the last check', s, { css });
}

const out = {};
for (const mode of ['wide', 'tall']) {
  for (const theme of ['dark', 'light']) {
    out[`map-${mode}-${theme}`] = map(mode, theme);
    out[`ridership-${mode}-${theme}`] = ridership(mode, theme);
  }
  out[`board-${mode}`] = board(mode);
  for (const id of ORDER) out[`sign-${id}-${mode}`] = sign(id, mode);
}
mkdirSync(here('./out/'), { recursive: true });
for (const [name, body] of Object.entries(out)) writeFileSync(here(`./out/${name}.svg`), body);

// Numbers quoted in the README prose live between markers, so text and charts
// cannot drift apart.
const facts = {
  'retinarest-releases': data.releases.retinarest.count,
  'retinarest-version': data.releases.retinarest.latest,
  'texai-version': data.releases.texai.latest,
};
const readme = here('../README.md');
writeFileSync(readme, readFileSync(readme, 'utf8').replace(
  /<!--(\w[\w-]*)-->.*?<!--\/-->/g,
  (whole, key) => (key in facts ? `<!--${key}-->${facts[key]}<!--/-->` : whole),
));
