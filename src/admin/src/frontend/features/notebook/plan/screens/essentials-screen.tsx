// What every app should have, whatever it does: how far a plan has got with
// them, and each group as a card
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { AboutStep } from "../../../../components/ui/about-step";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Section } from "../../../../components/ui/section";
import type { EssentialChoices } from "../components/essential-forms";
import { AddEssential, StartOver } from "../components/essential-list";
import { decided, groupItem, type EssentialCounts, type EssentialGroup } from "../essentials";
import { ALL_ESSENTIALS, essentialGroupHref, planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./essentials-screen.module.css";

/** What this page is for, a line each */
const RULES = [
  { name: "Answer each one for this plan:", says: "done, planned or not needed. Say how you do it, or why it isn't needed." },
  { name: "Before launch", says: "marks the ones a live site shouldn't go without. The rest can come later." },
  { name: "The list is shared by every plan,", says: "so each plan answers the same questions. Add your own, or change one, and every plan gets it." },
];

/** A group's first few, then how many more */
const SHOWN = 3;
/** The parts of a group's bar, in order */
const BAR = ["done", "planned", "no"] as const;

type EssentialsScreenProps = { plan: Plan; groups: EssentialGroup[]; counts: EssentialCounts } & Pick<EssentialChoices, "dependencies">;

export function EssentialsScreen({ plan, groups, counts, dependencies }: EssentialsScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug, name };
  const choices = { groups: groups.map((group) => group.name), dependencies };
  const numbers = [
    { name: "Ready for launch", count: counts.ready, of: `of ${counts.launch}` },
    { name: "Done", count: counts.done, of: `of ${counts.all}` },
    { name: "Planned", count: counts.planned, of: "to do later" },
    { name: "To decide", count: counts.open, of: counts.open ? "no answer yet" : "every one answered" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Essentials" }]} />
      <PageTitle title="Essentials">What every app should have, whatever it does.</PageTitle>
      <AboutStep lead={`The things every app should have, whatever it does: what keeps it safe, fast and easy to fix. Go through them once for ${name}, so nothing is forgotten on the day it goes live.`} rules={RULES} />
      <Counts counts={numbers} />
      <Section
        title="Groups"
        action={
          <span className={styles.actions}>
            <Link className={styles.all} href={essentialGroupHref(slug, ALL_ESSENTIALS)}>
              See all essentials ›
            </Link>
            <AddEssential plan={place} choices={choices} />
          </span>
        }
      >
        <div className={styles.cards}>
          {groups.map((group) => {
            const done = decided(group.items);
            const more = group.items.length - SHOWN;
            return (
              <Link key={group.id} className={styles.card} href={essentialGroupHref(slug, group.id)} data-item={groupItem(group.name)}>
                <span className={styles.name}>
                  {group.name}
                  <i aria-hidden="true">›</i>
                </span>
                <span className={styles.decided}>
                  <b>{done}</b> of {group.items.length} decided{done === group.items.length && " ✓"}
                </span>
                <span className={styles.bar} aria-hidden="true">
                  {BAR.map((answer) => {
                    const count = group.items.filter((item) => item.answer === answer).length;
                    return count > 0 && <i key={answer} className={styles[answer]} style={{ flexGrow: count }} />;
                  })}
                  {group.items.length > done && <i style={{ flexGrow: group.items.length - done }} />}
                </span>
                <ul>
                  {group.items.slice(0, SHOWN).map((item) => (
                    <li key={item.id} className={styles[item.answer ?? "open"]}>
                      {item.name}
                    </li>
                  ))}
                  {more > 0 && <li className={styles.more}>and {more} more</li>}
                </ul>
              </Link>
            );
          })}
        </div>
      </Section>
      <p className={styles.foot}>
        The list is shared by every plan. <StartOver list={groups.flatMap(({ items }) => items.map(({ id, position, name, area, why, example, level }) => ({ id, position, name, area, why, example, level })))} />
      </p>
    </>
  );
}
