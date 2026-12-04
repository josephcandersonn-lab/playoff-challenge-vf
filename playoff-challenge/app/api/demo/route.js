// Preview helper: /api/demo?key=ADMIN_KEY&action=seed adds 30 fake entries, action=clear removes them and also wipes pulled stats (do this before the real playoffs).
import { sql, init2 } from "../../../lib/db";
import { PLAYERS, SLOTS } from "../../../data/season";
import { validate } from "../../../lib/rules";
export const dynamic = "force-dynamic";
const rand = a => a[Math.floor(Math.random() * a.length)];
function roster() {
  for (let n = 0; n < 500; n++) {
    const t = SLOTS.map(([, pos]) => rand(PLAYERS.filter(p => pos.includes(p.pos))).tag);
    if (!validate(t).length) return t;
  }
}
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  if (!process.env.ADMIN_KEY || q.get("key") !== process.env.ADMIN_KEY) return Response.json({ error: "Not allowed" }, { status: 401 });
  await init2();
  if (q.get("action") === "clear") {
    await sql`delete from entries where owner_key like 'demo player %'`;
    await sql`delete from player_points`; await sql`delete from games`; await sql`delete from meta`;
    return Response.json({ cleared: "demo entries and all pulled stats" });
  }
  for (let i = 1; i <= 30; i++)
    await sql`insert into entries(owner, owner_key, team, tags) values(${"Demo Player " + i}, ${"demo player " + i}, ${"Demo Team " + i}, ${roster()}) on conflict do nothing`;
  return Response.json({ seeded: 30 });
}
