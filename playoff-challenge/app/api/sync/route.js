import { syncSeason } from "../../../lib/espn";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export async function GET(req) {
  const key = new URL(req.url).searchParams.get("key");
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) return Response.json({ error: "Not allowed" }, { status: 401 });
  try { return Response.json(await syncSeason(process.env.SEASON_YEAR)); }
  catch (e) { return Response.json({ error: String(e) }, { status: 500 }); }
}
