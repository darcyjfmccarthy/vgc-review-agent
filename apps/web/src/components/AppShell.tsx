import type { PropsWithChildren } from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/active-team", label: "Active Team" },
  { to: "/matchup-prep", label: "Matchup Prep" },
  { to: "/replay-review", label: "Replay Review" },
  { to: "/memory", label: "Memory" },
  { to: "/reports", label: "Reports" }
];

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <p className="eyebrow">VGC Coach</p>
          <h1>Prep Workspace</h1>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
