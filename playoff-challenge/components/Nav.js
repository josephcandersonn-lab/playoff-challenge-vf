"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LINKS = [["/", "Leaderboard"], ["/players", "Players"], ["/bracket", "Playoff picture"], ["/enter", "Submit entry"], ["/rules", "Rules"]];
export default function Nav() {
  const path = usePathname() || "/";
  return (<nav className="nav" aria-label="Main">
    {LINKS.map(([href, text]) => {
      const on = href === "/" ? path === "/" || path.startsWith("/entry") : path.startsWith(href) || (href === "/bracket" && path.startsWith("/contenders")) || (href === "/players" && path.startsWith("/player"));
      return <Link key={href} href={href} prefetch={false} aria-current={on ? "page" : undefined}>{text}</Link>;
    })}
  </nav>);
}
