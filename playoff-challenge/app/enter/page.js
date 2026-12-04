import { loadPool } from "../../lib/pool";
import Form from "./form";
export const dynamic = "force-dynamic";
export default async function Enter() {
  const { players } = await loadPool();
  return <Form players={players} />;
}
