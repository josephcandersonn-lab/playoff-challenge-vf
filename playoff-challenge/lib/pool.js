// The player pool and seeds live in the database; before you save one, last season's defaults are used.
import { sql, init3 } from "./db";
import { PLAYERS, SEEDS } from "../data/season";
import { makeTag } from "./rules";

export async function loadPool() {
  await init3();
  const rows = await sql`select tag, name, pos, team from pool`;
  // The built-in pool is last season's field, so only use it when previewing that season.
  if (!rows.length) return Number(process.env.SEASON_YEAR || 2025) === 2025 ? { players: PLAYERS, seeds: SEEDS, custom: false } : { players: [], seeds: {}, custom: false };
  const s = await sql`select team, seed from seeds`;
  return { players: rows, seeds: Object.fromEntries(s.map(r => [r.team, r.seed])), custom: true };
}

export const poolToText = players => players.map(p => `${p.name}, ${p.pos}, ${p.team}`).join("\n");
export const seedsToText = seeds => Object.entries(seeds).sort((a, b) => a[1] - b[1]).map(([t, s]) => `${t} ${s}`).join("\n");

export function parseSeeds(text) {
  const out = {};
  for (const line of text.split("\n")) { const m = /^\s*([A-Za-z]{2,4})\s+(\d+)\s*$/.exec(line); if (m) out[m[1].toUpperCase()] = +m[2]; }
  return out;
}
export function parsePool(text) {
  const seen = new Set(), out = [];
  for (const line of text.split("\n")) {
    const [name, pos, team] = line.split(",").map(s => s.trim());
    if (!name || !["QB", "RB", "WR", "TE", "K", "C"].includes(pos?.toUpperCase()) || !team) continue;
    const p = { name, pos: pos.toUpperCase(), team: team.toUpperCase() }, tag = makeTag(p.pos, name);
    if (!seen.has(tag)) { seen.add(tag); out.push({ tag, ...p }); }
  }
  return out;
}
export async function savePool(players, seeds) {
  await init3();
  await sql`delete from pool`; await sql`delete from seeds`;
  await Promise.all([...players.map(p => sql`insert into pool(tag, name, pos, team) values(${p.tag}, ${p.name}, ${p.pos}, ${p.team})`),
    ...Object.entries(seeds).map(([t, s]) => sql`insert into seeds(team, seed) values(${t}, ${s})`)]);
}

// Draft from ESPN: each team's head coach plus every QB, RB, WR, TE and kicker on its roster.
const SITE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";
const KEEP = new Set(["QB", "RB", "WR", "TE", "K"]);
const getJson = async u => { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error(`ESPN ${r.status}`); return r.json(); };

export async function buildFromEspn(seeds) {
  const list = (await getJson(`${SITE}/teams`)).sports?.[0]?.leagues?.[0]?.teams?.map(t => t.team) ?? [];
  const lines = [], notes = [];
  for (const abbr of Object.keys(seeds)) {
    const t = list.find(x => x.abbreviation === abbr);
    if (!t) { notes.push(`Team ${abbr} not found on ESPN`); continue; }
    const roster = await getJson(`${SITE}/teams/${t.id}/roster`);
    const c = roster.coach?.[0]; if (c) lines.push(`${c.firstName} ${c.lastName}, C, ${abbr}`); else notes.push(`No coach found for ${abbr}`);
    const found = (roster.athletes ?? []).flatMap(g => g.items ?? [g])
      .map(a => ({ name: a.displayName ?? a.fullName, pos: ({ PK: "K" })[a.position?.abbreviation] ?? a.position?.abbreviation }))
      .filter(a => a.name && KEEP.has(a.pos));
    if (!found.length) notes.push(`No players found for ${abbr}`);
    found.forEach(p => lines.push(`${p.name}, ${p.pos}, ${abbr}`));
  }
  return { text: lines.join("\n"), notes };
}
