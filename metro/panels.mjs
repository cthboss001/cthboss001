// Contact buttons, contribution chart, toolbox and awards.
import { THEMES, n1, panel, svg, text } from './svg.mjs';

const ICONS = {
  portfolio: '<circle cx="10" cy="10" r="8.5"/><path d="M1.5,10h17M10,1.5c5,5 5,12 0,17c-5,-5 -5,-12 0,-17"/>',
  linkedin: '<rect x="1.5" y="1.5" width="17" height="17" rx="3"/><path d="M6,9v5.5M6,5.6v.2M10,14.5v-5.5M10,11.5c0,-3.3 4.5,-3.3 4.5,0v3"/>',
  email: '<rect x="1.5" y="3.5" width="17" height="13" rx="2.5"/><path d="M2.5,5.5l7.5,6l7.5,-6"/>',
  telegram: '<path d="M18.5,2.5L1.5,9l5.5,2.5l2,6l3,-4l4.5,3.5zM7,11.5l7,-5.5"/>',
};
const CONTACTS = {
  portfolio: ['Portfolio', 'tazim.dev'],
  linkedin: ['LinkedIn', 'tazimhossen'],
  email: ['Email', 'contact@tazim.dev'],
  telegram: ['Telegram', '@tazimhossen001'],
};
export const CONTACT_IDS = Object.keys(CONTACTS);

