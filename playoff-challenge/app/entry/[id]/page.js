import Link from "next/link";
import { notFound } from "next/navigation";
import { loadBoard } from "../../../lib/board";
import { num } from "../../../lib/format";
import { SLOTS } from "../../../data/season";
import TeamBadge from "../../../components/TeamBadge";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function EntryPage({ params }) {
  const id = Number(params.id);
  const b = await loadBoard();
  const e = b.entries.find(x => x.id === id);
  if (!e) notFound();
  const PR = Object.fromEntries(b.playerRows.map(p => [p.tag, p]));
  return (<>
    <section className="pagehead"><div className="wrap phead">
      <span className="bigrank" aria-label={`Rank ${e.rank}`}>{e.rank}</span>
      <div><h1>{e.team}</h1><p className="sub">Entered by {e.owner}. Ranked {e.rank} of {b.entries.length}.</p></div>
      <div className="bigtotal"><span>{num(e.total)}</span><small>fantasy points</small></div>
    </div></section>
    <div className="wrap board-wrap">
      <section className="board" aria-label="Roster">
        <div className="rrow head" aria-hidden="true"><span className="slot">Slot</span><span /><span>Player</span>{b.rounds.map(r => <span key={r.name} className="cell">{r.name}</span>)}<span className="cell">Total</span></div>
        {SLOTS.map(([label], i) => {
          const p = PR[e.tags[i]];
          if (!p) return (<div key={label} className="rrow"><span className="slot">{label}</span><span /><span className="who"><span className="team-name">Player no longer in the pool</span></span></div>);
          return (<Link key={label} href={`/player/${encodeURIComponent(p.tag)}`} prefetch={false} className={`rrow ${p.out ? "out" : ""}`}>
            <span className="slot">{label}</span>
            <TeamBadge team={p.team} />
            <span className="who"><span className="team-name">{p.name}</span><span className="owner"><span className="slot-inline">{label}</span>{p.out ? " Eliminated" : ""}</span></span>
            {p.rounds.map((v, j) => <span key={j} className={`cell ${v ? "" : "zero"}`}>{v ? num(v) : "–"}</span>)}
            <span className="total">{num(p.total)}</span>
          </Link>);
        })}
        <div className="rrow foot-row"><span className="slot" /><span /><span className="who"><span className="team-name">Team total</span></span>
          {e.rounds.map((v, j) => <span key={j} className="cell"><b>{num(v)}</b></span>)}<span className="total">{num(e.total)}</span></div>
      </section>
      <p className="back"><Link href="/" prefetch={false}>Back to the leaderboard</Link></p>
    </div>
  </>);
}
