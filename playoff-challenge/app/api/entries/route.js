import { sql, init3 } from "../../../lib/db";
import { loadPool } from "../../../lib/pool";
import { validate } from "../../../lib/rules";
import { MAX_ENTRIES } from "../../../data/season";

export async function POST(req) {
  const { owner = "", team = "", phone = "", venmo = "", tags } = await req.json().catch(() => ({}));
  const name = owner.trim().replace(/\s+/g, " ").slice(0, 40), tname = team.trim().slice(0, 40);
  if (!name || !tname) return Response.json({ error: "Enter your name and a team name." }, { status: 400 });
  const digits = String(phone).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (digits.length !== 10) return Response.json({ error: "Enter a 10-digit mobile phone number." }, { status: 400 });
  const handle = String(venmo).trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9_-]{3,40}$/.test(handle)) return Response.json({ error: "Enter your Venmo username, like @your-name." }, { status: 400 });
  const phoneFmt = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (process.env.ENTRY_LOCK && Date.now() >= Date.parse(process.env.ENTRY_LOCK))
    return Response.json({ error: "Entries are closed." }, { status: 403 });
  await init3();
  const { players } = await loadPool();
  const errs = validate(tags, players);
  if (errs.length) return Response.json({ error: errs.join("; ") }, { status: 400 });
  const [{ n }] = await sql`select count(*)::int as n from entries`;
  if (n >= MAX_ENTRIES) return Response.json({ error: "The pool is full." }, { status: 403 });
  try {
    await sql`insert into entries(owner, owner_key, team, tags, phone, venmo) values(${name}, ${name.toLowerCase()}, ${tname}, ${tags}, ${phoneFmt}, ${handle})`;
  } catch (e) {
    return Response.json({ error: "An entry already exists under that name." }, { status: 409 });
  }
  return Response.json({ ok: true });
}
