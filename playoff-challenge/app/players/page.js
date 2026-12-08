import { loadBoard } from "../../lib/board";
import PlayerTable from "../../components/PlayerTable";
export const metadata = { title: "Players" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Players() {
  const b = await loadBoard();
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Players</h1>
      <p className="lede">Everyone in the pool. Select a player to see his stat line for each round and which teams picked him.</p></div></section>
    <div className="wrap board-wrap"><PlayerTable rows={b.playerRows} entryCount={b.entries.length} /></div>
  </>);
}
