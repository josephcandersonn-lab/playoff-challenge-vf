"use client";
import { useState } from "react";

export default function AdminEntries({ adminKey, initial }) {
  const [rows, setRows] = useState(initial), [q, setQ] = useState(""), [ask, setAsk] = useState(null), [msg, setMsg] = useState("");
  const term = q.trim().toLowerCase();
  const shown = term ? rows.filter(r => `${r.owner} ${r.team} ${r.phone} ${r.venmo}`.toLowerCase().includes(term)) : rows;
  const paid = rows.filter(r => r.paid).length;

  async function call(body) {
    const r = await fetch("/api/admin/entries", { method: "POST", body: JSON.stringify({ key: adminKey, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(j.error || "That didn’t save. Try again."); return false; }
    setMsg(""); return true;
  }
  async function togglePaid(row) {
    const next = !row.paid;
    setRows(rows.map(r => r.id === row.id ? { ...r, paid: next } : r));
    if (!(await call({ action: "paid", id: row.id, paid: next }))) setRows(rows);
  }
  async function remove(row) {
    if (await call({ action: "delete", id: row.id })) { setRows(rows.filter(r => r.id !== row.id)); setAsk(null); }
  }

  return (<section className="card" aria-label="Entries">
    <h2 className="adm-h">Entries</h2>
    <p className="mute">{rows.length} entered, {paid} paid, {rows.length - paid} unpaid. Deleting an entry frees that name to submit again.</p>
    <input type="search" className="find" placeholder="Find a name or team" aria-label="Find a name or team" value={q} onChange={e => setQ(e.target.value)} />
    {msg && <p className="err" role="alert">{msg}</p>}
    <table className="adm-table">
      <thead><tr><th>Name</th><th>Team</th><th>Phone</th><th>Venmo</th><th>Entered</th><th>Paid</th><th /></tr></thead>
      <tbody>
        {shown.map(r => (<tr key={r.id}>
          <td>{r.owner}</td><td>{r.team}</td><td>{r.phone}</td><td>{r.venmo ? `@${r.venmo}` : ""}</td><td>{r.created}</td>
          <td><label className="paid"><input type="checkbox" checked={r.paid} onChange={() => togglePaid(r)} /> {r.paid ? "Paid" : "Unpaid"}</label></td>
          <td>{ask === r.id
            ? <span className="confirm">Delete {r.owner}? <button type="button" className="danger" onClick={() => remove(r)}>Yes, delete</button> <button type="button" className="ghost" onClick={() => setAsk(null)}>Cancel</button></span>
            : <button type="button" className="ghost" onClick={() => setAsk(r.id)}>Delete</button>}</td>
        </tr>))}
      </tbody>
    </table>
    {!shown.length && <p className="mute">{rows.length ? "No entry matches that search." : "No entries yet."}</p>}
  </section>);
}
