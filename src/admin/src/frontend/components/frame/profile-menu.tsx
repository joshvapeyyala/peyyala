"use client";

// The profile menu, on every page: who's signed in, light or dark, the devices
// you're signed in on, and Sign out.
import { useEffect, useRef, useState } from "react";
import { callApi } from "../call-api";
import { Icon } from "../ui/icon";
import { setTheme, THEMES, toggleTheme, useTheme } from "../ui/theme";
import { deviceName } from "./device-name";
import styles from "./profile-menu.module.css";

type Device = { token: string; userAgent?: string | null; createdAt: string; current: boolean };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// A full page load, not a client navigation: nothing of the last session stays in memory
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
const toSignIn = () => window.location.assign("/login");

export function ProfileMenu({ user }: { user: { name: string; email: string } }) {
  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState<Device[]>();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const theme = useTheme();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Renews the session while the admin is in use (a page can't: it can't set cookies)
  useEffect(() => {
    callApi("/api/auth/get-session").then((answer) => {
      if (answer.error.error_code === 401) toSignIn();
    });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      }
      const typing = (event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      if (event.key.toLowerCase() === "d" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) toggleTheme();
    };
    const onClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  async function loadDevices() {
    const answer = await callApi<{ sessions: Device[] }>("/api/auth/list-sessions");
    if (answer.hasError) return setProblem(answer.error.message);
    setDevices(answer.data.sessions);
  }

  function toggle() {
    setOpen(!open);
    setProblem("");
    if (!open) loadDevices();
  }

  async function send(path: string, body: object, then: () => unknown) {
    setBusy(true);
    setProblem("");
    const answer = await callApi(path, body);
    // Already signed out elsewhere: the sign-in page is the right place either way
    if (answer.error.error_code === 401) return toSignIn();
    if (answer.hasError) setProblem(answer.error.message);
    else await then();
    setBusy(false);
  }

  const others = devices?.some((device) => !device.current);

  return (
    <div className={styles.root} ref={root}>
      <button type="button" className={styles.avatar} ref={button} onClick={toggle} aria-expanded={open} aria-controls="profile-menu" aria-label="Profile and appearance">
        {initials(user.name)}
      </button>
      {open && (
        <div className={styles.menu} id="profile-menu">
          <div className={styles.who}>
            <b>{user.name}</b>
            <span>{user.email}</span>
          </div>

          <section className={styles.part}>
            <h2>Appearance</h2>
            <div className={styles.themes}>
              {THEMES.map(({ id, label, icon }) => (
                <button type="button" key={id} aria-pressed={theme === id} onClick={() => setTheme(id)}>
                  <Icon name={icon} />
                  {label}
                </button>
              ))}
            </div>
            <p>
              Press <kbd>D</kbd> to switch
            </p>
          </section>

          <section className={styles.part}>
            <h2>Signed in on</h2>
            {!devices && !problem && <p>Loading…</p>}
            <ul className={styles.devices}>
              {devices?.map(({ token, userAgent, createdAt, current }) => {
                const { name, phone } = deviceName(userAgent);
                return (
                  <li key={token}>
                    <Icon name={phone ? "phone" : "laptop"} />
                    <span>
                      <b>{name}</b>
                      {current ? "This device" : `Since ${day(createdAt)}`}
                    </span>
                    {!current && (
                      <button type="button" disabled={busy} aria-label={`Sign out ${name}`} onClick={() => send("/api/auth/revoke-session", { token }, loadDevices)}>
                        Sign out
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {others && (
              <button type="button" className={styles.everywhere} disabled={busy} onClick={() => send("/api/auth/revoke-other-sessions", {}, loadDevices)}>
                Sign out everywhere but here
              </button>
            )}
            {problem && (
              <p className={styles.problem} role="alert">
                {problem}
              </p>
            )}
          </section>

          <button type="button" className={styles.out} disabled={busy} onClick={() => send("/api/auth/sign-out", {}, toSignIn)}>
            <Icon name="signOut" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
