import { sql, init3 } from "../../lib/db";
import { loadPool } from "../../lib/pool";
import { maybeSync } from "../../lib/espn";
import { ROUNDS } from "../../data/season";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Stats() {
  await init3();
  await maybeSync();
  const { players: PLAYERS } = await loadPool();
  const pts = {}; (await sql`select tag, round, pts from player_points`).forEach(r => (pts[r.tag] ??= [0, 0, 0, 0])[r.round] = Number(r.pts));
  const rows = PLAYERS.filter(p => pts[p.tag]).map(p => ({ ...p, v: pts[p.tag], t: pts[p.tag].reduce((a, b) => a + b, 0) })).sort((a, b) => b.t - a.t);
  return (<div className="card"><p className="mute">Points pulled from ESPN, per player and round. Use this to spot-check against the box scores.</p>
    <table><thead><tr><th>Player</th>{ROUNDS.map(r => <th key={r}>{r}</th>)}<th>Total</th></tr></thead><tbody>
    {rows.map(p => <tr key={p.tag}><td>{p.name} <span className="mute">{p.pos} · {p.team}</span></td>{p.v.map((v, i) => <td key={i}>{v.toFixed(2)}</td>)}<td><b>{p.t.toFixed(2)}</b></td></tr>)}
    </tbody></table>{!rows.length && <p className="mute">No stats pulled yet.</p>}</div>);
}
