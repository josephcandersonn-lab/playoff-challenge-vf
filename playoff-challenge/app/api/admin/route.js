import { buildFromEspn, parsePool, parseSeeds, savePool } from "../../../lib/pool";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return Response.json({ error: "Not allowed" }, { status: 401 });
  const seeds = parseSeeds(b.seeds ?? "");
  if (!Object.keys(seeds).length) return Response.json({ error: "Enter the playoff teams and seeds first, like: NE 2" }, { status: 400 });
  try {
    if (b.action === "build") return Response.json(await buildFromEspn(seeds));
    const players = parsePool(b.players ?? "");
    const missing = Object.keys(seeds).filter(t => !players.some(p => p.team === t && p.pos === "C"));
    await savePool(players, seeds);
    return Response.json({ saved: players.length, warning: missing.length ? `No coach listed for: ${missing.join(", ")}` : null });
  } catch (e) { return Response.json({ error: String(e) }, { status: 500 }); }
}
