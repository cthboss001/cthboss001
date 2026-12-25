// One card per project. The picture in each card shows the problem the project
// had to solve; if it could sit in any other card, it is the wrong picture.
import { LINES, THEMES, measure, n1, panel, paragraph, svg, text } from './svg.mjs';

const box = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" ${extra} fill="${fill}"/>`;

// Every picture is drawn for a 360 x 150 area and scaled to fit its card.
const ART = { w: 360, h: 150 };

const art = {
  // Messages 44 to 46 were sent while the phone was offline.
  thunder(th) {
    const step = 46, size = 38, missed = (n) => n >= 44 && n <= 46;
    let s = text(0, 11, 13, th.mute, 'Server') + text(0, 148, 13, th.mute, 'Phone, back from a dead zone');
    for (let i = 0; i < 8; i++) {
      const n = 41 + i, x = i * step, mid = x + size / 2, late = missed(n);
      const delay = `style="animation-delay:${n1((n - 44) * 0.25)}s"`;
      s += box(x, 20, size, 32, th.soft, 'rx="7"') + text(mid, 41, 14, th.body, n, { anchor: 'middle', bold: true });
      if (late) {
        s += `<path d="M${mid},52V96" stroke="${th.rt}" stroke-width="2" stroke-dasharray="3 4"/>`
          + box(x + 1, 97, size - 2, 30, 'none', `rx="6" stroke="${th.rt}" stroke-width="1.5" stroke-dasharray="4 3"`)
          + `<g class="late" ${delay}>${box(x, 96, size, 32, th.rt, 'rx="7"')}${text(mid, 117, 14, '#fff', n, { anchor: 'middle', bold: true })}</g>`;
      } else {
        s += box(x, 96, size, 32, th.soft, 'rx="7"') + text(mid, 117, 14, th.body, n, { anchor: 'middle', bold: true });
      }
    }
    return s;
  },

  // 628 active institutions, 173 of them with a verified student mail domain.
  varsityadda(th) {
    const cols = 40, pitch = 9.1;
    let on = '', off = '';
    for (let i = 0; i < 628; i++) {
      const col = Math.floor(i / 16), row = i % 16;
      const dot = `M${n1(col * pitch)},${n1(row * 8.1 + 3)}a2.9,2.9 0 1 0 5.8,0a2.9,2.9 0 1 0 -5.8,0z`;
      if (i < 173) on += dot; else off += dot;
    }
    return `<path d="${off}" fill="${th.mute}" opacity=".5"/><path d="${on}" fill="${th.rt}"/>`
      + `<circle cx="5" cy="143" r="4" fill="${th.rt}"/>${text(15, 148, 13, th.mute, '173 with verified student email')}`
      + text(cols * pitch - 6, 148, 13, th.mute, '628 institutions', { anchor: 'end' });
  },

  // Two people pay for the last unit at the same moment.
  intcart(th) {
    const pill = (x, y, w, label, fill, ink) => box(x, y, w, 36, fill, 'rx="18"') + text(x + w / 2, y + 23, 14, ink, label, { anchor: 'middle', bold: true });
    const a = 'M76,34H100Q112,34 116,46L122,62', b = 'M76,116H100Q112,116 116,104L122,88';
    return `<path d="${a}M${b.slice(1)}" fill="none" stroke="${th.mute}" stroke-width="2"/>`
      + `<path d="M218,62L224,46Q228,34 240,34H252" fill="none" stroke="${th.ts}" stroke-width="2.5"/>`
      + `<path d="M218,88L224,104Q228,116 240,116H252" fill="none" stroke="${th.mute}" stroke-width="2" stroke-dasharray="3 4"/>`
      + pill(0, 16, 76, 'Buyer 1', th.soft, th.body) + pill(0, 98, 76, 'Buyer 2', th.soft, th.body)
      + box(114, 48, 112, 54, th.panel, `rx="10" stroke="${th.ink}" stroke-width="2"`)
      + text(170, 72, 17, th.ink, '1 left', { anchor: 'middle', bold: true }) + text(170, 90, 12.5, th.mute, 'version check', { anchor: 'middle' })
      + pill(252, 16, 108, 'Order placed', th.ts, th.panel) + pill(252, 98, 108, 'Sold out', th.soft, th.mute)
      + `<circle class="moving" r="5" fill="${th.ts}"><animateMotion dur="3.6s" repeatCount="indefinite" path="${a}M218,62L224,46Q228,34 240,34H252" keyPoints="0;.52;.52;1;1" keyTimes="0;.35;.5;.8;1" calcMode="linear"/></circle>`;
  },

  // Row-level security: the same table, seen by one member.
  forumbd(th) {
    const rows = [['Your draft', 1], ['Private message', 0], ['Your report', 1], ['Moderator note', 0]];
    return rows.map(([label, mine], i) => {
      const y = i * 37;
      return box(0, y, 360, 31, mine ? th.soft : 'none', `rx="7" ${mine ? '' : `stroke="${th.edge}" stroke-dasharray="4 4"`}`)
        + text(14, y + 20.5, 14, mine ? th.ink : th.mute, label, { bold: !!mine })
        + text(346, y + 20.5, 13, mine ? th.ts : th.mute, mine ? 'visible' : 'hidden by Postgres', { anchor: 'end' });
    }).join('');
  },

  // The rule itself, with a bar that fills for a work session and then breaks.
  retinarest(th) {
    const col = [['20', 'minutes of work'], ['20', 'seconds of rest'], ['20', 'feet away']];
    return col.map(([n, label], i) => text(i * 128, 62, 68, i === 1 ? th.win : th.ink, n, { bold: true, extra: 'letter-spacing="-2"' })
      + text(i * 128 + 2, 86, 13, th.mute, label)).join('')
      + box(0, 116, 330, 10, th.soft, 'rx="5"') + `<g class="fill">${box(0, 116, 330, 10, th.mute, 'rx="5"')}</g>` + box(336, 116, 24, 10, th.win, 'rx="5"');
  },

  // Select, press, replaced.
  texai(th) {
    const before = 'can u send teh file tmrw', after = 'Can you send the file tomorrow?';
    const key = (x, w, label) => box(x, 56, w, 32, th.panel, `rx="7" stroke="${th.mute}" stroke-width="1.5"`) + text(x + w / 2, 77, 13.5, th.ink, label, { anchor: 'middle', bold: true });
    return box(0, 0, measure(before, 18) + 16, 34, th.win, 'rx="4" opacity=".28"') + text(8, 23, 18, th.body, before)
      + key(0, 48, 'Ctrl') + key(56, 42, 'Alt') + key(106, 34, 'G') + text(154, 77, 13, th.mute, 'a model on your own PC')
      + text(0, 129, 21, th.ink, after, { bold: true });
  },

  // Two exports overlap; the archive keeps each film once.
  movievault(th) {
    const poster = (slot, y, h, fill) => box(slot * 30.3, y, 26, h, fill, 'rx="4"');
    let s = '';
    for (let i = 0; i < 12; i++) {
      if (i < 8) s += poster(i, 0, 32, th.pg);
      if (i > 3) s += poster(i, 42, 32, th.ts);
      s += i < 4 ? poster(i, 98, 40, th.pg) : i > 7 ? poster(i, 98, 40, th.ts)
        : `<path d="M${n1(i * 30.3)},138V102a4,4 0 0 1 4,-4h22z" fill="${th.pg}"/><path d="M${n1(i * 30.3 + 26)},98V134a4,4 0 0 1 -4,4h-22z" fill="${th.ts}"/>`;
    }
    return s + text(8 * 30.3 + 6, 21, 14, th.body, 'IMDb', { bold: true }) + text(4 * 30.3 - 10, 63, 14, th.body, 'Letterboxd', { bold: true, anchor: 'end' });
  },
};

