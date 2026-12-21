"use client";

// One essential, read first: why it matters, the plan's answer, when it's
// needed, what it's done with, its to-do in Work, and how it's done.
import Link from "next/link";
import { Cells, Details, detailsStyles as shared, Part } from "../../../../components/ui/details";
import { Pill } from "../../../../components/ui/pill";
import { todoHref } from "../../work/links";
import { answerOf, LEVELS, type Essential, type WorkLinks } from "../essentials";
import { dependenciesHref } from "../links";

type Named = { id: string; name: string };

type DetailsProps = {
  essential: Essential;
  slug: string;
  /** The list it's shown in, for Previous and Next */
  all: Essential[];
  work: WorkLinks;
  dependencies: Named[];
  open: (id: string) => void;
  edit: () => void;
  addToWork: () => void;
  close: () => void;
};

export function EssentialDetails({ essential, slug, all, work, dependencies, open, edit, addToWork, close }: DetailsProps) {
  const index = all.findIndex(({ id }) => id === essential.id);
  const step = (other?: Essential) => other && { name: other.name, go: () => open(other.id) };
  const answer = answerOf(essential);
  const dependency = dependencies.find(({ id }) => id === essential.dep);
  const todo = essential.todo ? work[essential.todo] : undefined;
  const no = essential.answer === "no";
  const none = (text: string) => <span className={shared.none}>{text}</span>;

  const cells = [
    { name: "Answer", icon: "tick" as const, value: <Pill tone={answer.tone}>{answer.name}</Pill> },
    { name: "When", icon: "clock" as const, value: <span className={shared.chip}>{LEVELS[essential.level]}</span> },
    {
      name: "Done with",
      icon: "plus" as const,
      value: dependency ? (
        <Link className={`${shared.chip} ${shared.link}`} href={dependenciesHref(slug)}>
          {dependency.name}
        </Link>
      ) : (
        none("No dependency")
      ),
    },
    {
      name: "In Work",
      icon: "lines" as const,
      value: todo ? (
        <Link className={`${shared.chip} ${shared.link}`} href={todoHref(todo.no)}>
          TD-{todo.no}
          {todo.done && " · done"}
        </Link>
      ) : essential.answer === "planned" ? (
        <button type="button" className={`${shared.chip} ${shared.link}`} onClick={addToWork}>
          + Add to Work
        </button>
      ) : (
        none("Not in Work")
      ),
    },
  ];

  return (
    <Details
      label={essential.name}
      kicker={`${essential.area}${essential.level === "launch" ? " · Before launch" : ""}`}
      title={
        <>
          <span>{essential.name}</span>
          <Pill tone={answer.tone}>{answer.name}</Pill>
        </>
      }
      steps={{ at: index + 1, of: all.length, previous: step(all[index - 1]), next: step(all[index + 1]) }}
      edit={edit}
      close={close}
    >
      {essential.why && <p className={shared.lead}>{essential.why}.</p>}
      {!essential.answer && (
        <p className={shared.todo}>
          <b>To decide:</b> done, planned or not needed? Use <b>Edit</b>.
        </p>
      )}
      <Cells cells={cells} />
      <Part title={no ? "Why it isn't needed" : "How you do it"}>
        {essential.how ? (
          <p className={shared.note}>{essential.how}</p>
        ) : (
          <p className={shared.none}>
            Not said yet.
            {essential.example && !no && ` For example: ${essential.example.replace(/^e\.g\. /, "")}.`}
          </p>
        )}
      </Part>
      {essential.note && (
        <Part title="Notes">
          <p className={shared.note}>{essential.note}</p>
        </Part>
      )}
    </Details>
  );
}
