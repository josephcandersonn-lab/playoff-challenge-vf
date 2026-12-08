import Link from "next/link";
import { loadPicture } from "../../lib/picture";
import ContenderTable from "../../components/ContenderTable";
export const metadata = { title: "Playoff picture players" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Contenders({ searchParams }) {
  const p = await loadPicture();
  const team = p.teams.some(t => t.team === searchParams?.team) ? searchParams.team : "ALL";
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Playoff picture players</h1>
      <p className="lede">Every quarterback, running back, receiver, tight end and kicker on a team that would make the playoffs today, with his regular-season points under the pool&apos;s scoring. Select a player for his game log.</p></div></section>
    <div className="wrap board-wrap">
      {p.error && <p className="alert" role="alert">Stats update problem: {p.error}</p>}
      {p.progress?.remaining > 0 && <p className="status">Still loading box scores: {p.gamesLoaded} games scored so far. Refresh in a minute for the rest.</p>}
      <ContenderTable rows={p.rows} teams={p.teams} initialTeam={team} />
      <p className="status">{p.gamesLoaded} regular-season games scored. Coaches only score in the playoffs, so they aren&apos;t listed. Games a player played for a different team earlier this season aren&apos;t included.</p>
      <p className="back"><Link href="/bracket" prefetch={false}>Back to the playoff picture</Link></p>
    </div>
  </>);
}
