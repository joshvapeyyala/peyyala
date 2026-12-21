// Practice: the rounds you can start, and how you're doing. Also for one category.
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Section } from "../../../../components/ui/section";
import { CategoryProgress, Progress } from "../components/progress";
import { RoundCards, type Rounds } from "../components/round-cards";
import { practiceHref, roundHref, topicHref, type Only } from "../links";
import { RESULT, RESULTS, type ResultCounts } from "../states";

type Named = { id: string; name: string };
type Counted = Named & { counts: ResultCounts };

function Start({ counts, rounds, only }: { counts: ResultCounts; rounds: Rounds; only?: Only }) {
  return (
    <>
      <Counts counts={RESULTS.map((result) => ({ name: RESULT[result].name, count: counts[result], of: result === "knew" ? `of ${counts.all}` : undefined }))} />
      <Section title="Start a round">
        <RoundCards rounds={rounds} only={only} />
      </Section>
    </>
  );
}

export function PracticeScreen({ counts, rounds, categories, decisions }: { counts: ResultCounts; rounds: Rounds; categories: Counted[]; decisions: ResultCounts }) {
  return (
    <>
      <PageTitle title="Practice">Short rounds of questions from your topics and your own decisions, so you can explain what you built and why. Your answers are remembered.</PageTitle>
      <Start counts={counts} rounds={rounds} />
      <CategoryProgress categories={categories} decisions={decisions} />
    </>
  );
}

type CategoryPracticeScreenProps = { category: Named; counts: ResultCounts; rounds: Rounds; topics: Counted[]; previous?: Named; next?: Named };

const beside = (category?: Named) => category && { name: category.name, href: practiceHref(category.id) };

export function CategoryPracticeScreen({ category, counts, rounds, topics, previous, next }: CategoryPracticeScreenProps) {
  const lines = topics.map(({ id, name, counts }) => ({ name, href: topicHref(id), practise: roundHref("all", { topic: id }), counts }));
  return (
    <>
      <Trail steps={[{ name: category.name }]} />
      <PageTitle title={category.name}>Practise just the questions in this category. Your answers count everywhere.</PageTitle>
      <Start counts={counts} rounds={rounds} only={{ category: category.id }} />
      <Progress lines={lines} by="topic" none="No questions in this category yet. Add them on its topics." />
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