export function contact(id, mode, theme) {
  const th = THEMES[theme], [label, handle] = CONTACTS[id];
  const w = mode === 'wide' ? 206 : 172, h = 62, pad = mode === 'wide' ? 18 : 13;
  // One filled button: the portfolio is where a visitor should go first.
  const main = id === 'portfolio', ink = main ? th.ring === '#0d1117' ? '#0d1117' : '#ffffff' : th.ink;
  const frame = main ? `<rect width="${w}" height="${h}" rx="12" fill="${th.ink}"/>` : panel(0, w, h, th);
  return svg(w, h, `${label}: ${handle}`, frame
    + `<g transform="translate(${pad},21)" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</g>`
    + text(pad + 32, 27, 15.5, ink, label, { bold: true }) + text(pad + 32, 45, 12.5, main ? ink : th.mute, handle));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Two views on one time axis: the running total climbs like a line to its
// terminus, and under it every single day is a stop sized by its count.
export function activity(mode, theme, data) {
  const th = THEMES[theme], wide = mode === 'wide', { total, start, days } = data.contributions;
  const w = wide ? 840 : 360, h = wide ? 452 : 432, pad = wide ? 30 : 22;
  const left = wide ? 66 : pad, right = w - (wide ? 38 : 30), base = wide ? 226 : 262, rise = wide ? 176 : 130;
  const first = new Date(`${start}T00:00:00Z`), lead = first.getUTCDay();
  const dateOf = (i) => new Date(first.getTime() + i * 864e5);
  const step = (right - left) / ((days.length + lead - 1) / 7);
  const X = (i) => left + ((i + lead) / 7) * step;
  const Y = (n) => base - (n / total) * rise;

  const active = days.filter(Boolean).length;
  let streak = 0, run = 0;
  for (const n of days) { run = n ? run + 1 : 0; streak = Math.max(streak, run); }

  let s = panel(0, w, h, th);
  for (let n = 1000; n < total; n += 1000) {
    // Gridlines start clear of the header text.
    const from = wide ? 330 : left;
    s += `<path d="M${from},${n1(Y(n))}H${n1(right)}" stroke="${th.edge}" stroke-dasharray="2 5"/>`
      + text(from, Y(n) - 5, 12, th.mute, n.toLocaleString('en-US'));
  }

  let sum = 0;
  const points = days.map((n, i) => { sum += n; return [n1(X(i)), n1(Y(sum))]; });
  // Flat stretches need only their two ends; this halves the path.
  const bends = points.filter((p, i) => !points[i - 1] || !points[i + 1] || p[1] !== points[i - 1][1] || p[1] !== points[i + 1][1]);
  const line = `M${bends.map((p) => p.join(',')).join('L')}`, end = points.at(-1);
  s += `<path d="${line}V${base}H${points[0][0]}z" fill="${th.ts}" opacity=".13"/>`
    + `<path d="${line}" fill="none" stroke="${th.ts}" stroke-width="${wide ? 5 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<circle class="moving" r="5" fill="${th.stop}" stroke="${th.ring}" stroke-width="2"><animateMotion dur="14s" repeatCount="indefinite" path="${line}" keyPoints="0;1;1" keyTimes="0;.85;1" calcMode="linear"/></circle>`
    + `<rect x="${n1(end[0] - 8)}" y="${n1(end[1] - 13)}" width="16" height="26" rx="8" fill="${th.stop}" stroke="${th.ring}" stroke-width="3"/>`;

  // Header sits in the empty sky above the quiet first half of the year.
  s += text(pad, wide ? 78 : 62, wide ? 60 : 48, th.ink, total.toLocaleString('en-US'), { bold: true, extra: 'letter-spacing="-2"' })
    + text(pad + 2, wide ? 105 : 87, 15.5, th.body, 'contributions in the last year')
    + text(pad + 2, wide ? 127 : 108, 13.5, th.mute, `${active} active days, longest streak ${streak}`);

  const row = wide ? 18 : 12, top = base + (wide ? 40 : 28), best = Math.max(...days), maxR = wide ? 9 : 5;
  for (let d = 0; d < 7; d++) {
    const y = top + d * row;
    s += `<path d="M${left},${y}H${n1(right)}" stroke="${th.soft}" stroke-width="1.5"/>`;
    if (wide && d % 2) s += text(pad, y + 4.5, 12.5, th.mute, ['Mon', 'Wed', 'Fri'][(d - 1) / 2]);
  }
  let dots = '', peak = '';
  days.forEach((n, i) => {
    if (!n) return;
    const x = left + Math.floor((i + lead) / 7) * step, y = top + ((i + lead) % 7) * row;
    // Area, not radius, carries the count, so a busy day is not exaggerated.
    const r = n1(Math.max(wide ? 1.8 : 1.3, Math.sqrt(n / best) * maxR));
    if (n === best && !peak) {
      const date = dateOf(i);
      peak = `<circle cx="${n1(x)}" cy="${y}" r="${r}" fill="${th.rt}"/>`
        + `<circle cx="${pad + 6}" cy="${h - 24.5}" r="5" fill="${th.rt}"/>`
        + text(pad + 18, h - 20, 13, th.body, `Busiest day: ${n} on ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`);
    } else dots += `<circle cx="${n1(x)}" cy="${y}" r="${r}"/>`;
  });
  s += `<g fill="${th.ts}">${dots}</g>${peak}`;
  if (wide) s += text(w - pad, h - 20, 13, th.mute, 'Each dot is a day, sized by its count', { anchor: 'end' });

  days.forEach((_, i) => {
    const date = dateOf(i), month = date.getUTCMonth();
    if (date.getUTCDate() !== 1 || X(i) > right - 14 || (!wide && month % 3)) return;
    s += text(X(i), top + 6 * row + (wide ? 28 : 24), 12.5, th.mute, MONTHS[month]);
  });
  return svg(w, h, `${total} GitHub contributions in the last year: running total, and one dot per day`, s);
}

const TOOLS = [
  ['Backend', ['NestJS', 'Node.js', 'Socket.IO', 'WebRTC', 'Prisma']],
  ['Web', ['Next.js', 'React', 'TanStack Start', 'Tailwind CSS', 'Three.js']],
  ['Data', ['PostgreSQL', 'Supabase', 'SQLite', 'MySQL', 'IndexedDB']],
  ['Mobile and desktop', ['Jetpack Compose', 'Electron', '.NET 8 and WPF', 'Hilt', 'FCM']],
  ['Languages', ['TypeScript', 'Kotlin', 'C#', 'C++', 'Python']],
  ['Shipping', ['Docker', 'Cloudflare', 'Vercel', 'Fly.io', 'Heroku']],
];

export function toolbox(mode, theme) {
  const th = THEMES[theme], wide = mode === 'wide', cols = wide ? 6 : 2;
  const w = wide ? 840 : 360, pad = wide ? 30 : 22, colX = wide ? [0, 122, 236, 366, 530, 660] : [0, 164], rowH = 172;
  const h = Math.ceil(TOOLS.length / cols) * rowH + 24;
  const s = TOOLS.map(([group, items], i) => {
    const x = pad + colX[i % cols], y = 44 + Math.floor(i / cols) * rowH;
    return text(x, y, 15, th.ink, group, { bold: true }) + items.map((t, j) => text(x, y + 27 + j * 23, 14.5, th.body, t)).join('');
  }).join('');
  return svg(w, h, `Tools: ${TOOLS.flatMap(([, t]) => t).join(', ')}`, panel(0, w, h, th) + s);
}

const AWARDS = {
  showcase: ['1st runner-up', 'DIU Project Showcase', '2024', 'win'],
  unlock: ['Finalist', 'Unlock the Algorithm', '2024', 'ai'],
  takeoff: ['Finalist', 'Take Off contest', '2023', 'ai'],
};
export const AWARD_IDS = Object.keys(AWARDS);

export function award(id, mode, theme) {
  const th = THEMES[theme], [rank, event, year, tone] = AWARDS[id];
  const w = mode === 'wide' ? 277 : 360, h = 84, x = 66;
  const medal = `<path d="M26,18l7,18M46,18l-7,18" stroke="${th[tone]}" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="48" r="13" fill="${th.panel}" stroke="${th[tone]}" stroke-width="3.5"/>`;
  return svg(w, h, `${rank}, ${event}, ${year}`, panel(0, w, h, th) + `<g transform="translate(0,-1)">${medal}</g>`
    + text(x, 37, 17, th.ink, rank, { bold: true }) + text(x, 59, 13.5, th.mute, `${event}, ${year}`));
}
