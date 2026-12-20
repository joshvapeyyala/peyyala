"use client";

// A round of practice: one card at a time, then how it went. The cards are
// fixed when it starts: answering changes what the server would pick next.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { recordAnswer } from "@/backend/features/notebook/learn/actions";
import { Button, ButtonLink } from "../../../../components/ui/button";
import { Pill, type Tone } from "../../../../components/ui/pill";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty } from "../../../../components/ui/section";
import { useSave } from "../../../../components/ui/use-save";
import { Words } from "../../../../components/ui/words";
import { entryHref } from "../../work/links";
import { topicHref } from "../links";
import { RESULT, type Result } from "../states";
import { ResultBar } from "./result-bar";
import styles from "./round.module.css";

export type Card = { kind: "question" | "entry"; id: string; question: string; answer: string | null; result: Result; /** Its topic, or the log entry itself */ from: { id: string; name: string } };

/** How a card went in this round */
const WENT = {
  knew: { name: "Knew it", tone: "good" },
  miss: { name: "Not yet", tone: "bad" },
  skip: { name: "Skipped", tone: "plain" },
} satisfies Record<string, { name: string; tone: Tone }>;
type Went = keyof typeof WENT;

const FROM = {
  question: { href: topicHref, read: "Read the topic" },
  entry: { href: entryHref, read: "Read the log entry" },
};
const hrefOf = ({ kind, from }: Card) => FROM[kind].href(from.id);

/** For what just appeared, so the keyboard and screen readers follow along */
const focusOn = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
/** On a short screen, what you need next may be off it */
const bringIn = (element: HTMLElement | null) => element?.scrollIntoView({ block: "nearest" });

export function Round({ cards: first, none, back }: { cards: Card[]; none: string; /** The Practice page it came from */ back: string }) {
  const router = useRouter();
  const { save } = useSave(recordAnswer);
  const [cards, setCards] = useState(first);
  /** One for each card so far */
  const [went, setWent] = useState<Went[]>([]);
  const [ended, setEnded] = useState(false);

  function start(next: Card[]) {
    setCards(next);
    setWent([]);
    setEnded(false);
  }

  function answer(how: Went) {
    const { kind, id } = cards[went.length];
    // The next card doesn't wait. If it can't be saved, a notice says so.
    if (how !== "skip") void save({ kind, id, knew: how === "knew" });
    setWent([...went, how]);
  }

  if (!cards.length) {
    return (
      <div className={styles.round}>
        <Empty>{none}</Empty>
        <p className={styles.buttons}>
          <ButtonLink href={back}>Back to Practice</ButtonLink>
        </p>
      </div>
    );
  }
  if (ended || went.length === cards.length) {
    return <Summary cards={cards.slice(0, went.length)} went={went} back={back} again={start} />;
  }
  return (
    <div className={styles.round}>
      <div className={styles.top}>
        <span>
          {went.length + 1} of {cards.length}
        </span>
        <span className={styles.dots} aria-hidden="true">
          {cards.map(({ id }, i) => (
            <i key={id} className={i === went.length ? styles.now : styles[went[i]]} />
          ))}
        </span>
        <Button look="small" onClick={() => (went.length ? setEnded(true) : router.push(back))}>
          End round
        </Button>
      </div>
      <CardToAnswer key={cards[went.length].id} card={cards[went.length]} answer={answer} />
    </div>
  );
}

