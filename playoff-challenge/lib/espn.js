// Pulls box scores from ESPN's public (unofficial) JSON and turns them into fantasy points.
import { loadPool } from "./pool";
import { sql, init2 } from "./db";

const SITE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
const num = v => parseFloat(String(v ?? "0").replace(/,/g, "")) || 0;
const r2 = x => Math.round(x * 100) / 100;
const FUMBLE_COL = process.env.FUMBLES === "total" ? "FUM" : "LOST";
// ESPN postseason weeks: 1 Wild Card, 2 Divisional, 3 Conference, 5 Super Bowl (4 is the Pro Bowl)
const ROUND_WEEKS = [[0, 1], [1, 2], [2, 3], [3, 5]];

export async function getJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`ESPN ${res.status} for ${url}`);
  return res.json();
}

// summary = ESPN game summary JSON. Returns { TAG: points } for every pool player who appears.
export function scoreGame(summary, players) {
  const IDX = Object.fromEntries(players.filter(p => p.pos !== "C").map(p => [norm(p.name) + p.team, p]));
  const acc = {}; // key -> { tag, ...raw stats }
  const kickers = {}; // team -> key
  for (const block of summary?.boxscore?.players ?? []) {
    const team = block.team?.abbreviation;
    for (const cat of block.statistics ?? []) {
      for (const a of cat.athletes ?? []) {
        const p = IDX[norm(a.athlete?.displayName ?? "") + team];
        if (!p) continue;
        const row = Object.fromEntries((cat.labels ?? []).map((l, i) => [l, a.stats?.[i]]));
        const s = (acc[p.tag] ??= { p, passYds: 0, passTD: 0, int: 0, rushYds: 0, rushTD: 0, rec: 0, recYds: 0, recTD: 0, fum: 0, fg: 0, fgAtt: 0, xp: 0, bonus: 0 });
        if (cat.name === "passing") { s.passYds += num(row.YDS); s.passTD += num(row.TD); s.int += num(row.INT); }
        if (cat.name === "rushing") { s.rushYds += num(row.YDS); s.rushTD += num(row.TD); }
        if (cat.name === "receiving") { s.rec += num(row.REC); s.recYds += num(row.YDS); s.recTD += num(row.TD); }
        if (cat.name === "fumbles") s.fum += num(row[FUMBLE_COL]);
        if (cat.name === "kicking") {
          const [fg, att] = String(row.FG ?? "0/0").split("/"); s.fg += num(fg); s.fgAtt += num(att);
          s.xp += num(String(row.XP ?? "0/0").split("/")[0]); kickers[team] = p.tag;
        }
      }
    }
  }
  for (const play of summary?.scoringPlays ?? []) { // +2 for each made field goal of 50+ yards
    const m = /(\d+)\s*Yd Field Goal/i.exec(play.text ?? "");
    const k = kickers[play.team?.abbreviation];
    if (m && +m[1] >= 50 && k) acc[k].bonus += 2;
  }
  const out = {};
  for (const [tag, s] of Object.entries(acc)) {
    out[tag] = r2(s.p.pos === "K" ? s.xp + 3 * s.fg - 2 * (s.fgAtt - s.fg) + s.bonus
      : (s.p.pos === "TE" ? 1.75 * s.rec + 0.15 * s.recYds : s.rec + 0.1 * s.recYds) + 6 * s.recTD
        + 0.04 * s.passYds + 4 * s.passTD - 2 * s.int + 0.1 * s.rushYds + 6 * s.rushTD - s.fum);
  }
  return out;
}

export async function syncSeason(year) {
  await init2();
  const { players } = await loadPool();
  const report = { games: 0, final: 0, players: 0 };
  for (const [round, week] of ROUND_WEEKS) {
    const sb = await getJson(`${SITE}/scoreboard?seasontype=3&week=${week}&dates=${year}`);
    for (const ev of sb.events ?? []) {
      if (ev.status?.type?.state === "pre") continue;
      report.games++;
      const pts = scoreGame(await getJson(`${SITE}/summary?event=${ev.id}`), players);
      await Promise.all(Object.entries(pts).map(([tag, v]) =>
        sql`insert into player_points(tag, round, pts) values(${tag}, ${round}, ${v}) on conflict (tag, round) do update set pts = excluded.pts`));
      report.players += Object.keys(pts).length;
      if (ev.status?.type?.state === "post") {
        const teams = ev.competitions?.[0]?.competitors ?? [], w = teams.find(t => t.winner), l = teams.find(t => !t.winner);
        if (w && l) { report.final++;
          await sql`insert into games(round, winner, loser) values(${round}, ${w.team.abbreviation}, ${l.team.abbreviation}) on conflict (round, winner) do nothing`; }
      }
    }
  }
  await sql`insert into meta(k, v) values('last_sync', ${String(Date.now())}) on conflict (k) do update set v = excluded.v`;
  return report;
}

// Called by the leaderboard: refreshes at most every 2 minutes, never throws.
export async function maybeSync() {
  const year = process.env.SEASON_YEAR;
  if (!year) return;
  try {
    await init2();
    const [m] = await sql`select v from meta where k = 'last_sync'`;
    if (m && Date.now() - Number(m.v) < 120000) return;
    await sql`insert into meta(k, v) values('last_sync', ${String(Date.now())}) on conflict (k) do update set v = excluded.v`;
    await syncSeason(year);
  } catch (e) { console.error("sync failed", e); }
}
