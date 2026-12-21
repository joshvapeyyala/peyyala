"use client";

// How the code is laid out, two ways: a tree like an editor's explorer, or a
// list with a table for each folder at the top. Lines only read: clicking one
// opens its details, and Edit is in there.
import { createPortal } from "react-dom";
import { Fragment, useState, type ReactNode } from "react";
import { Button } from "../../../../components/ui/button";
import { PopUp, type PopUpForm } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useKept } from "../../../../components/ui/use-kept";
import { plural } from "../../../../lib/format";
import { itemOf } from "../features";
import { HOLDS, treeText, walk, type Folder } from "../folders";
import type { Place } from "./feature-forms";
import { FolderDetails } from "./folder-details";
import { useFolderForms, type FolderChoices } from "./folder-forms";
import { FolderIcon } from "./folder-icon";
import styles from "./folder-tree.module.css";

const VIEWS = [
  { id: "tree", name: "Tree", icon: "tree" },
  { id: "list", name: "List", icon: "menu" },
] as const;
const VIEW_IDS = VIEWS.map(({ id }) => id);
/** Remembered between visits, so the page opens the way you left it */
const KEPT = { view: "peyyala.admin.folders.view", showFor: "peyyala.admin.folders.for" };

/** What's open over the page: one's details, or a form. Cancel goes back to the details it came from;
 * once it's saved or deleted (done), it just closes, so Undo can be clicked. */
type Over = { kind: "details"; id: string } | { kind: "form"; form: PopUpForm; back?: string; done?: boolean };

type ExplorerProps = { plan: Place & { name: string }; tree: Folder[]; choices: FolderChoices };

/** What's left of the tree when looking: the ones that match, and the folders on the way to them */
function matching(nodes: Folder[], keep: (node: Folder) => boolean): Folder[] {
  return nodes.flatMap((node) => {
    const kids = matching(node.kids, keep);
    return keep(node) || kids.length ? [{ ...node, kids }] : [];
  });
}

/** The name, with what you're looking for marked */
function Marked({ name, looking }: { name: string; looking: string }) {
  const at = looking ? name.toLowerCase().indexOf(looking) : -1;
  if (at < 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, at)}
      <mark>{name.slice(at, at + looking.length)}</mark>
      {name.slice(at + looking.length)}
    </>
  );
}

