// Shared drawing kit: colours, type and the few shapes every panel is made of.
import { readFileSync } from 'node:fs';

const here = (p) => new URL(p, import.meta.url);

export const THEMES = {
  dark: {
    ink: '#f0f3f6', body: '#b9c2cc', mute: '#8b949e', panel: '#141a21', edge: '#2a323c', soft: '#222a33',
    river: '#13263a', riverInk: '#6f9cc4', stop: '#ffffff', ring: '#0d1117',
    ts: '#2fb36d', pg: '#4493f8', rt: '#f0524b', win: '#e3a008', ai: '#8b949e',
  },
  light: {
    ink: '#1b2027', body: '#434c57', mute: '#5d6772', panel: '#f8f9fb', edge: '#d5dbe2', soft: '#e6eaef',
    river: '#dcebf7', riverInk: '#3b6a93', stop: '#ffffff', ring: '#1b2027',
    ts: '#12824a', pg: '#0b66d8', rt: '#cf222e', win: '#a86400', ai: '#5d6772',
  },
};
export const LINES = { ts: 'TypeScript', pg: 'PostgreSQL', rt: 'Real time', win: 'Windows', ai: 'AI' };

export const n1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// GitHub serves images in isolation, so a linked webfont never loads. Inlining
// the subset is the only way the lettering looks the same on every machine.
const face = (family, weight, name) =>
  `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(here(`./fonts/${name}.woff2`)).toString('base64')})}`;
const LATIN = face('L', 400, 'latin-400') + face('L', 700, 'latin-700');

export function svg(w, h, title, body, { css = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title>`
    + `<style>${LATIN}text{font-family:L,sans-serif}.b{font-weight:700}${css}`
    + `@media(prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}}</style>${body}</svg>\n`;
}

export const text = (x, y, size, fill, str, { bold = false, anchor = 'start', extra = '' } = {}) =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" class="${bold ? 'b' : ''}" ${extra}>${esc(str)}</text>`;

// SVG cannot wrap text, so line breaks come from the font's own advance widths.
const WIDTHS = JSON.parse(readFileSync(here('./fonts/widths.json'), 'utf8'));
export const measure = (str, size, bold = false) =>
  ([...str].reduce((sum, ch) => sum + (WIDTHS[bold ? 700 : 400][ch] ?? 600), 0) * size) / 1000;

export function paragraph(x, y, width, size, fill, str, leading = 1.5) {
  const lines = [''];
  for (const word of str.split(' ')) {
    const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (measure(longer, size) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return { count: lines.length, body: lines.map((l, i) => text(x, y + i * size * leading, size, fill, l)).join('') };
}

export const panel = (x, w, h, th) =>
  `<rect x="${x + 0.5}" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${th.panel}" stroke="${th.edge}"/>`;
