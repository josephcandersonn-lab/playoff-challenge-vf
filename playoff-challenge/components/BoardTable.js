"use client";
import Link from "next/link";
import { useState } from "react";
import { num } from "../lib/format";

export default function BoardTable({ rows, roundNames }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const shown = term ? rows.filter(r => `${r.team} ${r.owner}`.toLowerCase().includes(term)) : rows;
  return (<section className="board" aria-label="Leaderboard">
    <div className="toolbar">
      <input type="search" className="find" placeholder="Find your team or name" value={q} onChange={e => setQ(e.target.value)} aria-label="Find your team or name" />
      <span className="count">{shown.length} of {rows.length} teams</span>
    </div>
    <div className="row head" aria-hidden="true">
      <span /><span>Team</span>{roundNames.map(n => <span key={n} className="cell">{n}</span>)}<span className="cell">Total</span>
    </div>
    {shown.map(r => (
      <Link key={r.id} href={`/entry/${r.id}`} prefetch={false} className={`row ${r.rank <= 3 ? `top top${r.rank}` : ""}`}>
        <span className="rank">{r.rank}</span>
        <span className="who"><span className="team-name">{r.team}</span><span className="owner">{r.owner}</span></span>
        {r.rounds.map((v, i) => <span key={i} className={`cell ${v ? "" : "zero"}`}>{v ? num(v) : "–"}</span>)}
        <span className="total">{num(r.total)}</span>
      </Link>))}
    {!shown.length && <p className="empty">{rows.length ? "No team matches that search. Try part of a name." : "No entries yet. Be the first to submit a roster."}</p>}
  </section>);
}