const PROJECTS = {
  thunder: { name: 'Thunder', wide: true, lines: ['ts', 'pg', 'rt'], stack: 'NestJS, Next.js, Kotlin, WebRTC',
    copy: 'The messenger my friends and I use every day. Every message has a number, so a phone that drops offline asks for exactly what it missed. Calls fall back to a relay when a carrier blocks them.' },
  varsityadda: { name: 'VarsityAdda', wide: true, lines: ['ts', 'pg', 'rt'], stack: 'React, Node.js, WebSockets',
    copy: 'Anonymous campus chat for students across Bangladesh. No ads, and no login to start talking. Chats live in memory and vanish when you leave, unless someone reports them.' },
  intcart: { name: 'IntCart', wide: true, lines: ['ts', 'pg'], stack: 'Next.js, Prisma',
    copy: 'The store and admin system behind my own e-commerce business. Two buyers can never take the same last item, and old invoices stay correct when prices change.' },
  forumbd: { name: 'Forum BD', lines: ['ts', 'pg'], stack: 'TanStack Start, Supabase',
    copy: 'A community forum for Bangladesh. The database itself decides who can read a row, so a bug in the app cannot leak one.' },
  retinarest: { name: 'RetinaRest', lines: ['ts', 'win'], stack: 'Electron, SQLite',
    copy: 'A Windows app that makes you look away from the screen. The timer survives a crash or a reboot.' },
  texai: { name: 'texAi', lines: ['win', 'ai'], stack: 'C#, .NET 8, Ollama',
    copy: 'Fixes the text you select, in any Windows app. It runs on a local model, so nothing you write leaves the machine.' },
  movievault: { name: 'MovieVault', lines: ['ts', 'pg'], stack: 'Next.js, TMDB',
    copy: 'Every film I have rated on IMDb and Letterboxd, merged into one searchable archive without duplicates.' },
};
export const CARD_IDS = Object.keys(PROJECTS);

