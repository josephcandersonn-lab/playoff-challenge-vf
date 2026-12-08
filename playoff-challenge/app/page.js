import Link from "next/link";
import { loadBoard, lockText } from "../lib/board";
import { num } from "../lib/format";
import BoardTable from "../components/BoardTable";
import RoundTracker from "../components/RoundTracker";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Home() {
  const b = await loadBoard();
  const lead = b.entries[0], lock = lockText();
  const when = b.meta.last_sync ? new Date(Number(b.meta.last_sync)).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
  return (<>
    <section className="hero">
      <div className="wrap">
        <h1>{b.title}</h1>
        <p className="lede">{lock ? (lock.open ? `Entries close ${lock.when}. ` : "Entries are closed. ") : ""}Your players score until their team is eliminated.</p>
        <RoundTracker rounds={b.rounds} champion={b.champion} />
        {lead && b.anyStarted && (
          <Link href={`/entry/${lead.id}`} prefetch={false} className="bug" aria-label={`${lead.team} leads with ${num(lead.total)} points`}>
            <span className="bug-tag">1</span>
            <span className="bug-who"><b>{lead.team}</b><small>{lead.owner} leads the pool</small></span>
            <span className="bug-pts">{num(lead.total)}</span>
          </Link>)}
      </div>
      <span className="yardmark" aria-hidden="true">50</span>
    </section>
    <div className="wrap board-wrap">
      <BoardTable roundNames={b.rounds.map(r => r.name)} rows={b.entries.map(e => ({ id: e.id, rank: e.rank, team: e.team, owner: e.owner, rounds: e.rounds, total: e.total }))} />
      <p className="status">{when ? `Stats updated ${when} ET${b.rep ? `, ${b.rep.games} games scored` : ""}.` : "No stats have been pulled yet."}</p>
      {b.meta.last_error ? <p className="alert" role="alert">Stats update problem: {b.meta.last_error}</p> : null}
    </div>
  </>);
}
