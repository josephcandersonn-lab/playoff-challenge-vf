import Link from "next/link";
import { loadBoard, lockText } from "../lib/board";
import { num } from "../lib/format";
import BoardTable from "../components/BoardTable";
import Countdown from "../components/Countdown";
import { BUY_IN } from "../lib/config";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Home() {
  const b = await loadBoard();
  const lead = b.entries[0], lock = lockText(), lockMs = Date.parse(process.env.ENTRY_LOCK || "") || null;
  const when = b.meta.last_sync ? new Date(Number(b.meta.last_sync)).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
  return (<>
    <section className="hero">
      <div className="wrap">
        <h1>{b.title}</h1>
        <p className="lede">{lock ? (lock.open ? `Entries close ${lock.when}. ` : "Entries are closed. ") : ""}${BUY_IN} buy-in. Your players score until their team is eliminated.</p>
        {lockMs && <p className="cd-label">{lock.open ? "Until the first playoff game kicks off" : "First playoff game"}</p>}
        {lockMs && <Countdown target={lockMs} />}
        <dl className="pool-stats">
          <div><dt>Teams entered</dt><dd>{b.entries.length}</dd></div>
          <div><dt>Estimated pot at ${BUY_IN} each</dt><dd>${(b.entries.length * BUY_IN).toLocaleString("en-US")}</dd></div>
        </dl>
        {lead && !lock?.open && b.anyStarted && (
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
