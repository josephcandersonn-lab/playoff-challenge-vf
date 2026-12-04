import { PLAYERS, SEEDS, SLOTS } from "../data/season";
export const BY_TAG = Object.fromEntries(PLAYERS.map(p => [p.tag, p]));
export const teamCounts = tags => tags.filter(Boolean).reduce((c, t) => { const k = BY_TAG[t]?.team; if (k) c[k] = (c[k] || 0) + 1; return c; }, {});

// Server and form both use this. Returns a list of problems (empty = valid).
export function validate(tags) {
  if (!Array.isArray(tags) || tags.length !== SLOTS.length) return ["Roster must have 10 picks"];
  const errs = [];
  tags.forEach((t, i) => { const p = BY_TAG[t]; if (!p || !SLOTS[i][1].includes(p.pos)) errs.push(`Invalid pick for ${SLOTS[i][0]}`); });
  if (new Set(tags).size !== tags.length) errs.push("Duplicate player");
  if (errs.length) return errs;
  for (const [team, n] of Object.entries(teamCounts(tags))) if (n > 2) errs.push(`${n} players from ${team} (max 2, kicker and coach included)`);
  return errs;
}

// Coach: win as favorite +3, win as underdog +5, loss as favorite -2, Super Bowl win 5 + 5 bonus.
// games[round] = list of [winner, loser] from the games table
export function coachPts(team, round, games) {
  for (const [w, l] of games[round] || []) {
    if (team === w) return round === 3 ? 10 : SEEDS[w] < SEEDS[l] ? 3 : 5;
    if (team === l) return round === 3 ? 0 : SEEDS[l] < SEEDS[w] ? -2 : 0;
  }
  return 0;
}

// points: { "TAG:round": number } loaded from the player_points table
export function rosterRounds(tags, points, games) {
  return [0, 1, 2, 3].map(r => Math.round(tags.reduce((a, t) => {
    const p = BY_TAG[t]; return a + (p.pos === "C" ? coachPts(p.team, r, games) : Number(points[`${t}:${r}`] || 0));
  }, 0) * 100) / 100);
}
