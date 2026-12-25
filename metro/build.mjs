// Draws every image in the README from data.json. No dependencies, no network,
// no clock: the same data always produces the same bytes, so a scheduled run
// with nothing new leaves nothing to commit.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CARD_IDS, card } from './cards.mjs';
import { map } from './map.mjs';
import { AWARD_IDS, CONTACT_IDS, activity, award, contact, toolbox } from './panels.mjs';

const here = (p) => new URL(p, import.meta.url);
const data = JSON.parse(readFileSync(here('./data.json'), 'utf8'));
mkdirSync(here('./out/'), { recursive: true });

for (const mode of ['wide', 'tall']) {
  for (const theme of ['dark', 'light']) {
    const save = (name, body) => writeFileSync(here(`./out/${name}-${mode}-${theme}.svg`), body);
    save('map', map(mode, theme));
    save('activity', activity(mode, theme, data));
    save('toolbox', toolbox(mode, theme));
    for (const id of CARD_IDS) save(`card-${id}`, card(id, mode, theme, data));
    for (const id of CONTACT_IDS) save(`contact-${id}`, contact(id, mode, theme));
    for (const id of AWARD_IDS) save(`award-${id}`, award(id, mode, theme));
  }
}
