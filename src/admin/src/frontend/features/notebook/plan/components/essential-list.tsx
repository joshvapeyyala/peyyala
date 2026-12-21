"use client";

// Essentials as tables: one group's, or every group's. Rows only read:
// clicking one opens its details, and Edit is in there. Also the buttons the
// Essentials page has: Add, and Go back to the starting list.
import { addEssentialToWork, putEssentialList, removeEssentialFromWork, startEssentialsOver } from "@/backend/features/notebook/plans/essentials/actions";
import { Button } from "../../../../components/ui/button";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { Pill } from "../../../../components/ui/pill";
import { usePopUps } from "../../../../components/ui/use-pop-ups";
import { send } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { answerOf, decided, essentialItem, LEVELS, type Essential, type EssentialGroup, type WorkLinks } from "../essentials";
import { createPortal } from "react-dom";
import { EssentialDetails } from "./essential-details";
import { useEssentialForms, type EssentialChoices } from "./essential-forms";
import type { Place } from "./feature-forms";
import styles from "./essential-list.module.css";

type PlanPlace = Place & { name: string };
type ListProps = { plan: PlanPlace; groups: EssentialGroup[]; /** One group's page, not every group's */ one: boolean; choices: EssentialChoices; work: WorkLinks };

export function EssentialList({ plan, groups, one, choices, work }: ListProps) {
  const { say } = useNotice();
  const all = groups.flatMap(({ items }) => items);
  const byId = new Map(all.map((essential) => [essential.id, essential]));
  const { shown, showDetails, closeDetails, showForm, markDone, form } = usePopUps((id) => byId.has(id));
  const { addForm, editForm, groupForm } = useEssentialForms(plan, choices);
  const open = all.length - decided(all);
  const essential = shown ? byId.get(shown) : undefined;

  /** The details close, so the note's Undo can be clicked */
  async function addToWork(id: string) {
    const place = { plan: plan.id, id };
    closeDetails(id);
    const answer = await send(addEssentialToWork, place);
    if (answer.hasError) return say({ text: answer.error.message, bad: true });
    say({
      text: answer.error.message,
      undo: async () => {
        const undone = await send(removeEssentialFromWork, place);
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
  }

  return (
    <>
      <div className={styles.bar}>
        <span>
          {plural(all.length, "essential")} · {all.length - open} decided
          {open > 0 && <b className={styles.left}> · {open} to decide</b>}
        </span>
        {one && groups[0] && (
          <Button onClick={() => showForm(groupForm({ name: groups[0].name, count: all.length }))}>
            <Icon name="edit" /> Edit group
          </Button>
        )}
        <Button look="main" onClick={() => showForm(addForm(one ? groups[0]?.name : undefined))}>
          <Icon name="plus" /> Add
        </Button>
      </div>
      {groups.map((group) => (
        <section key={group.id} className={styles.group}>
          {!one && (
            <h2 className={styles.groupHead}>
              {group.name} <em>{`${decided(group.items)} of ${group.items.length} decided`}</em>
            </h2>
          )}
          {group.items.length ? (
            <div className={styles.table}>
              <div className={styles.head} aria-hidden="true">
                <span>Essential</span>
                <span>How you do it</span>
                <span>Answer</span>
                <span />
              </div>
              {group.items.map((item) => (
                <Row key={item.id} essential={item} dependency={choices.dependencies.find(({ id }) => id === item.dep)?.name} open={() => showDetails(item.id)} />
              ))}
            </div>
          ) : (
            <p className={styles.empty}>Nothing in this group yet. Use Add to put an essential in it.</p>
          )}
        </section>
      ))}
      {essential &&
        createPortal(
          <EssentialDetails
            key={essential.id}
            essential={essential}
            slug={plan.slug}
            all={all}
            work={work}
            dependencies={choices.dependencies}
            open={showDetails}
            edit={() => showForm(editForm(essential, markDone), essential.id)}
            addToWork={() => void addToWork(essential.id)}
            close={() => closeDetails(essential.id)}
          />,
          document.body,
        )}
      {form}
    </>
  );
}

function Row({ essential, dependency, open }: { essential: Essential; dependency?: string; open: () => void }) {
  const answer = answerOf(essential);
  return (
    <button type="button" className={styles.row} data-item={essentialItem(essential.id)} onClick={open}>
      <span className={styles.name}>
        <b>
          {essential.name}
          {essential.level === "launch" && <i className={styles.launch}>{LEVELS.launch}</i>}
        </b>
        {essential.why && <small>{essential.why}</small>}
      </span>
      <span className={styles.how}>
        {essential.how ?? <span className={styles.none}>—</span>}
        {dependency && <small>with {dependency}</small>}
      </span>
      <span>
        <Pill tone={answer.tone}>{answer.name}</Pill>
      </span>
      <span className={styles.go} aria-hidden="true">
        <Icon name="open" />
      </span>
    </button>
  );
}

/** Add, on the Essentials page */
export function AddEssential({ plan, choices }: { plan: PlanPlace; choices: EssentialChoices }) {
  const { addForm } = useEssentialForms(plan, choices);
  return (
    <FormButton look="main" {...addForm(undefined)}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}

/** Puts the starting list back. Undo puts this one back. */
export function StartOver({ list }: { list: Pick<Essential, "id" | "position" | "name" | "area" | "why" | "example" | "level">[] }) {
  const { say } = useNotice();
  async function startOver() {
    const answer = await send(startEssentialsOver, undefined);
    if (answer.hasError) return say({ text: answer.error.message, bad: true });
    say({
      text: "Back to the starting list",
      undo: async () => {
        const undone = await send(putEssentialList, list);
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
  }
  return (
    <button type="button" className={styles.link} onClick={() => void startOver()}>
      Go back to the starting list
    </button>
  );
}
