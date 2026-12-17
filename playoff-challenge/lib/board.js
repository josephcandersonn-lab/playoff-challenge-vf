import { sql, init3 } from "./db";
import { loadPool } from "./pool";
import { maybeSync } from "./espn";
import { byTag, rosterRounds, coachPts } from "./rules";
import { ROUNDS } from "../data/season";

export const EXPECTED_GAMES = [6, 4, 2, 1]; // games per playoff round
const r2 = x => Math.round(x * 100) / 100;

// Everything the pages need, computed once per request.
export async function loadBoard({ sync = true } = {}) {
  await init3();
  const { players, seeds } = await loadPool();
  if (sync && players.length) await maybeSync(); // nothing to score until the playoff field is saved
  const [entryRows, ptRows, gameRows, metaRows] = await Promise.all([
    sql`select id, owner, team, tags from entries`,
    sql`select tag, round, pts, stats from player_points`,
    sql`select round, winner, loser from games`,
    sql`select k, v from meta`,
  ]);
  const BY = byTag(players);
  const points = {}, stats = {};
  for (const r of ptRows) {
    points[`${r.tag}:${r.round}`] = Number(r.pts);
    if (r.stats) stats[`${r.tag}:${r.round}`] = typeof r.stats === "string" ? JSON.parse(r.stats) : r.stats;
  }
  const games = [[], [], [], []];
  gameRows.forEach(g => games[g.round].push([g.winner, g.loser]));
  const out = new Set(gameRows.map(g => g.loser));
  const meta = Object.fromEntries(metaRows.map(r => [r.k, r.v]));
  const rep = meta.last_report ? JSON.parse(meta.last_report) : null;
  const rounds = ROUNDS.map((name, i) => ({ name, started: ptRows.some(r => r.round === i) || games[i].length > 0, done: games[i].length >= EXPECTED_GAMES[i] }));

  const entries = entryRows.map(e => {
    const r = rosterRounds(e.tags, points, games, seeds, players);
    return { id: e.id, owner: e.owner, team: e.team, tags: e.tags, rounds: r, total: r2(r.reduce((a, b) => a + b, 0)) };
  }).sort((a, b) => b.total - a.total || a.team.localeCompare(b.team));
  entries.forEach((e, i) => { e.rank = i > 0 && e.total === entries[i - 1].total ? entries[i - 1].rank : i + 1; });

  const owned = {};
  entries.forEach(e => e.tags.forEach(t => { owned[t] = (owned[t] || 0) + 1; }));
  const playerRows = players.map(p => {
    const rr = [0, 1, 2, 3].map(i => (p.pos === "C" ? coachPts(p.team, i, games, seeds) : points[`${p.tag}:${i}`] || 0));
    return { tag: p.tag, name: p.name, pos: p.pos, team: p.team, rounds: rr.map(r2), total: r2(rr.reduce((a, b) => a + b, 0)),
      owned: owned[p.tag] || 0, out: out.has(p.team), seed: seeds[p.team] ?? null };
  });

  const y = Number(process.env.SEASON_YEAR);
  return {
    players, BY, seeds, entries, playerRows, points, stats, games, out, rounds, meta, rep,
    title: y ? `${y + 1} NFL Playoff Challenge` : "NFL Playoff Challenge",
    champion: games[3][0]?.[0] ?? null,
    anyStarted: rounds.some(r => r.started),
  };
}

export function lockText() {
  const t = Date.parse(process.env.ENTRY_LOCK || "");
  if (!t) return null;
  const when = new Date(t).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  return { open: Date.now() < t, when: `${when} ET` };
}
