"use client";
import { useState } from "react";
import { SLOTS } from "../../data/season";
import { teamCounts } from "../../lib/rules";

export default function Enter({ players: PLAYERS }) {
  const [pick, setPick] = useState(Array(10).fill(""));
  const [owner, setOwner] = useState(""), [team, setTeam] = useState(""), [err, setErr] = useState(""), [done, setDone] = useState(false);
  const counts = teamCounts(pick, PLAYERS);
  async function submit() {
    if (!confirm("Entries are final and cannot be changed. Submit?")) return;
    const res = await fetch("/api/entries", { method: "POST", body: JSON.stringify({ owner, team, tags: pick }) });
    const j = await res.json();
    if (res.ok) { localStorage.setItem("entered", "1"); setDone(true); } else setErr(j.error);
  }
  if (done) return <div className="card"><b>Your entry is in.</b> <a href="/">See the leaderboard</a></div>;
  return (<div className="card"><div className="grid">
    <div><label>Your name</label><input value={owner} maxLength={40} onChange={e => setOwner(e.target.value)} /></div>
    <div><label>Team name</label><input value={team} maxLength={40} onChange={e => setTeam(e.target.value)} /></div>
    {SLOTS.map(([label, positions], i) => {
      const others = pick.filter((_, j) => j !== i), oc = teamCounts(others, PLAYERS);
      return (<div key={label}><label>{label}</label><select value={pick[i]} onChange={e => setPick(pick.map((p, j) => j === i ? e.target.value : p))}>
        <option value="">Select…</option>
        {PLAYERS.filter(p => positions.includes(p.pos)).sort((a, b) => a.name.localeCompare(b.name)).map(p => {
          const off = others.includes(p.tag) || (oc[p.team] || 0) >= 2;
          return <option key={p.tag} value={p.tag} disabled={off}>{p.name} ({p.team}){off ? " — unavailable" : ""}</option>; })}
      </select></div>); })}
  </div>
  <div>{Object.keys(counts).sort().map(t => <span key={t} className={"chip" + (counts[t] >= 2 ? " full" : "")}>{t} {counts[t]}/2</span>)}</div>
  <button disabled={!owner.trim() || !team.trim() || pick.some(p => !p)} onClick={submit}>Submit entry</button>
  <p className="err">{err}</p></div>);
}
