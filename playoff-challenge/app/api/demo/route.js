// Preview helper: /api/demo?key=ADMIN_KEY&action=seed adds 30 fake entries, action=clear removes them and also wipes pulled stats (do this before the real playoffs).
import { sql, init3 } from "../../../lib/db";
import { loadPool } from "../../../lib/pool";
import { SLOTS } from "../../../data/season";
import { validate } from "../../../lib/rules";
export const dynamic = "force-dynamic";
const rand = a => a[Math.floor(Math.random() * a.length)];
function roster(PLAYERS) {
  for (let n = 0; n < 500; n++) {
    const t = SLOTS.map(([, pos]) => rand(PLAYERS.filter(p => pos.includes(p.pos))).tag);
    if (!validate(t, PLAYERS).length) return t;
  }
}
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  if (!process.env.ADMIN_KEY || q.get("key") !== process.env.ADMIN_KEY) return Response.json({ error: "Not allowed" }, { status: 401 });
  await init3();
  const { players } = await loadPool();
  if (q.get("action") === "clear") {
    await sql`delete from entries where owner_key like 'demo player %'`;
    await sql`delete from player_points`; await sql`delete from games`; await sql`delete from meta`;
    await sql`delete from pool`; await sql`delete from seeds`;
    return Response.json({ cleared: "demo entries, pulled stats and the saved player pool" });
  }
  for (let i = 1; i <= 30; i++)
    await sql`insert into entries(owner, owner_key, team, tags) values(${"Demo Player " + i}, ${"demo player " + i}, ${"Demo Team " + i}, ${roster(players)}) on conflict do nothing`;
  return Response.json({ seeded: 30 });
}
