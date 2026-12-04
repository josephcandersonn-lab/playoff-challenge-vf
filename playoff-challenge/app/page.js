import { sql, init3 } from "../lib/db";
import { loadPool } from "../lib/pool";
import { maybeSync } from "../lib/espn";
import { byTag, rosterRounds } from "../lib/rules";
import { ROUNDS } from "../data/season";
export const dynamic = "force-dynamic";

export default async function Board() {
  await init3();
  await maybeSync();
  const { players, seeds } = await loadPool(), BY_TAG = byTag(players);
  const entries = await sql`select owner, team, tags from entries`;
  const points = Object.fromEntries((await sql`select tag, round, pts from player_points`).map(r => [`${r.tag}:${r.round}`, r.pts]));
  const games = [[], [], [], []];
  (await sql`select round, winner, loser from games`).forEach(g => games[g.round].push([g.winner, g.loser]));
  const [m] = await sql`select v from meta where k = 'last_sync'`;
  const rows = entries.map(e => { const r = rosterRounds(e.tags, points, games, seeds, players); return { ...e, r, total: Math.round(r.reduce((a, b) => a + b, 0) * 100) / 100 }; })
    .sort((a, b) => b.total - a.total);
  return (<><div className="card"><table><thead><tr><th>Team</th>{ROUNDS.map(r => <th key={r}>{r}</th>)}<th>Total</th></tr></thead><tbody>
    {rows.map((e, i) => (<tr key={i}><td><details><summary><b>{i + 1}. {e.team}</b> <span className="mute">{e.owner}</span></summary>
      <div className="mute">{e.tags.map(t => BY_TAG[t]?.name ?? "?").join(", ")}</div></details></td>
      {e.r.map((v, j) => <td key={j}>{v.toFixed(2)}</td>)}<td><b>{e.total.toFixed(2)}</b></td></tr>))}
    </tbody></table>{!rows.length && <p className="mute">No entries yet.</p>}</div>
    <p className="mute">{m ? `Stats last updated ${new Date(Number(m.v)).toLocaleString("en-US", { timeZone: "America/New_York" })} ET. ` : ""}Scores refresh automatically during games.</p></>);
}
