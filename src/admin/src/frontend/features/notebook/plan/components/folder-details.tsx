"use client";

// A folder or file, read first: what it's for, its kind, what it holds, how
// the files inside are named, what's inside. Edit is in its footer.
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "../../../../components/ui/button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { plural } from "../../../../lib/format";
import { fileType, HOLDS, type Folder, type HoldsCounts } from "../folders";
import { planHref } from "../links";
import { FolderIcon } from "./folder-icon";
import styles from "./folder-details.module.css";

type DetailsProps = {
  folder: Folder;
  slug: string;
  /** Everything, in the tree's order, for Previous and Next */
  all: Folder[];
  holds: HoldsCounts;
  open: (id: string) => void;
  edit: () => void;
  addInside: () => void;
  close: () => void;
};

export function FolderDetails({ folder, slug, all, holds, open, edit, addInside, close }: DetailsProps) {
  const root = useRef<HTMLDialogElement>(null);
  const { say } = useNotice();
  const byId = new Map(all.map((one) => [one.id, one]));
  const above: Folder[] = [];
  for (let up = folder.parent && byId.get(folder.parent); up; up = up.parent ? byId.get(up.parent) : undefined) above.unshift(up);
  const index = all.findIndex(({ id }) => id === folder.id);
  const inside = folder.folder ? all.filter(({ path }) => path !== folder.path && path.startsWith(folder.path)) : [];
  const held = folder.holds && HOLDS[folder.holds];

  useEffect(() => {
    if (!root.current?.open) root.current?.showModal();
  }, []);

  const cells = [
    {
      name: "Kind",
      icon: "folder" as const,
      value: (
        <>
          <span className={styles.chip}>{folder.folder ? "Folder" : fileType(folder.name).kind}</span>
          {folder.folder && <small>{inside.length ? `${plural(inside.filter((one) => one.folder).length, "folder")}, ${plural(inside.filter((one) => !one.folder).length, "file")} inside` : "empty"}</small>}
        </>
      ),
    },
    {
      name: "Holds",
      icon: "plus" as const,
      value: !held ? (
        <span className={styles.none}>Nothing linked</span>
      ) : held.page ? (
        <Link className={`${styles.chip} ${styles.link}`} href={`${planHref(slug)}/${held.page}`}>
          {held.name} · {holds[folder.holds as keyof HoldsCounts]}
        </Link>
      ) : (
        <span className={styles.chip}>{held.name}</span>
      ),
    },
    ...(folder.folder
      ? [
          { name: "Naming", icon: "edit" as const, value: folder.naming ? <code className={styles.code}>{folder.naming}</code> : <span className={styles.none}>Not said</span> },
          { name: "Example", icon: "file" as const, value: folder.example ? <code className={styles.code}>{folder.example}</code> : <span className={styles.none}>None yet</span> },
        ]
      : []),
  ];

  const step = (by: number) => {
    const next = all[index + by];
    if (next) open(next.id);
  };

  return (
    <dialog ref={root} className={styles.dialog} aria-label={folder.name} onClose={close} onPointerDown={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
      <header>
        <small className={styles.kicker}>{folder.folder ? "Folder" : "File"}</small>
        <h2>
          <FolderIcon folder={folder} open size={24} />
          <span>{folder.name}</span>
          <button
            type="button"
            className={styles.copy}
            aria-label="Copy the path"
            title="Copy the path"
            onClick={() => navigator.clipboard?.writeText(folder.path).then(() => say({ text: `Copied ${folder.path}` }), () => say({ text: folder.path }))}
          >
            <Icon name="copy" size={15} />
          </button>
        </h2>
        <p className={styles.crumb}>
          {above.length ? (
            above.map((up) => (
              <span key={up.id}>
                <button type="button" onClick={() => open(up.id)} title={`Open ${up.name}/`}>
                  {up.name}
                </button>
                /
              </span>
            ))
          ) : (
            <span>At the top: </span>
          )}
          <b>
            {folder.name}
            {folder.folder && "/"}
          </b>
        </p>
        <button type="button" className={styles.close} aria-label="Close" onClick={() => root.current?.close()}>
          <Icon name="close" />
        </button>
      </header>
      <div className={styles.body}>
        <p className={folder.for ? styles.lead : `${styles.lead} ${styles.none}`}>{folder.for ?? (folder.folder ? "Doesn't say what goes in it yet." : "Doesn't say what it does yet.")}</p>
        {folder.toFinish.length > 0 && (
          <p className={styles.todo}>
            <b>To finish:</b> {folder.toFinish.join(", ")}. Use <b>Edit</b>.
          </p>
        )}
        <dl className={styles.cells}>
          {cells.map(({ name, icon, value }) => (
            <div key={name}>
              <dt>
                <Icon name={icon} size={13} /> {name}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {folder.folder && (
          <section className={styles.part}>
            <h3>Inside</h3>
            {folder.kids.length ? (
              <div className={styles.kids}>
                {folder.kids.map((kid) => (
                  <button key={kid.id} type="button" onClick={() => open(kid.id)} title={kid.for ?? undefined}>
                    <FolderIcon folder={kid} size={15} />
                    {kid.name}
                    {kid.folder && "/"}
                    {kid.toFinish.length > 0 && <i className={styles.dot} title="To finish" />}
                  </button>
                ))}
              </div>
            ) : (
              <p className={styles.none}>Nothing inside yet.</p>
            )}
            <Button onClick={addInside}>
              <Icon name="plus" /> Add inside
            </Button>
          </section>
        )}
        {folder.note && (
          <section className={styles.part}>
            <h3>Notes</h3>
            <p className={styles.note}>{folder.note}</p>
          </section>
        )}
      </div>
      <footer>
        <Button aria-label="Previous" title={all[index - 1]?.path} disabled={index <= 0} onClick={() => step(-1)}>
          <Icon name="back" />
        </Button>
        <Button aria-label="Next" title={all[index + 1]?.path} disabled={index >= all.length - 1} onClick={() => step(1)}>
          <Icon name="open" />
        </Button>
        <span className={styles.place}>
          {index + 1} of {all.length}
        </span>
        <Button onClick={() => root.current?.close()}>Close</Button>
        <Button onClick={edit}>
          <Icon name="edit" /> Edit
        </Button>
      </footer>
    </dialog>
  );
}

