// Only what changed, so a save doesn't touch, or check, the rest
export function changesIn<Values extends object>(before: Values, after: Values) {
  const same = (key: keyof Values) => JSON.stringify(before[key] ?? "") === JSON.stringify(after[key] ?? "");
  const changed = (Object.keys(after) as (keyof Values)[]).filter((key) => !same(key));
  const only = (values: Values) => Object.fromEntries(changed.map((key) => [key, values[key]])) as Partial<Values>;
  return { before: only(before), after: only(after) };
}

/** What's ticked in a list. The same ones as before keep their order, so they don't count as a change. */
export function ticked(form: FormData, name: string, before: string[]) {
  const now = form.getAll(name).map(String);
  return now.length === before.length && now.every((id) => before.includes(id)) ? before : now;
}
