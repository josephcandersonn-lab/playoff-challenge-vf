import { sql, init3 } from "../../../lib/db";
import { loadPool } from "../../../lib/pool";
import { validate } from "../../../lib/rules";
import { MAX_ENTRIES } from "../../../data/season";

export async function POST(req) {
  const { owner = "", team = "", tags } = await req.json().catch(() => ({}));
  const name = owner.trim().replace(/\s+/g, " ").slice(0, 40), tname = team.trim().slice(0, 40);
  if (!name || !tname) return Response.json({ error: "Enter your name and a team name." }, { status: 400 });
  if (process.env.ENTRY_LOCK && Date.now() >= Date.parse(process.env.ENTRY_LOCK))
    return Response.json({ error: "Entries are closed." }, { status: 403 });
  await init3();
  const { players } = await loadPool();
  const errs = validate(tags, players);
  if (errs.length) return Response.json({ error: errs.join("; ") }, { status: 400 });
  const [{ n }] = await sql`select count(*)::int as n from entries`;
  if (n >= MAX_ENTRIES) return Response.json({ error: "The pool is full." }, { status: 403 });
  try {
    await sql`insert into entries(owner, owner_key, team, tags) values(${name}, ${name.toLowerCase()}, ${tname}, ${tags})`;
  } catch (e) {
    return Response.json({ error: "An entry already exists under that name." }, { status: 409 });
  }
  return Response.json({ ok: true });
}
