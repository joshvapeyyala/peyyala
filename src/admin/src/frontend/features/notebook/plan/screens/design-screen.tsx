// System design's first page: what it's for, and the way into the drawing and the decisions
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { Icon } from "../../../../components/ui/icon";
import { PageTitle } from "../../../../components/ui/page-title";
import { plural } from "../../../../lib/format";
import { MiniDiagram } from "../components/mini-diagram";
import type { Design } from "../design";
import { decisionsHref, diagramHref, planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./design-screen.module.css";

/** What each part of the step means */
const INTRO = [
  { name: "Parts", text: "are the big pieces: who uses it, the website, the server, the database, and outside services like Google sign-in." },
  { name: "Arrows", text: "show who talks to whom. The line says how: asks and waits, sends and moves on, reads and writes, or calls back." },
  { name: "Flows", text: "walk through one thing someone does, step by step along the arrows, like signing in." },
  { name: "Key decisions", text: "say why you chose something, so whoever works on it next knows." },
  { name: "“If it stops”", text: "is the question to ask of every part: what breaks, and who notices?" },
];

/** How far the design has got */
export type DesignCounts = { parts: number; arrows: number; flows: number; decisions: number; toFinish: number };

type DesignScreenProps = { plan: Plan; design: Design; counts: DesignCounts };

export function DesignScreen({ plan, design, counts }: DesignScreenProps) {
  const { slug, name } = plan;
  const { parts, arrows, decisions } = design;
  const cards = [
    {
      name: "The design",
      href: diagramHref(slug),
      picture: parts.length > 0 && <MiniDiagram parts={parts} arrows={arrows} />,
      big: parts.length ? `${plural(counts.parts, "part")} · ${plural(counts.arrows, "arrow")} · ${plural(counts.flows, "flow")}` : "Not drawn yet",
      small: !parts.length ? "Add a part for each big piece, then the arrows between them." : counts.toFinish ? `${plural(counts.toFinish, "part")} to finish` : "Nothing to finish",
      needsYou: counts.toFinish > 0,
      go: parts.length ? "Open the design" : "Start the design",
    },
    {
      name: "Key decisions",
      href: decisionsHref(slug),
      picture: null,
      big: decisions.length ? plural(decisions.length, "decision") : "None written yet",
      small: decisions.length ? decisions.slice(0, 3).map(({ chose }) => chose).join(" · ") + (decisions.length > 3 ? " · …" : "") : "Write down the big choices, like one database or many, and why you made them.",
      needsYou: false,
      go: decisions.length ? "Open the decisions" : "Add a decision",
    },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "System design" }]} />
      <PageTitle title="System design">The parts {name} is made of and how they talk to each other. Draw it before the tables and APIs, so they fit its shape.</PageTitle>
      <ul className={styles.intro}>
        {INTRO.map(({ name, text }) => (
          <li key={name}>
            <b>{name}</b> {text}
          </li>
        ))}
      </ul>
      <div className={styles.cards}>
        {cards.map(({ name, href, picture, big, small, needsYou, go }) => (
          <Link key={name} href={href} className={styles.card}>
            {picture && <span className={styles.picture}>{picture}</span>}
            <span className={styles.words}>
              <small>{name}</small>
              <b>{big}</b>
              <span className={needsYou ? styles.needsYou : undefined}>{small}</span>
            </span>
            <span className={styles.go}>
              {go} <Icon name="open" size={14} />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
