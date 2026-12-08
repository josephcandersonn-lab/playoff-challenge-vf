import { sql, init3 } from "../../../../lib/db";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return Response.json({ error: "Not allowed" }, { status: 401 });
  const id = Number(b.id);
  if (!Number.isInteger(id)) return Response.json({ error: "Missing entry." }, { status: 400 });
  await init3();
  if (b.action === "paid") { await sql`update entries set paid = ${!!b.paid} where id = ${id}`; return Response.json({ ok: true }); }
  if (b.action === "delete") { await sql`delete from entries where id = ${id}`; return Response.json({ ok: true }); }
  return Response.json({ error: "Unknown action." }, { status: 400 });
}
