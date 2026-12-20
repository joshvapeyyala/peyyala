// A round of practice. The cards and the summary are in components/round.tsx.
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Round, type Card } from "../components/round";
import { PRACTICE_PAGE, practiceHref } from "../links";
import { ROUND, type RoundId } from "../rounds";

type RoundScreenProps = { round: RoundId; /** The topic, category or log entry it keeps to */ about?: string; categoryId?: string; cards: Card[] };

export function RoundScreen({ round, about, categoryId, cards }: RoundScreenProps) {
  const name = about ? (round === "all" ? about : `${ROUND[round].name}: ${about}`) : ROUND[round].name;
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name}>Answer out loud or type it, then check yourself.</PageTitle>
      {/* A new one for each round, so nothing is kept from the last */}
      <Round key={name} cards={cards} none={ROUND[round].none} back={categoryId ? practiceHref(categoryId) : PRACTICE_PAGE} />
    </>
  );
}