function CardToAnswer({ card, answer }: { card: Card; answer: (how: Went) => void }) {
  const [typed, setTyped] = useState("");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = () => setShown(true);
    const keys: Record<string, (() => void) | undefined> = shown
      ? { "1": () => answer("knew"), "2": () => answer("miss"), s: () => answer("skip") }
      : { " ": show, Enter: show, s: () => answer("skip") };

    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = target.matches("input, textarea, select");
      const command = event.ctrlKey || event.metaKey || event.altKey;
      // Enter and Space already press the button or link you're on
      const pressing = target.matches("a, button") && (event.key === "Enter" || event.key === " ");
      const fromBox = typing && target.id === "typed" && (event.ctrlKey || event.metaKey) && event.key === "Enter";
      if (event.repeat || pressing || ((typing || command) && !fromBox)) return;
      const run = keys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!run) return;
      event.preventDefault();
      run();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown, answer]);

  const said = typed.trim();
  return (
    <>
      <div className={styles.card} ref={bringIn}>
        <div className={styles.from}>
          {/* Its topic only: a log entry's page has the answer on it, and the question names it */}
          <span>{card.kind === "question" ? card.from.name : "Your decision"}</span>
          <Pill tone={RESULT[card.result].tone}>{RESULT[card.result].name}</Pill>
        </div>
        <h2 ref={focusOn} tabIndex={-1}>
          {card.question}
        </h2>
        {shown ? (
          <>
            <div className={said ? styles.both : undefined}>
              {said && (
                <div className={styles.said}>
                  <h3>What you said</h3>
                  <Words>{said}</Words>
                </div>
              )}
              <div className={styles.answer} ref={focusOn} tabIndex={-1}>
                <h3>The answer</h3>
                {card.answer ? <Words>{card.answer}</Words> : <p>No answer written yet.</p>}
              </div>
            </div>
            <div className={styles.buttons} ref={bringIn}>
              <span>Did you know it?</span>
              <Link href={hrefOf(card)}>{FROM[card.kind].read} ›</Link>
              <Button look="main" onClick={() => answer("knew")}>
                Knew it <kbd>1</kbd>
              </Button>
              <Button onClick={() => answer("miss")}>
                Not yet <kbd>2</kbd>
              </Button>
            </div>
          </>
        ) : (
          <>
            <textarea id="typed" rows={3} value={typed} onChange={(event) => setTyped(event.target.value)} aria-label="Your answer" placeholder="Say it out loud, or type your answer here first (optional)" />
            <div className={styles.buttons}>
              <Button look="main" onClick={() => setShown(true)}>
                Show the answer <kbd>Space</kbd>
              </Button>
              <Button onClick={() => answer("skip")}>
                Skip <kbd>S</kbd>
              </Button>
            </div>
          </>
        )}
      </div>
      {!shown && (
        <p className={styles.keys}>
          In the box, <kbd>Ctrl</kbd> + <kbd>Enter</kbd> shows the answer.
        </p>
      )}
    </>
  );
}

function Summary({ cards, went, back, again }: { cards: Card[]; went: Went[]; back: string; again: (cards: Card[]) => void }) {
  const missed = cards.filter((_, i) => went[i] === "miss");
  const count = (how: Went) => went.filter((one) => one === how).length;
  const counts = { all: cards.length, knew: count("knew"), miss: count("miss"), skip: count("skip") };
  // Each topic once
  const topics = [...new Map(missed.filter(({ kind }) => kind === "question").map(({ from }) => [from.id, from.name]))];

  return (
    <div className={styles.round}>
      <div className={styles.card}>
        <h2 ref={focusOn} tabIndex={-1}>
          You knew {counts.knew} of {counts.all}
        </h2>
        <ResultBar counts={counts} />
        <p className={styles.numbers}>
          {(Object.keys(WENT) as Went[])
            .filter((how) => counts[how])
            .map((how) => `${counts[how]} ${WENT[how].name.toLowerCase()}`)
            .join(" · ")}
        </p>
        {topics.length > 0 && (
          <p className={styles.read}>
            Read up on{" "}
            {topics.map(([id, name], i) => (
              <span key={id}>
                {i > 0 && ", "}
                <Link href={topicHref(id)}>{name}</Link>
              </span>
            ))}
            , then go over {missed.length > 1 ? "them" : "it"} again.
          </p>
        )}
        <div className={styles.buttons}>
          {missed.length > 0 && (
            <Button look="main" onClick={() => again(missed)}>
              Go over the {missed.length > 1 ? missed.length : "one"} you missed
            </Button>
          )}
          <ButtonLink look={missed.length ? "plain" : "main"} href={back}>
            Start another round
          </ButtonLink>
        </div>
      </div>
      <Rows>
        {cards.map((card, i) => (
          <Row key={card.id} title={card.question} note={card.kind === "question" ? card.from.name : "Your decision"} href={hrefOf(card)}>
            <Pill tone={WENT[went[i]].tone}>{WENT[went[i]].name}</Pill>
          </Row>
        ))}
      </Rows>
    </div>
  );
}
