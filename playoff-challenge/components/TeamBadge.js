import { teamColor, teamInk } from "../lib/teams";
export default function TeamBadge({ team, size = "md" }) {
  return <span className={`badge badge-${size}`} style={{ background: teamColor(team), color: teamInk(team) }}>{team}</span>;
}
