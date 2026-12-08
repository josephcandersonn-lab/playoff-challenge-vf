import { SLOTS } from "../data/season";
export const byTag = players => Object.fromEntries(players.map(p => [p.tag, p]));
export const makeTag = (pos, name) => pos + "-" + String(name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
export const teamCounts = (tags, players) => { const b = byTag(players); return tags.filter(Boolean).reduce((c, t) => { const k = b[t]?.team; if (k) c[k] = (c[k] || 0) + 1; return c; }, {}); };

// Server and form both use this. Returns a list of problems (empty = valid).
export function validate(tags, players) {
  const b = byTag(players);
  if (!Array.isArray(tags) || tags.length !== SLOTS.length) return ["Roster must have 10 picks"];
  const errs = [];
  tags.forEach((t, i) => { const p = b[t]; if (!p || !SLOTS[i][1].includes(p.pos)) errs.push(`Invalid pick for ${SLOTS[i][0]}`); });
  if (new Set(tags).size !== tags.length) errs.push("Duplicate player");
  if (errs.length) return errs;
  for (const [team, n] of Object.entries(teamCounts(tags, players))) if (n > 2) errs.push(`${n} players from ${team} (max 2, kicker and coach included)`);
  return errs;
}

// Coach: win as favorite +3, win as underdog +5, loss as favorite -2, Super Bowl win 5 + 5 bonus.
// games[round] = list of [winner, loser]; seeds = { TEAM: seed }
export function coachPts(team, round, games, seeds) {
  for (const [w, l] of games[round] || []) {
    if (team === w) return round === 3 ? 10 : seeds[w] < seeds[l] ? 3 : 5;
    if (team === l) return round === 3 ? 0 : seeds[l] < seeds[w] ? -2 : 0;
  }
  return 0;
}

// points: { "TAG:round": number } from the player_points table
export function rosterRounds(tags, points, games, seeds, players) {
  const b = byTag(players);
  return [0, 1, 2, 3].map(r => Math.round(tags.reduce((a, t) => {
    const p = b[t]; if (!p) return a;
    return a + (p.pos === "C" ? coachPts(p.team, r, games, seeds) : Number(points[`${t}:${r}`] || 0));
  }, 0) * 100) / 100);
}

// Same scoring as coachPts, plus a plain-English description of what happened.
export function coachResult(team, round, games, seeds) {
  for (const [w, l] of games[round] || []) {
    if (team === w) {
      if (round === 3) return { pts: 10, label: `Won the Super Bowl over ${l}` };
      const fav = seeds[w] < seeds[l];
      return { pts: fav ? 3 : 5, label: fav ? `Won as the higher seed, beating ${l}` : `Won as the lower seed, upsetting ${l}` };
    }
    if (team === l) {
      if (round === 3) return { pts: 0, label: `Lost the Super Bowl to ${w}` };
      const fav = seeds[l] < seeds[w];
      return { pts: fav ? -2 : 0, label: fav ? `Lost as the higher seed to ${w}` : `Lost to ${w}` };
    }
  }
  return null;
}
