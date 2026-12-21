"use client";

// A folder or file, read first: what it's for, its kind, what it holds, how
// the files inside are named, what's inside. Edit is in its footer.
import Link from "next/link";
import { Button } from "../../../../components/ui/button";
import { Cells, Details, detailsStyles as shared, Part } from "../../../../components/ui/details";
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
  const { say } = useNotice();
  const byId = new Map(all.map((one) => [one.id, one]));
  const above: Folder[] = [];
  for (let up = folder.parent && byId.get(folder.parent); up; up = up.parent ? byId.get(up.parent) : undefined) above.unshift(up);
  const index = all.findIndex(({ id }) => id === folder.id);
  const inside = folder.folder ? all.filter(({ path }) => path !== folder.path && path.startsWith(folder.path)) : [];
  const held = folder.holds && HOLDS[folder.holds];
  const step = (other?: Folder) => other && { name: other.path, go: () => open(other.id) };

  const cells = [
    {
      name: "Kind",
      icon: "folder" as const,
      value: (
        <>
          <span className={shared.chip}>{folder.folder ? "Folder" : fileType(folder.name).kind}</span>
          {folder.folder && <small>{inside.length ? `${plural(inside.filter((one) => one.folder).length, "folder")}, ${plural(inside.filter((one) => !one.folder).length, "file")} inside` : "empty"}</small>}
        </>
      ),
    },
    {
      name: "Holds",
      icon: "plus" as const,
      value: !held ? (
        <span className={shared.none}>Nothing linked</span>
      ) : held.page ? (
        <Link className={`${shared.chip} ${shared.link}`} href={`${planHref(slug)}/${held.page}`}>
          {held.name} · {holds[folder.holds as keyof HoldsCounts]}
        </Link>
      ) : (
        <span className={shared.chip}>{held.name}</span>
      ),
    },
    ...(folder.folder
      ? [
          { name: "Naming", icon: "edit" as const, value: folder.naming ? <code className={styles.code}>{folder.naming}</code> : <span className={shared.none}>Not said</span> },
          { name: "Example", icon: "file" as const, value: folder.example ? <code className={styles.code}>{folder.example}</code> : <span className={shared.none}>None yet</span> },
        ]
      : []),
  ];

  return (
    <Details
      label={folder.name}
      kicker={folder.folder ? "Folder" : "File"}
      title={
        <>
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
        </>
      }
      under={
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
      }
      steps={{ at: index + 1, of: all.length, previous: step(all[index - 1]), next: step(all[index + 1]) }}
      edit={edit}
      close={close}
    >
      <p className={folder.for ? shared.lead : `${shared.lead} ${shared.none}`}>{folder.for ?? (folder.folder ? "Doesn't say what goes in it yet." : "Doesn't say what it does yet.")}</p>
      {folder.toFinish.length > 0 && (
        <p className={shared.todo}>
          <b>To finish:</b> {folder.toFinish.join(", ")}. Use <b>Edit</b>.
        </p>
      )}
      <Cells cells={cells} />
      {folder.folder && (
        <Part title="Inside">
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
            <p className={shared.none}>Nothing inside yet.</p>
          )}
          <Button onClick={addInside}>
            <Icon name="plus" /> Add inside
          </Button>
        </Part>
      )}
      {folder.note && (
        <Part title="Notes">
          <p className={shared.note}>{folder.note}</p>
        </Part>
      )}
    </Details>
  );
}