function meta(x, y, id, th, data) {
  const { host, up } = data.service.stations.find((s) => s.id === id);
  const release = data.releases[id];
  const label = `${host}${release ? `  ${release.latest}` : ''}`;
  return `<circle cx="${x + 4}" cy="${y - 4.5}" r="4" fill="${up ? th.ts : th.win}"/>` + text(x + 15, y, 14, th.mute, label);
}

// The dots repeat the line colours of the map above, which ties the two together.
function footer(x, y, p, th, right) {
  let s = '';
  for (const k of p.lines) {
    s += `<circle cx="${n1(x + 5)}" cy="${y - 4.5}" r="5" fill="${th[k]}"/>` + text(x + 15, y, 13, th.body, LINES[k]);
    x += 15 + measure(LINES[k], 13) + 14;
  }
  // Three lines plus a stack is too much for a phone; the stack gives way.
  return x + measure(p.stack, 13) <= right ? s + text(right, y, 13, th.mute, p.stack, { anchor: 'end' }) : s;
}

const CSS = '@keyframes late{0%,12%{opacity:0}20%,100%{opacity:1}}.late{animation:late 6s infinite}'
  + '@keyframes fill{0%{transform:scaleX(0)}80%,100%{transform:scaleX(1)}}.fill{animation:fill 9s linear infinite}';

export function card(id, mode, theme, data) {
  const th = THEMES[theme], p = PROJECTS[id];
  const title = `${p.name}: ${p.copy}`;
  if (mode === 'wide' && p.wide) {
    const w = 840, h = 258, pad = 30, col = 372;
    const para = paragraph(pad, 108, col, 15.5, th.body, p.copy);
    return svg(w, h, title, panel(0, w, h, th)
      + text(pad, 54, 32, th.ink, p.name, { bold: true, extra: 'letter-spacing="-.6"' }) + meta(pad, 79, id, th, data)
      + para.body + footer(pad, h - 26, p, th, w - pad)
      + `<g transform="translate(${w - pad - ART.w},38)">${art[id](th)}</g>`, { css: CSS });
  }
  // Half-width cards leave their gutter on the inner side so the outer edges
  // line up with the full-width cards above.
  const half = mode === 'wide', w = half ? 418 : 360, pw = half ? 411 : 360;
  const left = ['forumbd', 'texai'].includes(id), px = half && !left ? 7 : 0;
  const pad = half ? 25 : 22, x = px + pad, inner = pw - pad * 2, k = inner / ART.w, artH = ART.h * k;
  const size = 15, titleY = pad + artH + 46;
  const para = paragraph(x, titleY + 53, inner, size, th.body, p.copy);
  // Fixed line counts keep the two cards in a row the same height.
  const lines = half ? 3 : para.count, footY = titleY + 53 + (lines - 1) * size * 1.5 + 32;
  const h = Math.round(footY + 22);
  return svg(w, h, title, panel(px, pw, h, th)
    + `<g transform="translate(${x},${pad}) scale(${k.toFixed(4)})">${art[id](th)}</g>`
    + text(x, titleY, 27, th.ink, p.name, { bold: true, extra: 'letter-spacing="-.5"' }) + meta(x, titleY + 23, id, th, data)
    + para.body + footer(x, footY, p, th, x + inner), { css: CSS });
}
