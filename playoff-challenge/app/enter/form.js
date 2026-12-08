"use client";
import { useState } from "react";
import { SLOTS } from "../../data/season";
import { teamCounts } from "../../lib/rules";
import { BUY_IN, VENMO } from "../../lib/config";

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

export default function Enter({ players: PLAYERS, lockWhen }) {
  const [pick, setPick] = useState(Array(10).fill(""));
  const [owner, setOwner] = useState(""), [team, setTeam] = useState(""), [err, setErr] = useState(""), [done, setDone] = useState(false), [phone, setPhone] = useState(""), [venmo, setVenmo] = useState(""), [agree, setAgree] = useState(false), [busy, setBusy] = useState(false);
  const counts = teamCounts(pick, PLAYERS);
  async function submit() {
    setErr(""); setBusy(true);
    try {
      const res = await fetch("/api/entries", { method: "POST", body: JSON.stringify({ owner, team, phone, venmo, tags: pick }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) setDone(true); else setErr(j.error || "That didn’t go through. Try again.");
    } catch (e) { setErr("Couldn’t reach the site. Check your connection and try again."); }
    setBusy(false);
  }
  if (done) return (<div className="card paynote"><h2 className="adm-h">Your entry is in</h2>
    <p><b>One more step:</b> send ${BUY_IN} on Venmo to <a href={`https://venmo.com/u/${VENMO}`} target="_blank" rel="noopener noreferrer">@{VENMO}</a> by the first kickoff{lockWhen ? ` (${lockWhen})` : ""}. Entries without payment are voided.</p>
    <p><a href="/">See the leaderboard</a></p></div>);
  return (<div className="card vis"><div className="grid">
    <div><label>Your name</label><input value={owner} maxLength={40} onChange={e => setOwner(e.target.value)} /></div>
    <div><label>Team name</label><input value={team} maxLength={40} onChange={e => setTeam(e.target.value)} /></div>
    <div><label htmlFor="phone">Mobile phone number</label><input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(555) 123-4567" value={phone} maxLength={20} onChange={e => setPhone(e.target.value)} /></div>
    <div><label htmlFor="venmo">Venmo username</label><input id="venmo" autoComplete="off" placeholder="@your-name" value={venmo} maxLength={41} onChange={e => setVenmo(e.target.value)} /></div>
    {SLOTS.map(([label, positions], i) => {
      const others = pick.filter((_, j) => j !== i), oc = teamCounts(others, PLAYERS);
      return <Combo key={label} label={label} value={pick[i]} options={PLAYERS.filter(p => positions.includes(p.pos))}
        onChange={t => setPick(pick.map((p, j) => j === i ? t : p))}
        disabledFor={p => others.includes(p.tag) ? "already picked" : (oc[p.team] || 0) >= 2 ? `${p.team} already has 2` : null} />;
    })}
  </div>
  <div>{Object.keys(counts).sort().map(t => <span key={t} className={"chip" + (counts[t] >= 2 ? " full" : "")}>{t} {counts[t]}/2</span>)}</div>
  <div className="paynote">
    <p><b>Payment is required.</b> Send ${BUY_IN} on Venmo to <a href={`https://venmo.com/u/${VENMO}`} target="_blank" rel="noopener noreferrer">@{VENMO}</a> by the first kickoff{lockWhen ? ` (${lockWhen})` : ""}, or your entry will be voided. Your phone number and Venmo name are only seen by the pool organizer.</p>
    <label className="agree"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> I will send ${BUY_IN} to @{VENMO} before the first kickoff, and I understand entries can&apos;t be changed after I submit.</label>
  </div>
  <button disabled={busy || !agree || !owner.trim() || !team.trim() || !phone.trim() || !venmo.trim() || pick.some(p => !p)} onClick={submit}>{busy ? "Submitting…" : "Submit entry"}</button>
  <p className="err" role="alert">{err}</p></div>);
}
