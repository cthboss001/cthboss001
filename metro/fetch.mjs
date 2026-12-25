// Refreshes data.json. Each source fails on its own: an API outage keeps the
// last good numbers instead of publishing a blank or half-empty chart.
import { readFileSync, writeFileSync } from 'node:fs';

const LOGIN = 'cthboss001';
const file = new URL('./data.json', import.meta.url);
const token = process.env.GITHUB_TOKEN;
const auth = token ? { authorization: `Bearer ${token}` } : {};

let old = {};
try { old = JSON.parse(readFileSync(file, 'utf8')); } catch { /* first run */ }

async function getJson(url, init = {}) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res.json();
}
const github = (path) => getJson(`https://api.github.com${path}`, { headers: auth });

async function contributions() {
  const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{
    totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const body = await getJson('https://api.github.com/graphql', {
    method: 'POST', headers: auth, body: JSON.stringify({ query }),
  });
  if (body.errors) throw new Error(body.errors[0].message);
  const cal = body.data.user.contributionsCollection.contributionCalendar;
  // The window slides one day at a time, so losing half the total overnight
  // means the token cannot see private counts, not that the work vanished.
  if (cal.totalContributions < (old.contributions?.total ?? 0) / 2) throw new Error('total halved');
  return {
    total: cal.totalContributions,
    // One count per day, in date order. The calendar's first day fixes every date.
    start: cal.weeks[0].contributionDays[0].date,
    days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)),
  };
}

async function releases() {
  const out = {};
  for (const [id, repo] of [['retinarest', 'Retina-Rest-Releases'], ['texai', 'texai']]) {
    const list = await github(`/repos/${LOGIN}/${repo}/releases?per_page=100`);
    out[id] = { count: list.length, latest: list[0].tag_name };
  }
  return out;
}

// Up means the server answered. A 403 to a datacentre address is still an
// answer; only a 5xx or silence, three times over, counts as down.
async function isUp(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (res.status < 500 && res.status !== 404) return true;
    } catch { /* try again */ }
  }
  return false;
}

async function service() {
  const urls = {
    thunder: 'https://www.thunderchat.tech',
    varsityadda: 'https://varsityadda.online',
    forumbd: 'https://forumbd.online',
    intcart: 'https://www.intcart.shop',
    retinarest: 'https://tazim.dev/retinarest',
    texai: 'https://github.com/cthboss001/texai',
    movievault: 'https://movies.tazim.dev',
  };
  const stations = await Promise.all(Object.entries(urls).map(async ([id, url]) => ({
    id, host: id === 'texai' ? 'GitHub releases' : url.replace(/^https:\/\/(www\.)?/, ''), up: await isUp(url),
  })));
  // Every site down at once is our network, not theirs.
  if (!stations.some((s) => s.up)) throw new Error('nothing reachable');
  return { checked: new Date().toISOString().slice(0, 10), stations };
}

const sources = { contributions, releases, service };
const results = await Promise.allSettled(Object.values(sources).map((load) => load()));
const data = {};
Object.keys(sources).forEach((name, i) => {
  const r = results[i];
  if (r.status === 'rejected') console.warn(`${name}: kept previous data (${r.reason.message})`);
  data[name] = r.status === 'fulfilled' ? r.value : old[name];
  if (!data[name]) throw new Error(`${name}: no data and nothing to fall back on`);
});
writeFileSync(file, `${JSON.stringify(data)}\n`);
