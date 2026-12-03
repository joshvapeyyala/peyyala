// SAMPLE visitor numbers: the site doesn't count visits yet, so the
// dashboard says "Sample numbers". Made up the same way on every load:
// 70 days ending today, enough to compare this month with the same days
// of last month.

export type DayVisits = { date: Date; count: number };

export function sampleVisits(today: Date): DayVisits[] {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: 70 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (69 - index));
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    return { date, count: Math.round((weekend ? 14 : 24) + index * 0.25 + rnd() * 18) };
  });
}

/** Where visitors came from this month (shares add up to 100) */
export const sampleSources = [
  { id: "linkedin", label: "LinkedIn", share: 41 },
  { id: "google", label: "Google search", share: 27 },
  { id: "direct", label: "Typed the address", share: 18 },
  { id: "github", label: "GitHub", share: 9 },
  { id: "other", label: "Other", share: 5 },
];
