"use client";

// The profile button (top right) and its menu: who's signed in, a quick
// availability switch, links, and Sign out. Arrow keys move through the
// items, Escape closes it and returns to the button.
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AVAILABILITY, SITE_ADDRESS, availabilityById } from "../../options";
import { unreadCount, useAdmin } from "../../state/admin-store";
import { Count } from "../bits";
import { GoogleLogo, Icon, type IconName } from "../icon";

type Account = { name: string; initials: string; email: string; lastSignIn: string };

const SITE_URL = "https://peyyala.com";

/** The plain links in the middle of the menu */
const LINKS: { id: string; label: string; icon: IconName; href?: string; external?: boolean; copy?: string; count?: boolean }[] = [
  { id: "site", label: "View peyyala.com", icon: "external", href: SITE_ADDRESS, external: true },
  { id: "copy", label: "Copy site link", icon: "copy", copy: SITE_URL },
  { id: "inbox", label: "Inbox", icon: "inbox", href: "/admin/inbox", count: true },
  { id: "settings", label: "Settings", icon: "settings", href: "/admin/settings" },
];

export function ProfileMenu({ account }: { account: Account }) {
  const { settings, conversations, actions } = useAdmin();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const availability = availabilityById(settings.availability.id);
  const unread = unreadCount(conversations);

  // Close on a click outside
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // On open, focus the chosen availability
  useEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>("[aria-checked=true]")?.focus();
  }, [open]);

  function close(focusButton = false) {
    setOpen(false);
    if (focusButton) button.current?.focus();
  }

  function onMenuKey(e: KeyboardEvent) {
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      items[(moves[e.key] + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      close(true);
    } else if (e.key === "Tab") {
      close();
    }
  }

  async function copy(text: string) {
    close(true);
    try { await navigator.clipboard.writeText(text); } catch { /* still say so: the link is short enough to type */ }
    actions.showToast("Link to peyyala.com copied.");
  }

  return (
    <div className="user" ref={box}>
      <button
        ref={button}
        className="user-btn"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); setOpen(true); } }}
      >
        <span className="av-wrap">
          <span className="av" aria-hidden="true">{account.initials}</span>
          <i className="av-dot" style={{ background: availability.color }} />
        </span>
        <div><b>{settings.mail.name}</b><small>{availability.label}</small></div>
        <Icon name="chevronDown" className="chev-d" />
      </button>

      {open && (
        <div className="user-menu" role="menu" aria-label="Profile" ref={menu} onKeyDown={onMenuKey}>
          <div className="um-who">
            <span className="av-wrap">
              <span className="av" aria-hidden="true">{account.initials}</span>
              <i className="av-dot" style={{ background: availability.color }} />
            </span>
            <div>
              <b>{settings.mail.name}<span className="chip ink">Admin</span></b>
              <small><GoogleLogo />{account.email}</small>
            </div>
          </div>

          <div className="um-grp">
            <p className="um-lbl">Availability</p>
            <div className="um-av" role="group" aria-label="Availability">
              {AVAILABILITY.map((a) => (
                <button
                  key={a.id}
                  className="um-item"
                  type="button"
                  role="menuitemradio"
                  tabIndex={-1}
                  aria-checked={a.id === settings.availability.id}
                  onClick={() => { close(true); actions.quickAvailability(a.id); }}
                >
                  <i style={{ background: a.color }} />
                  <span>{a.label}<small>{a.hint}</small></span>
                  <Icon name="check" className="tick" />
                </button>
              ))}
            </div>
          </div>

          <div className="um-grp">
            {LINKS.map((link) => {
              const content = (
                <>
                  <Icon name={link.icon} />
                  {link.label}
                  {link.count ? <Count n={unread} /> : link.external ? <span className="hint">↗</span> : null}
                </>
              );
              if (link.copy) {
                return (
                  <button key={link.id} className="um-item" type="button" role="menuitem" tabIndex={-1} onClick={() => copy(link.copy!)}>
                    {content}
                  </button>
                );
              }
              return link.external ? (
                <a key={link.id} className="um-item" href={link.href} target="_blank" rel="noopener" role="menuitem" tabIndex={-1} onClick={() => close()}>
                  {content}
                </a>
              ) : (
                <Link key={link.id} className="um-item" href={link.href!} role="menuitem" tabIndex={-1} onClick={() => close()}>
                  {content}
                </Link>
              );
            })}
          </div>

          <div className="um-grp">
            {/* Sign-in comes in step 6; until then this goes back to the sign-in page */}
            <Link className="um-item danger" href="/admin/login" role="menuitem" tabIndex={-1} onClick={() => close()}>
              <Icon name="signOut" />Sign out
            </Link>
          </div>
          <p className="um-foot">Last sign-in {account.lastSignIn}</p>
        </div>
      )}
    </div>
  );
}
