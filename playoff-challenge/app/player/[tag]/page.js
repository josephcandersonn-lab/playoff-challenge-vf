import Link from "next/link";
import { notFound } from "next/navigation";
import { loadBoard } from "../../../lib/board";
import { coachResult } from "../../../lib/rules";
import { POS_NAMES, num, statLine } from "../../../lib/format";
import { ROUNDS } from "../../../data/season";
import TeamBadge from "../../../components/TeamBadge";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function PlayerPage({ params }) {
  const tag = decodeURIComponent(params.tag);
  const b = await loadBoard();
  const p = b.playerRows.find(x => x.tag === tag);
  if (!p) notFound();

  const detail = [0, 1, 2, 3].map(i => {
    const pts = p.rounds[i];
    if (p.pos === "C") { const res = coachResult(p.team, i, b.games, b.seeds); return { pts, played: !!res, text: res ? res.label : (b.rounds[i].started ? "No game this round" : "Not played yet") }; }
    const s = b.stats[`${p.tag}:${i}`];
    if (s) return { pts, played: true, text: statLine(p.pos, s) || "On the field, no scoring stats" };
    const inGame = b.games[i].some(([w, l]) => w === p.team || l === p.team);
    if (!b.rounds[i].started) return { pts, played: false, text: "Not played yet" };
    return { pts, played: false, text: inGame ? "No stats recorded" : b.rounds[i].done ? "Team did not play this round" : "Waiting on the game" };
  });
  const max = Math.max(...p.rounds, 0);
  const pickers = b.entries.filter(e => e.tags.includes(tag));
  const pct = b.entries.length ? Math.round((p.owned / b.entries.length) * 100) : 0;

  return (<>
    <section className="pagehead"><div className="wrap phead">
      <TeamBadge team={p.team} size="xl" />
      <div>
        <h1>{p.name}</h1>
        <p className="sub">{POS_NAMES[p.pos]} for {p.team}{p.seed ? `, the No. ${p.seed} seed` : ""}</p>
        {b.anyStarted && <span className={`chip-status ${p.out ? "out" : ""}`}>{p.out ? "Eliminated" : "Still in the playoffs"}</span>}
      </div>
      <div className="bigtotal"><span>{num(p.total)}</span><small>fantasy points</small></div>
    </div></section>
    <div className="wrap board-wrap">
      <section className="panel" aria-labelledby="by-round">
        <h2 id="by-round">Round by round</h2>
        <ol className="drive">
          {detail.map((d, i) => (<li key={i} className={d.played ? "" : "idle"}>
            <span className="dr-name">{ROUNDS[i]}</span>
            <span className="dr-text">{d.text}</span>
            <span className="dr-pts">{d.played || d.pts ? num(d.pts) : "–"}</span>
            <span className="dr-bar" style={{ "--w": max > 0 ? `${(Math.max(0, d.pts) / max) * 100}%` : "0%" }} aria-hidden="true" />
          </li>))}
        </ol>
      </section>
      <section className="panel" aria-labelledby="picked">
        <h2 id="picked">{b.entries.length ? `Picked by ${p.owned} of ${b.entries.length} teams (${pct}%)` : "Not picked yet"}</h2>
        <div className="meter" role="img" aria-label={`${pct} percent of teams`}><span style={{ width: `${pct}%` }} /></div>
        {pickers.length > 0 && <ul className="pickers">{pickers.slice(0, 40).map(e => (
          <li key={e.id}><Link href={`/entry/${e.id}`} prefetch={false}><span className="prank">{e.rank}</span>{e.team}<span className="owner"> {e.owner}</span></Link></li>))}</ul>}
      </section>
      <p className="back"><Link href="/players" prefetch={false}>Back to all players</Link></p>
    </div>
  </>);
}