export function FolderExplorer({ plan, tree, choices }: ExplorerProps) {
  const { say } = useNotice();
  const [view, setView, viewKnown] = useKept(KEPT.view, VIEW_IDS);
  const [forShown, setForShown] = useKept(KEPT.showFor, ["no", "yes"] as const);
  const showFor = forShown === "yes";
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  /** What was open before Collapse, to open again */
  const [wasOpen, setWasOpen] = useState<string[]>([]);
  const [picked, setPicked] = useState<string>();
  const [text, setText] = useState("");
  const [onlyToFinish, setOnlyToFinish] = useState(false);
  const [over, setOver] = useState<Over>();

  const all = walk(tree);
  const byId = new Map(all.map((one) => [one.id, one]));
  const folders = all.filter(({ folder }) => folder);
  const toFinish = all.filter(({ toFinish }) => toFinish.length).length;
  const looking = text.trim().toLowerCase();
  const finishing = onlyToFinish && toFinish > 0;
  const filtering = Boolean(looking) || finishing;
  const keep = (node: Folder) => (!looking || node.name.toLowerCase().includes(looking)) && (!finishing || node.toFinish.length > 0);
  const shown = filtering ? matching(tree, keep) : tree;

  /** Opens a folder and the folders on the way to it */
  const reveal = (id: string | null) => {
    const chain: string[] = [];
    for (let at = id; at; at = byId.get(at)?.parent ?? null) chain.push(at);
    if (chain.length) setOpen((was) => new Set([...was, ...chain]));
  };

  const { addForm, editForm } = useFolderForms(plan, choices, (id, parent) => {
    reveal(parent);
    setPicked(id);
    setOnlyToFinish(false);
  });

  const toggle = (id: string) =>
    setOpen((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });

  const details = (id: string) => {
    setPicked(id);
    reveal(byId.get(id)?.parent ?? null);
    setOver({ kind: "details", id });
  };

  /** The folder new things go in: the picked folder, or the picked file's */
  const pickedFolder = () => {
    const one = picked ? byId.get(picked) : undefined;
    if (!one) return null;
    return one.folder ? one : one.parent ? (byId.get(one.parent) ?? null) : null;
  };

  const markDone = () => setOver((now) => (now?.kind === "form" ? { ...now, done: true } : now));

  /** A form that notes when it's saved */
  const showForm = (form: PopUpForm, back?: string) => {
    const save: PopUpForm["save"] = async (sent) => {
      const answer = await form.save(sent);
      if (!answer.hasError) markDone();
      return answer;
    };
    setOver({ kind: "form", form: { ...form, save }, back });
  };

  const add = (under: Folder | null, folder = true, back?: string) => {
    if (under) reveal(under.id);
    showForm(addForm(under, folder), back);
  };

  const edit = (folder: Folder) => showForm(editForm(folder, markDone), folder.id);

  const closeForm = () => setOver((now) => (now?.kind === "form" && !now.done && now.back && byId.has(now.back) ? { kind: "details", id: now.back } : undefined));

  const collapse = () => {
    if (open.size) {
      setWasOpen([...open]);
      setOpen(new Set());
    } else setOpen(new Set(wasOpen.length ? wasOpen : folders.map(({ id }) => id)));
  };

  const copyTree = () => {
    navigator.clipboard?.writeText(`${plan.name}/\n${treeText(tree)}`).then(
      () => say({ text: `Copied the tree, ${plural(all.length, "line")}` }),
      () => say({ text: "The browser didn't let it be copied", bad: true }),
    );
  };

  const changeShowFor = () => setForShown(showFor ? "no" : "yes");

  // ── the tree ──
  const line = (node: Folder, depth: number): ReactNode => {
    const isOpen = node.folder && (filtering || open.has(node.id));
    const said = showFor && (node.for || node.holds || node.toFinish.length > 0);
    return (
      <Fragment key={node.id}>
        <div
          className={`${styles.line} ${picked === node.id ? styles.picked : ""}`}
          style={{ paddingLeft: 10 + depth * 18 }}
          data-item={itemOf(plan.id, node.id)}
          role="treeitem"
          aria-selected={picked === node.id}
          aria-expanded={node.folder ? isOpen : undefined}
        >
          <span className={styles.guides} aria-hidden="true">
            {Array.from({ length: depth }, (_, at) => (
              <i key={at} />
            ))}
          </span>
          {node.folder ? (
            <button type="button" className={`${styles.turn} ${isOpen ? styles.turned : ""}`} tabIndex={-1} aria-label={isOpen ? "Close" : "Open"} onClick={() => toggle(node.id)}>
              <Icon name="open" size={13} />
            </button>
          ) : (
            <i className={styles.turn} />
          )}
          <button
            type="button"
            className={`${styles.name} ${node.folder ? styles.folderName : ""}`}
            onClick={() => {
              setPicked(node.id);
              if (node.folder) toggle(node.id);
              else details(node.id);
            }}
          >
            <FolderIcon folder={node} open={isOpen} />
            <span>
              <Marked name={node.name} looking={looking} />
            </span>
            {!showFor && node.toFinish.length > 0 && <i className={styles.dot} title={`To finish: ${node.toFinish.join(", ")}`} />}
            {node.folder && !isOpen && node.kids.length > 0 && <em>{node.kids.length}</em>}
          </button>
          {said && (
            <button type="button" className={styles.said} tabIndex={-1} onClick={() => details(node.id)}>
              {node.holds && <em>{HOLDS[node.holds].name}</em>}
              {node.for ?? <i className={styles.ask}>To finish: {node.folder ? "what goes in it?" : "what is it for?"}</i>}
            </button>
          )}
          <button type="button" className={styles.about} aria-label={`About ${node.name}`} title={`About ${node.name}`} onClick={() => details(node.id)}>
            <Icon name="open" size={14} />
          </button>
        </div>
        {isOpen && node.kids.map((kid) => line(kid, depth + 1))}
      </Fragment>
    );
  };

  const tools = [
    { name: "New file", icon: "newFile" as const, run: () => add(pickedFolder(), false) },
    { name: "New folder", icon: "newFolder" as const, run: () => add(pickedFolder(), true) },
    { name: open.size ? "Collapse folders" : "Open them again", icon: open.size ? ("collapse" as const) : ("expand" as const), run: collapse },
    { name: "Copy as text", icon: "copy" as const, run: copyTree },
  ];

  const explorer = (
    <div className={styles.explorer}>
      <div className={styles.head}>
        <FolderIcon folder={{ folder: true, name: "" }} open />
        <b>{plan.name.toUpperCase()}</b>
        <label className={styles.find}>
          <Icon name="search" size={14} />
          <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Find a file" aria-label="Find a file or folder" autoComplete="off" spellCheck={false} />
        </label>
        <span className={styles.tools}>
          {tools.map(({ name, icon, run }) => (
            <button key={icon} type="button" title={name} aria-label={name} onClick={run}>
              <Icon name={icon} size={15} />
            </button>
          ))}
          <button type="button" title={showFor ? "Hide what each is for" : "Show what each is for"} aria-label="Show what each is for" aria-pressed={showFor} className={showFor ? styles.on : undefined} onClick={changeShowFor}>
            <Icon name="lines" size={15} />
          </button>
        </span>
      </div>
      <div className={styles.body} role="tree" aria-label="Folders and files">
        {shown.length ? (
          shown.map((node) => line(node, 0))
        ) : (
          <p className={styles.nothing}>
            {looking ? `Nothing${finishing ? " left to finish" : ""} called “${text.trim()}”.` : "Nothing left to finish."}{" "}
            <button
              type="button"
              onClick={() => {
                setText("");
                setOnlyToFinish(false);
              }}
            >
              Show everything
            </button>
          </p>
        )}
      </div>
    </div>
  );

  // ── the list: a table for each folder at the top, then the files at the top ──
  const row = (node: Folder, top?: Folder) => {
    const path = node.path.slice(top ? top.path.length : 0);
    const cut = path.replace(/\/$/, "").lastIndexOf("/") + 1;
    return (
      <button key={node.id} type="button" className={styles.row} data-item={itemOf(plan.id, node.id)} onClick={() => details(node.id)}>
        <span className={styles.path}>
          <FolderIcon folder={node} />
          <code>
            <span>{path.slice(0, cut)}</span>
            {path.slice(cut)}
          </code>
          {node.toFinish.length > 0 && <small className={styles.finish}>To finish</small>}
        </span>
        <span className={styles.for}>{node.for ?? <span className={styles.none}>—</span>}</span>
        <span className={styles.holds}>{node.holds ? HOLDS[node.holds].name : <span className={styles.none}>—</span>}</span>
        <span className={styles.go} aria-hidden="true">
          <Icon name="open" size={15} />
        </span>
      </button>
    );
  };
  const tableHead = (
    <div className={styles.tableHead} aria-hidden="true">
      <span>Name</span>
      <span>What it&apos;s for</span>
      <span>Holds</span>
      <span />
    </div>
  );
  const keepRow = (node: Folder) => !finishing || node.toFinish.length > 0;
  const groups = tree
    .filter(({ folder }) => folder)
    .map((top) => ({ top, rows: walk(top.kids).filter(keepRow) }))
    .filter(({ top, rows }) => !finishing || rows.length > 0 || keepRow(top));
  const loose = tree.filter((node) => !node.folder && keepRow(node));
  const list =
    groups.length || loose.length ? (
      <div className={styles.list}>
        {groups.map(({ top, rows }) => (
          <section key={top.id} data-item={itemOf(plan.id, top.id)}>
            <h2 className={styles.groupHead}>
              <button type="button" onClick={() => details(top.id)}>
                <FolderIcon folder={top} open size={18} />
                {top.name}/
              </button>
              <em>{plural(top.count, "thing")}</em>
              {top.toFinish.length > 0 && <small className={styles.finish}>To finish</small>}
            </h2>
            {top.for && <p className={styles.groupFor}>{top.for}</p>}
            {rows.length ? (
              <div className={styles.table}>
                {tableHead}
                {rows.map((node) => row(node, top))}
              </div>
            ) : (
              <p className={`${styles.groupFor} ${styles.none}`}>Nothing inside yet.</p>
            )}
          </section>
        ))}
        {loose.length > 0 && (
          <section>
            <h2 className={styles.groupHead}>
              At the top <em>{plural(loose.length, "file")}</em>
            </h2>
            <div className={styles.table}>
              {tableHead}
              {loose.map((node) => row(node))}
            </div>
          </section>
        )}
      </div>
    ) : (
      <p className={styles.nothing}>
        Nothing left to finish. Every folder says what goes in it.{" "}
        <button type="button" onClick={() => setOnlyToFinish(false)}>
          Show everything
        </button>
      </p>
    );

  const shownDetails = over?.kind === "details" ? byId.get(over.id) : undefined;

  return (
    <>
      <div className={styles.bar}>
        <span>
          {plural(folders.length, "folder")} · {plural(all.length - folders.length, "file")}
          {toFinish > 0 && (
            <>
              {" · "}
              <button type="button" className={`${styles.finishToggle} ${onlyToFinish ? styles.on : ""}`} aria-pressed={onlyToFinish} title={onlyToFinish ? "Show everything" : "Show only what's left to finish"} onClick={() => setOnlyToFinish(!onlyToFinish)}>
                {toFinish} to finish
              </button>
            </>
          )}
        </span>
        <span className={styles.switch} role="group" aria-label="Show the folders as">
          {VIEWS.map(({ id, name, icon }) => (
            <button key={id} type="button" className={view === id ? styles.on : undefined} aria-pressed={view === id} onClick={() => setView(id)}>
              <Icon name={icon} size={14} /> {name}
            </button>
          ))}
        </span>
        <Button look="main" onClick={() => add(null)}>
          <Icon name="plus" /> Add
        </Button>
      </div>
      {/* Until the remembered view is known, room for it, not the wrong one */}
      {!viewKnown ? <div className={styles.waiting} /> : view === "tree" || !all.length ? explorer : list}
      {shownDetails &&
        createPortal(
          <FolderDetails
            key={shownDetails.id}
            folder={shownDetails}
            slug={plan.slug}
            all={all}
            holds={choices.holds}
            open={details}
            edit={() => edit(shownDetails)}
            addInside={() => add(shownDetails, true, shownDetails.id)}
            close={() => setOver((now) => (now?.kind === "details" && now.id === shownDetails.id ? undefined : now))}
          />,
          document.body,
        )}
      {over?.kind === "form" && createPortal(<PopUp {...over.form} close={closeForm} />, document.body)}
    </>
  );
}
