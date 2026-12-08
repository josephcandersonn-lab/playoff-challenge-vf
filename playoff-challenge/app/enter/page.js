import { loadPool } from "../../lib/pool";
import { lockText } from "../../lib/board";
import { loadPicture } from "../../lib/picture";
import SeasonPlayers from "../../components/SeasonPlayers";
import Form from "./form";
export const metadata = { title: "Submit entry" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Enter() {
  const [{ players }, pic] = await Promise.all([loadPool(), loadPicture().catch(() => null)]);
  const lock = lockText(), closed = lock && !lock.open;
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Submit your entry</h1>
      <p className="lede">Choose two quarterbacks, two running backs, two receivers, two flex players, a kicker and a coach. {lock ? (closed ? "Entries are closed." : `Entries close ${lock.when}.`) : ""} Entries are final once submitted.</p></div></section>
    <div className="wrap board-wrap">{closed ? <p className="empty">Entries closed on {lock.when}. You can still follow the pool on the leaderboard.</p> : <Form players={players} lockWhen={lock?.when} />}
      <SeasonPlayers picture={pic} title="Scout players" /></div>
  </>);
}
