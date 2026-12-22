// Home: your day at a glance. It only reads: every change is made in the
// section it belongs to.
import Link from "next/link";
import { Section } from "../../../../components/ui/section";
import { TODO_PAGE } from "../../work/links";
import { Finished, type FinishedTodo } from "../components/finished";
import { Greeting } from "../components/greeting";
import { InProgress, type Going } from "../components/in-progress";
import { SectionCards, type LearnToday, type PlanStart, type ProductLine } from "../components/section-cards";
import { DotKey, TwoWeeks, type DueTodo } from "../components/two-weeks";
import styles from "./home-screen.module.css";

type HomeProps = { now: number; today: string; days: number; inProgress: Going[]; due: DueTodo[]; plans: PlanStart[]; products: ProductLine[]; learn: LearnToday; finished: FinishedTodo[] };

export function HomeScreen({ now, today, days, inProgress, due, plans, products, learn, finished }: HomeProps) {
  return (
    <div className={styles.home}>
      <Greeting now={now} />
      {inProgress.length > 0 && (
        <Section title="In progress" aside={<Link href={TODO_PAGE}>All to-dos ›</Link>}>
          {/* Only what the cards show: the rest of a to-do stays on the server */}
          <InProgress todos={inProgress.map(({ id, no, title, urgency, status, dueOn, dueInDays, steps }) => ({ id, no, title, urgency, status, dueOn, dueInDays, steps }))} />
        </Section>
      )}
      <Section title="To-dos due in the next two weeks" aside={<DotKey todos={due} />}>
        <TwoWeeks today={today} days={days} todos={due} />
      </Section>
      <SectionCards plans={plans} products={products} learn={learn} />
      {finished.length > 0 && <Finished todos={finished} />}
    </div>
  );
}
