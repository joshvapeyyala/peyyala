"use client";

// The side menu: sections that fold away, links from admin/nav.ts, and the
// Collapse button. Folded (icons only) by button on desktops, always on
// tablets; on phones it's a drawer opened from the top bar.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav, isCurrent } from "../../nav";
import { unreadCount, useAdmin } from "../../state/admin-store";
import { Count } from "../bits";
import { Icon } from "../icon";

type Props = { collapsed: boolean; canCollapse: boolean; onCollapse: () => void; drawerOpen: boolean; onNavigate: () => void };

export function SideNav({ collapsed, canCollapse, onCollapse, drawerOpen, onNavigate }: Props) {
  const pathname = usePathname();
  const { conversations } = useAdmin();
  const unread = unreadCount(conversations);
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  return (
    <aside className={drawerOpen ? "side open" : "side"} id="side">
      <div className="side-brand">
        <Link href="/admin" title="Peyyala admin" onClick={onNavigate}>
          <span className="mark" aria-hidden="true">JP</span>
          <span className="label">Peyyala</span>
          <span className="chip ink">Admin</span>
        </Link>
      </div>

      <nav className="side-nav" aria-label="Admin">
        {nav.map((section) => (
          <div key={section.id} className={closed[section.id] ? "sec closed" : "sec"}>
            <button
              className="sec-h"
              type="button"
              aria-expanded={!closed[section.id]}
              onClick={() => setClosed((c) => ({ ...c, [section.id]: !c[section.id] }))}
            >
              {section.label}
              <Icon name="chevronDown" className="chev" strokeWidth={2.2} />
            </button>
            <div className="sec-body">
              <div>
                {section.items.map((item) => {
                  const showCount = item.count && unread > 0;
                  return (
                    <Link
                      key={item.id}
                      className={showCount ? "nav-a has-unread" : "nav-a"}
                      href={item.href}
                      title={item.label}
                      aria-current={isCurrent(item, pathname) ? "page" : undefined}
                      onClick={onNavigate}
                    >
                      <Icon name={item.icon} />
                      <span className="label">{item.label}</span>
                      {item.count && <Count n={unread} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </nav>

      {canCollapse && (
        <div className="side-foot">
          <button className="foot-a" type="button" data-collapse onClick={onCollapse} title={collapsed ? "Expand menu" : "Collapse menu"} aria-label={collapsed ? "Expand menu" : "Collapse menu"}>
            <Icon name="collapse" />
            <span className="label">{collapsed ? "Expand" : "Collapse"}</span>
          </button>
        </div>
      )}
    </aside>
  );
}
