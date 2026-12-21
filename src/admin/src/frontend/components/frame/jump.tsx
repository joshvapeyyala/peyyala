"use client";

// Ctrl K: type a few letters of any page, then Enter
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { features } from "../../feature-list";
import { Icon, type IconName } from "../ui/icon";
import styles from "./jump.module.css";
import { sectionHref } from "./nav";

type Target = { group: string; name: string; about: string; icon: IconName; href: string };

const ready = features.filter((feature) => feature.ready);
const pages: Target[] = ready.flatMap(({ id, name: group, sections = [] }) =>
  sections.flatMap((section) =>
    section.pages.map((page) => ({
      group,
      // A first page goes by its section's name: "Overview" alone says nothing
      name: page.id ? page.name : section.name,
      about: page.id ? section.name : section.about,
      icon: section.icon,
      href: sectionHref(`/${id}`, section, page),
    })),
  ),
);
const targets: Target[] = [
  ...pages,
  { group: "Apps", name: "All apps", about: "The first page", icon: "apps", href: "/" },
  ...ready.map(({ id, name, about, icon }) => ({ group: "Apps", name, about, icon, href: `/${id}` })),
];

export function Jump() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = targets.filter(({ group, name, about }) => words.every((word) => `${name} ${about} ${group}`.toLowerCase().includes(word)));

  const open = useCallback(() => {
    setQuery("");
    setPicked(0);
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else open();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function go(target?: Target) {
    if (!target) return;
    dialog.current?.close();
    router.push(target.href);
  }

  function onInputKey(event: ReactKeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && found.length) {
      event.preventDefault();
      const next = (picked + step + found.length) % found.length;
      setPicked(next);
      document.getElementById(`jump-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(found[picked]);
    }
  }

  return (
    <>
      <button type="button" className={styles.find} onClick={open} aria-label="Jump to a page" aria-keyshortcuts="Control+K">
        <Icon name="search" />
        <span>Jump to…</span>
        <kbd>Ctrl K</kbd>
      </button>
      {/* A click on the dialog itself is a click outside the box */}
      <dialog ref={dialog} className={styles.dialog} aria-label="Jump to a page" onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
        <div className={styles.box}>
          <div className={styles.input}>
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPicked(0);
              }}
              onKeyDown={onInputKey}
              placeholder="Jump to a page…"
              aria-label="Page"
              role="combobox"
              aria-expanded="true"
              aria-controls="jump-list"
              aria-activedescendant={found.length ? `jump-${picked}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            <kbd>Esc</kbd>
          </div>
          <div className={styles.list} id="jump-list" role="listbox" aria-label="Pages">
            {found.map((target, i) => (
              <div key={target.href} role="presentation">
                {target.group !== found[i - 1]?.group && <p role="presentation">{target.group}</p>}
                <button type="button" id={`jump-${i}`} role="option" aria-selected={i === picked} tabIndex={-1} onPointerMove={() => setPicked(i)} onClick={() => go(target)}>
                  <Icon name={target.icon} />
                  <b>{target.name}</b>
                  <span>{target.about}</span>
                </button>
              </div>
            ))}
          </div>
          {!found.length && (
            <p className={styles.none} role="status">
              Nothing matches.
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
