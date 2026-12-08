// Read-only helper: shows the parts of an ESPN game summary that scoring depends on.
// Example: /api/inspect?season=2025&type=3&week=1&team=CHI
import { getJson } from "../../../lib/espn";
export const dynamic = "force-dynamic";
const SITE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";
const int = (v, d) => (Number.isInteger(+v) && +v > 0 ? +v : d);

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const season = int(q.get("season"), 2025), type = int(q.get("type"), 3), week = int(q.get("week"), 1), team = (q.get("team") || "").toUpperCase();
  try {
    if (q.get("what") === "standings") { const d = await getJson(`https://site.api.espn.com/apis/v2/sports/football/nfl/standings?season=${season}`); return Response.json({ conferences: (d.children ?? []).map(c => ({ name: c.name, first_entries: (c.standings?.entries ?? []).slice(0, 3).map(e => ({ team: e.team?.abbreviation, stats: (e.stats ?? []).map(x => `${x.name}=${x.value}`) })) })) }); }
    const board = await getJson(`${SITE}/scoreboard?seasontype=${type}&week=${week}&dates=${season}`);
    const events = (board.events ?? []).map(e => ({ id: e.id, name: e.shortName, state: e.status?.type?.state }));
    const ev = (board.events ?? []).find(e => (e.competitions?.[0]?.competitors ?? []).some(c => c.team?.abbreviation === team));
    if (!ev) return Response.json({ note: "Add &team=ABBR to pick a game.", events });
    const s = await getJson(`${SITE}/summary?event=${ev.id}`);
    const cats = {};
    for (const b of s.boxscore?.players ?? []) for (const c of b.statistics ?? []) {
      if (!["fumbles", "kicking"].includes(c.name)) continue;
      (cats[c.name] ??= []).push({ team: b.team?.abbreviation, labels: c.labels, athletes: (c.athletes ?? []).map(a => ({ name: a.athlete?.displayName, stats: a.stats })) });
    }
    const plays = (s.scoringPlays ?? []).map(p => ({ team: p.team?.abbreviation, type: p.type?.text, text: p.text, period: p.period?.number, extra: Object.keys(p) }));
    return Response.json({
      game: ev.shortName,
      fumbles_and_kicking: cats,
      field_goal_plays: plays.filter(p => /field goal/i.test(`${p.type} ${p.text}`)).map(({ extra, ...r }) => r),
      two_point_candidates: plays.filter(p => /2-?\s?pt|two[- ]point|conversion/i.test(`${p.type} ${p.text}`)),
      all_scoring_plays: plays.map(({ extra, ...r }) => r),
      has_drives_data: !!s.drives, has_plays_data: !!s.plays,
    });
  } catch (e) { return Response.json({ error: String(e) }, { status: 502 }); }
}
