// The current playoff picture (top 7 seeds per conference) and regular-season fantasy points for those teams' players.
import { sql, init4 } from "./db";
import { getJson, scoreGame } from "./espn";
import { makeTag } from "./rules";

const API = "https://site.api.espn.com/apis/v2/sports/football/nfl";
const SITE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";
const KEEP = new Set(["QB", "RB", "WR", "TE", "K"]);
const CHUNK = 30, BUDGET_MS = 40000; // box scores fetched in parallel chunks, up to this much time per refresh
const setMeta = (k, v) => sql`insert into meta(k, v) values(${k}, ${String(v)}) on conflict (k) do update set v = excluded.v`;
const getMeta = async k => (await sql`select v from meta where k = ${k}`)[0]?.v;
const fresh = async (k, ms) => { const v = await getMeta(k); return v && Date.now() - Number(v) < ms; };

export function pictureYear() { const d = new Date(); return Number(process.env.PICTURE_YEAR) || (d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1); }

const stat = (e, name) => { const s = (e.stats ?? []).find(x => x.name === name || x.type === name); return s ? Number(s.value) : null; };

async function refreshStandings(year) {
  const data = await getJson(`${API}/standings?season=${year}`);
  const rows = [];
  for (const conf of data.children ?? []) {
    const c = /afc|american/i.test(`${conf.abbreviation} ${conf.name}`) ? "AFC" : "NFC";
    const entries = (conf.standings?.entries ?? []).map(e => {
      const w = stat(e, "wins") ?? 0, l = stat(e, "losses") ?? 0, t = stat(e, "ties") ?? 0;
      return { team: e.team.abbreviation, tid: e.team.id, name: e.team.displayName, conf: c, seed: stat(e, "playoffSeed"), w, l, t, pct: (w + t / 2) / Math.max(1, w + l + t) };
    });
    const hasSeeds = entries.some(e => e.seed > 0);
    // If ESPN gives no seeds, fall back to best record (ignores division winners, so it is only an approximation).
    const ranked = hasSeeds ? entries.filter(e => e.seed > 0).sort((a, b) => a.seed - b.seed) : entries.sort((a, b) => b.pct - a.pct).map((e, i) => ({ ...e, seed: i + 1 }));
    rows.push(...ranked.filter(e => e.seed <= 7));
  }
  if (!rows.length) throw new Error("ESPN returned no standings");
  await sql`delete from picture`;
  await sql`insert into picture(team, tid, name, conf, seed, w, l, t)
    select * from unnest(${rows.map(r => r.team)}::text[], ${rows.map(r => String(r.tid))}::text[], ${rows.map(r => r.name)}::text[], ${rows.map(r => r.conf)}::text[], ${rows.map(r => r.seed)}::int[], ${rows.map(r => r.w)}::int[], ${rows.map(r => r.l)}::int[], ${rows.map(r => r.t)}::int[])`;
  return rows;
}

async function refreshRosters(teams) {
  const lists = await Promise.all(teams.map(async t => {
    const roster = await getJson(`${SITE}/teams/${t.tid}/roster`);
    return (roster.athletes ?? []).flatMap(g => g.items ?? [g]).map(a => {
      const name = a.displayName ?? a.fullName, pos = ({ PK: "K" })[a.position?.abbreviation] ?? a.position?.abbreviation;
      return { name, pos, team: t.team };
    }).filter(a => a.name && KEEP.has(a.pos)).map(a => ({ ...a, tag: makeTag(a.pos, a.name) }));
  }));
  const all = lists.flat();
  await sql`delete from picture_players`;
  if (all.length) await sql`insert into picture_players(tag, name, pos, team)
    select distinct on (u.tag) u.tag, u.name, u.pos, u.team from unnest(${all.map(p => p.tag)}::text[], ${all.map(p => p.name)}::text[], ${all.map(p => p.pos)}::text[], ${all.map(p => p.team)}::text[]) as u(tag, name, pos, team)`;
}

