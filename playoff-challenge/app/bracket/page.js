import Link from "next/link";
import { loadPicture } from "../../lib/picture";
import Bracket from "../../components/Bracket";
export const metadata = { title: "Playoff picture" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function BracketPage() {
  const p = await loadPicture();
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Playoff picture</h1>
      <p className="lede">If the season ended today, these seven teams in each conference would be in the {p.year + 1} playoffs. Select a team to see its players.</p></div></section>
    <div className="wrap board-wrap">
      {p.error && <p className="alert" role="alert">Standings update problem: {p.error}</p>}
      {p.teams.length ? <>
        <Bracket conf="AFC" teams={p.teams.filter(t => t.conf === "AFC")} />
        <Bracket conf="NFC" teams={p.teams.filter(t => t.conf === "NFC")} />
        <section className="panel sb"><h2>Super Bowl</h2><div className="sbgame"><div className="bgame"><div className="slot-t tbd"><span className="bseed" /><span className="bname"><small>AFC champion</small></span></div><div className="slot-t tbd"><span className="bseed" /><span className="bname"><small>NFC champion</small></span></div></div><p>The conference champions meet. The NFL re-seeds after the Wild Card round, so the No. 1 seed always plays the lowest seed still alive.</p></div></section>
      </> : <p className="empty">The playoff picture isn&apos;t available yet. Check back in a few minutes.</p>}
      <p className="back"><Link href="/contenders" prefetch={false}>See every playoff-picture player and his season points</Link></p>
    </div>
  </>);
}
