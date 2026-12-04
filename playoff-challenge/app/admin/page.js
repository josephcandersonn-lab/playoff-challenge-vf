import { loadPool, poolToText, seedsToText } from "../../lib/pool";
import AdminForm from "./form";
export const dynamic = "force-dynamic";
export default async function Admin({ searchParams }) {
  if (!process.env.ADMIN_KEY || searchParams.key !== process.env.ADMIN_KEY) return <div className="card">Not allowed.</div>;
  const { players, seeds, custom } = await loadPool();
  return <AdminForm adminKey={searchParams.key} players={poolToText(players)} seeds={seedsToText(seeds)} custom={custom} />;
}
