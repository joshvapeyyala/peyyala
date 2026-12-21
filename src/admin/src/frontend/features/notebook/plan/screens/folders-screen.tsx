// How a plan's code is laid out: the folders, the few files that matter, and what goes in each
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import type { FolderChoices } from "../components/folder-forms";
import { FolderExplorer } from "../components/folder-tree";
import type { Folder } from "../folders";
import { planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./folders-screen.module.css";

/** How far Folders has got */
export type FolderCounts = { folders: number; files: number; said: number; toFinish: number };

/** What this page is for, a line each */
const RULES = [
  { name: "Folders", says: "group the code. Say what goes in each one, so a new file always has an obvious home." },
  { name: "Files", says: "are only the ones that matter on their own, like the database schema or .env.example. You don't list every file." },
  { name: "Holds", says: "links a folder to the rest of the plan: the APIs, the tables, the settings. Then each of them has a place in the code." },
  { name: "Naming", says: "says how the files inside are named, like route.ts in one folder per API path." },
];

type FoldersScreenProps = { plan: Plan; tree: Folder[]; counts: FolderCounts } & FolderChoices;

export function FoldersScreen({ plan, tree, counts, places, holds }: FoldersScreenProps) {
  const { id, slug, name } = plan;
  const all = counts.folders + counts.files;
  const numbers = [
    { name: "Folders", count: counts.folders, of: "to group the code" },
    { name: "Files", count: counts.files, of: "that matter on their own" },
    { name: "Say what they're for", count: counts.said, of: `of ${all}` },
    { name: "To finish", count: counts.toFinish, of: counts.toFinish ? "with nothing said yet" : "every folder says" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Folders" }]} />
      <PageTitle title="Folders">How {name}&apos;s code is laid out, and what goes where.</PageTitle>
      <section className={styles.about} aria-label="What this step is for">
        <small>What this step is for</small>
        <p>How {name}&apos;s code is laid out: the folders, the few files that matter, and what goes in each. Agree it before writing code, so everyone puts things in the same place.</p>
        <ul>
          {RULES.map((rule) => (
            <li key={rule.name}>
              <b>{rule.name}</b> {rule.says}
            </li>
          ))}
        </ul>
      </section>
      {all > 0 && <Counts counts={numbers} />}
      <FolderExplorer plan={{ id, slug, name }} tree={tree} choices={{ places, holds }} />
    </>
  );
}
