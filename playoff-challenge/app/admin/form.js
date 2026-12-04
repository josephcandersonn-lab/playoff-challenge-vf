"use client";
import { useState } from "react";
export default function AdminForm({ adminKey, players, seeds, custom }) {
  const [s, setS] = useState(seeds), [p, setP] = useState(players), [msg, setMsg] = useState("");
  async function call(action) {
    setMsg("Working…");
    const r = await fetch("/api/admin", { method: "POST", body: JSON.stringify({ key: adminKey, action, seeds: s, players: p }) });
    const j = await r.json();
    if (!r.ok) return setMsg(j.error);
    if (action === "build") { setP(j.text); setMsg(["Draft built with every QB, RB, WR, TE and kicker on each roster. Delete anyone who is injured or shouldn’t be there, then click Save.", ...j.notes].join("\n")); }
    else setMsg(`Saved ${j.saved} players. ${j.warning ?? ""}`);
  }
  return (<div className="card">
    <p className="mute">{custom ? "A saved player pool is in use." : "Showing last season’s defaults. Nothing is saved yet."}</p>
    <label>1. Playoff teams and seeds, one per line (for example: NE 2)</label>
    <textarea rows={8} value={s} onChange={e => setS(e.target.value)} />
    <p><button onClick={() => call("build")}>2. Build player list from ESPN</button></p>
    <label>3. Player list, one per line: Name, POS, TEAM (POS is QB, RB, WR, TE, K or C for coach)</label>
    <textarea rows={18} value={p} onChange={e => setP(e.target.value)} />
    <p><button onClick={() => call("save")}>4. Save</button></p>
    <p className="mute" style={{ whiteSpace: "pre-line" }}>{msg}</p></div>);
}