async function syncGames(year, teams) {
  const set = new Set(teams.map(t => t.team));
  const weeks = Array.from({ length: 18 }, (_, i) => i + 1);
  const boards = await Promise.all(weeks.map(async w => ({ w, events: (await getJson(`${SITE}/scoreboard?seasontype=2&week=${w}&dates=${year}`).catch(() => ({}))).events ?? [] })));
  const done = new Set((await sql`select event from season_events`).map(r => r.event));
  const todo = boards.flatMap(b => b.events.filter(ev => ev.status?.type?.state === "post" && !done.has(String(ev.id))
    && (ev.competitions?.[0]?.competitors ?? []).some(c => set.has(c.team?.abbreviation))).map(ev => ({ w: b.w, ev })));
  const players = await sql`select tag, name, pos, team from picture_players`;
  const t0 = Date.now(), results = [];
  for (let i = 0; i < todo.length && Date.now() - t0 < BUDGET_MS; i += CHUNK) {
    results.push(...await Promise.all(todo.slice(i, i + CHUNK).map(async ({ w, ev }) => {
      const sum = await getJson(`${SITE}/summary?event=${ev.id}`);
      const abbrs = (ev.competitions?.[0]?.competitors ?? []).map(c => c.team?.abbreviation);
      return { w, id: String(ev.id), abbrs, scored: scoreGame(sum, players) };
    })));
  }
  const byTag = Object.fromEntries(players.map(p => [p.tag, p]));
  const tags = [], evs = [], wks = [], pts = [], stats = [];
  for (const g of results) for (const [tag, v] of Object.entries(g.scored)) {
    const opp = g.abbrs.find(a => a !== byTag[tag]?.team) ?? "";
    tags.push(tag); evs.push(g.id); wks.push(g.w); pts.push(v.pts); stats.push(JSON.stringify({ ...v.stats, week: g.w, opp }));
  }
  if (tags.length) await sql`insert into season_pts(tag, event, week, pts, stats)
    select u.tag, u.event, u.week, u.pts, u.stat::jsonb from unnest(${tags}::text[], ${evs}::text[], ${wks}::int[], ${pts}::numeric[], ${stats}::text[]) as u(tag, event, week, pts, stat)
    on conflict (tag, event) do update set pts = excluded.pts, stats = excluded.stats`;
  if (results.length) await sql`insert into season_events(event, week) select * from unnest(${results.map(r => r.id)}::text[], ${results.map(r => r.w)}::int[]) on conflict do nothing`;
  return { total: todo.length + done.size, remaining: Math.max(0, todo.length - results.length) };
}

// Refreshes standings (every 30 min), rosters (daily) and a batch of box scores (every 2 min), then returns everything the pages need.
export async function loadPicture() {
  const year = pictureYear();
  await init4();
  let error = null, progress = null;
  try {
    if (!(await fresh("picture_standings", 30 * 60000))) { await refreshStandings(year); await setMeta("picture_standings", Date.now()); }
    const teams = await sql`select team, tid, name, conf, seed, w, l, t from picture order by conf, seed`;
    if (!(await fresh("picture_rosters", 24 * 3600000)) || !(await sql`select 1 from picture_players limit 1`).length) { await refreshRosters(teams); await setMeta("picture_rosters", Date.now()); }
    const left = Number(await getMeta("picture_left") ?? 0);
    if (!(await fresh("picture_games", left > 0 ? 20000 : 120000))) { await setMeta("picture_games", Date.now()); progress = await syncGames(year, teams); await setMeta("picture_left", progress.remaining); }
  } catch (e) { console.error("picture sync failed", e); error = String(e?.message ?? e).slice(0, 300); }
  const teams = await sql`select team, name, conf, seed, w, l, t from picture order by conf, seed`;
  const set = new Set(teams.map(t => t.team));
  const [players, logs, ev] = await Promise.all([
    sql`select tag, name, pos, team from picture_players`,
    sql`select tag, week, pts, stats from season_pts order by week`,
    sql`select count(*)::int as n from season_events`,
  ]);
  const by = {};
  for (const l of logs) (by[l.tag] ??= []).push({ week: l.week, pts: Number(l.pts), stats: typeof l.stats === "string" ? JSON.parse(l.stats) : l.stats });
  const rows = players.filter(p => set.has(p.team) && by[p.tag]).map(p => {
    const log = by[p.tag], season = {};
    for (const g of log) for (const [k, v] of Object.entries(g.stats)) if (typeof v === "number" && k !== "week") season[k] = (season[k] || 0) + v;
    const total = Math.round(log.reduce((a, g) => a + g.pts, 0) * 100) / 100;
    return { ...p, games: log.length, season, log, total, avg: Math.round((total / log.length) * 100) / 100 };
  }).sort((a, b) => b.total - a.total);
  return { year, teams, rows, error, progress, gamesLoaded: ev[0].n };
}
