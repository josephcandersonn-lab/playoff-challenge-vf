import { sql, init3, init4 } from "../../lib/db";
import { loadPool, poolToText, seedsToText } from "../../lib/pool";
import AdminForm from "./form";
import AdminEntries from "./entries";
export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }) {
  const key = searchParams.key;
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) return <div className="wrap board-wrap"><div className="card">Not allowed.</div></div>;
  await init4();
  const pool = await loadPool(), { players, custom } = pool;
  let seeds = pool.seeds;
  if (!Object.keys(seeds).length) { // nothing saved yet: start from the current playoff picture
    const pic = await sql`select team, seed from picture order by seed, team`;
    seeds = Object.fromEntries(pic.map(r => [r.team, r.seed]));
  }
  const rows = (await sql`select id, owner, team, paid, created, phone, venmo from entries order by created desc`).map(r => ({
    id: r.id, owner: r.owner, team: r.team, paid: !!r.paid, phone: r.phone || "", venmo: r.venmo || "",
    created: new Date(r.created).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) }));
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Admin</h1>
      <p className="lede">Manage entries and set up the player pool. Keep this page&apos;s address private.</p></div></section>
    <div className="wrap board-wrap">
      <AdminEntries adminKey={key} initial={rows} />
      <h2 className="adm-h">Player pool</h2>
      <AdminForm adminKey={key} players={poolToText(players)} seeds={seedsToText(seeds)} custom={custom} />
      <p className="mute"><a href={`/api/sync?key=${encodeURIComponent(key)}`}>Pull the latest stats now</a></p>
    </div>
  </>);
}
