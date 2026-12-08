export const POS_NAMES = { QB: "Quarterback", RB: "Running back", WR: "Wide receiver", TE: "Tight end", K: "Kicker", C: "Head coach" };
export const num = v => (Math.round(v * 100) / 100).toFixed(2);

// One readable line from the raw box-score numbers saved for a player in a round.
export function statLine(pos, s) {
  if (!s) return "";
  const out = [];
  if (pos === "K") {
    out.push(`${s.fg} of ${s.fgAtt} field goals`, `${s.xp} extra points`);
    if (s.bonus) out.push(`${s.bonus / 2} from 50+ yards`);
    return out.join(", ");
  }
  if (s.passYds || s.passTD || s.int) out.push(`${s.passYds} passing yards, ${s.passTD} TD, ${s.int} INT`);
  if (s.rushYds || s.rushTD) out.push(`${s.rushYds} rushing yards${s.rushTD ? `, ${s.rushTD} TD` : ""}`);
  if (s.rec || s.recYds || s.recTD) out.push(`${s.rec} catches for ${s.recYds} yards${s.recTD ? `, ${s.recTD} TD` : ""}`);
  if (s.fum) out.push(`${s.fum} fumble${s.fum > 1 ? "s" : ""} lost`);
  if (s.two) out.push(`${s.two} two-point conversion${s.two > 1 ? "s" : ""}`);
  return out.join("; ");
}
