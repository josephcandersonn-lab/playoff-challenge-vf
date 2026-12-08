"use client";
import Link from "next/link";
import { useState } from "react";
import TeamBadge from "./TeamBadge";
import { num } from "../lib/format";

const FILTERS = [["ALL", "All"], ["QB", "QB"], ["RB", "RB"], ["WR", "WR"], ["TE", "TE"], ["K", "Kickers"], ["C", "Coaches"]];

export default function PlayerTable({ rows, entryCount }) {
  const [pos, setPos] = useState("ALL"), [q, setQ] = useState(""), [limit, setLimit] = useState(60);
  const term = q.trim().toLowerCase();
  const all = rows.filter(r => (pos === "ALL" || r.pos === pos) && (!term || `${r.name} ${r.team}`.toLowerCase().includes(term)))
    .sort((a, b) => b.total - a.total || b.owned - a.owned || a.name.localeCompare(b.name));
  return (<section className="board" aria-label="Players">
    <div className="toolbar">
      <input type="search" className="find" placeholder="Search players or teams" value={q} onChange={e => { setQ(e.target.value); setLimit(60); }} aria-label="Search players or teams" />
      <div className="tabs" role="group" aria-label="Filter by position">
        {FILTERS.map(([k, label]) => <button key={k} type="button" aria-pressed={pos === k} onClick={() => { setPos(k); setLimit(60); }}>{label}</button>)}
      </div>
    </div>
    <div className="prow head" aria-hidden="true"><span /><span>Player</span><span className="cell">Picked by</span><span className="cell">Total</span></div>
    {all.slice(0, limit).map(p => (
      <Link key={p.tag} href={`/player/${encodeURIComponent(p.tag)}`} prefetch={false} className={`prow ${p.out ? "out" : ""}`}>
        <TeamBadge team={p.team} />
        <span className="who"><span className="team-name">{p.name}</span><span className="owner">{p.pos === "C" ? "Head coach" : p.pos}{p.out ? ", eliminated" : ""}</span></span>
        <span className="cell">{entryCount ? `${p.owned} of ${entryCount}` : "–"}</span>
        <span className="total">{p.total ? num(p.total) : "–"}</span>
      </Link>))}
    {!all.length && <p className="empty">No players match. Try a different position or spelling.</p>}
    {all.length > limit && <button type="button" className="more" onClick={() => setLimit(limit + 100)}>Show {Math.min(100, all.length - limit)} more players</button>}
  </section>);
}
