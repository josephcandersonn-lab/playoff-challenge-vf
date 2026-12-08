"use client";
import { useState } from "react";
import TeamBadge from "./TeamBadge";
import { num, statLine } from "../lib/format";

const FILTERS = [["ALL", "All"], ["QB", "QB"], ["RB", "RB"], ["WR", "WR"], ["TE", "TE"], ["K", "Kickers"]];

export default function ContenderTable({ rows, teams, initialTeam }) {
  const [pos, setPos] = useState("ALL"), [team, setTeam] = useState(initialTeam || "ALL"), [q, setQ] = useState(""), [limit, setLimit] = useState(50);
  const term = q.trim().toLowerCase();
  const all = rows.filter(r => (pos === "ALL" || r.pos === pos) && (team === "ALL" || r.team === team) && (!term || r.name.toLowerCase().includes(term)));
  const reset = fn => v => { fn(v); setLimit(50); };
  return (<section className="board" aria-label="Playoff picture players">
    <div className="toolbar">
      <input type="search" className="find" placeholder="Search players" aria-label="Search players" value={q} onChange={e => reset(setQ)(e.target.value)} />
      <select className="teamsel" aria-label="Filter by team" value={team} onChange={e => reset(setTeam)(e.target.value)}>
        <option value="ALL">All playoff teams</option>{teams.map(t => <option key={t.team} value={t.team}>{t.seed}. {t.name}</option>)}
      </select>
      <div className="tabs" role="group" aria-label="Filter by position">
        {FILTERS.map(([k, label]) => <button key={k} type="button" aria-pressed={pos === k} onClick={() => reset(setPos)(k)}>{label}</button>)}
      </div>
    </div>
    <div className="crow head" aria-hidden="true"><span /><span>Player</span><span className="cell">Games</span><span className="cell">Per game</span><span className="cell">Points</span></div>
    {all.slice(0, limit).map(p => (
      <details key={p.tag} className="cdet">
        <summary className="crow">
          <TeamBadge team={p.team} />
          <span className="who"><span className="team-name">{p.name}</span><span className="owner">{p.pos}. {statLine(p.pos, p.season)}</span></span>
          <span className="cell">{p.games}</span><span className="cell">{num(p.avg)}</span><span className="total">{num(p.total)}</span>
        </summary>
        <ol className="glog">{p.log.map(g => (<li key={g.week}><span>Week {g.week} vs {g.stats.opp || "opponent"}</span><span className="gl-text">{statLine(p.pos, g.stats) || "No scoring stats"}</span><b>{num(g.pts)}</b></li>))}</ol>
      </details>))}
    {!all.length && <p className="empty">No players match. Try a different team, position or spelling.</p>}
    {all.length > limit && <button type="button" className="more" onClick={() => setLimit(limit + 100)}>Show {Math.min(100, all.length - limit)} more players</button>}
  </section>);
}
