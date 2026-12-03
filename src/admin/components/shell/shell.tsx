"use client";

// The signed-in frame: side menu, top bar with the profile menu, the page,
// and the toast and confirm dialog every page can use.
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ConfirmHost, ToastHost } from "../feedback";
import { Icon } from "../icon";
import { ProfileMenu } from "./profile-menu";
import { SideNav } from "./side-nav";

type Screen = "phone" | "tablet" | "desktop";
const QUERIES: [Screen, string][] = [
  ["phone", "(max-width:760px)"],
  ["tablet", "(min-width:761px) and (max-width:1099px)"],
];
const screenNow = (): Screen => QUERIES.find(([, q]) => matchMedia(q).matches)?.[0] ?? "desktop";
const subscribe = (onChange: () => void) => {
  const lists = QUERIES.map(([, q]) => matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
};

type Account = { name: string; initials: string; email: string; lastSignIn: string };

export function Shell({ account, children }: { account: Account; children: ReactNode }) {
  const screen = useSyncExternalStore(subscribe, screenNow, () => "desktop" as Screen);
  const [collapsedByButton, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  // Folded: by button on desktops, always on tablets, never in the phone drawer
  const collapsed = screen === "tablet" || (screen === "desktop" && collapsedByButton);

  return (
    <div className={collapsed ? "app collapsed" : "app"} onKeyDown={(e) => { if (e.key === "Escape") setDrawer(false); }}>
      <SideNav
        collapsed={collapsed}
        canCollapse={screen === "desktop"}
        onCollapse={() => setCollapsed((c) => !c)}
        drawerOpen={drawer}
        onNavigate={() => setDrawer(false)}
      />
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" type="button" aria-label="Open menu" aria-controls="side" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <Icon name="menu" />
          </button>
          <ProfileMenu account={account} />
        </header>
        {children}
      </div>

      <ToastHost />
      <ConfirmHost />
    </div>
  );
}
