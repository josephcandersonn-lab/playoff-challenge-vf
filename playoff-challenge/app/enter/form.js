"use client";
import { useState } from "react";
import { SLOTS } from "../../data/season";
import { teamCounts } from "../../lib/rules";

const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Type a name, pick from the matches. Players you can't pick (team full, already chosen) are greyed out with the reason.
function Combo({ label, options, value, onChange, disabledFor }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false);
  const sel = options.find(p => p.tag === value);
  const shown = open ? q : sel ? `${sel.name} (${sel.team})` : "";
  const matches = options.filter(p => norm(`${p.name} ${p.team}`).includes(norm(q))).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 40);
  const choose = p => { onChange(p.tag); setOpen(false); };
  return (<div className="combo"><label>{label}</label>
    <input value={shown} placeholder="Type a name…" autoComplete="off"
      onFocus={() => { setQ(""); setOpen(true); }} onChange={e => { setQ(e.target.value); setOpen(true); }}
      onBlur={() => setTimeout(() => setOpen(false), 150)}
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); const p = matches.find(m => !disabledFor(m)); if (p) choose(p); } }} />
    {sel && !open && <button type="button" className="clear" aria-label="Clear pick" onClick={() => onChange("")}>×</button>}
    {open && <ul className="list">
      {matches.map(p => { const why = disabledFor(p); return (
        <li key={p.tag} className={why ? "off" : ""} onMouseDown={e => { e.preventDefault(); if (!why) choose(p); }}>
          {p.name} <span>{p.pos} · {p.team}{why ? ` · ${why}` : ""}</span></li>); })}
      {!matches.length && <li className="off">No match</li>}</ul>}
  </div>);
}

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
  return (<div className="card vis"><div className="grid">
    <div><label>Your name</label><input value={owner} maxLength={40} onChange={e => setOwner(e.target.value)} /></div>
    <div><label>Team name</label><input value={team} maxLength={40} onChange={e => setTeam(e.target.value)} /></div>
    {SLOTS.map(([label, positions], i) => {
      const others = pick.filter((_, j) => j !== i), oc = teamCounts(others, PLAYERS);
      return <Combo key={label} label={label} value={pick[i]} options={PLAYERS.filter(p => positions.includes(p.pos))}
        onChange={t => setPick(pick.map((p, j) => j === i ? t : p))}
        disabledFor={p => others.includes(p.tag) ? "already picked" : (oc[p.team] || 0) >= 2 ? `${p.team} already has 2` : null} />;
    })}
  </div>
  <div>{Object.keys(counts).sort().map(t => <span key={t} className={"chip" + (counts[t] >= 2 ? " full" : "")}>{t} {counts[t]}/2</span>)}</div>
  <button disabled={!owner.trim() || !team.trim() || pick.some(p => !p)} onClick={submit}>Submit entry</button>
  <p className="err">{err}</p></div>);
}
