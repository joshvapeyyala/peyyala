// What a topic says, in order. Only the written parts are shown.
export const TOPIC_PARTS = [
  { id: "what", title: "What it is", look: "words", example: "What it is, in plain words" },
  { id: "why", title: "Why we need it", look: "words", example: "What would go wrong without it" },
  { id: "here", title: "How peyyala uses it", look: "words", example: "Where and how it's set up here" },
  { id: "records", title: "The records", look: "code", example: "Records or config, one per line" },
  { id: "terms", title: "Words to know", look: "terms", example: "One per line, as Word: meaning" },
  { id: "say", title: "Say it in an interview", look: "quote", example: "How you'd explain it in a few sentences" },
] as const;

export type TopicPart = (typeof TOPIC_PARTS)[number]["id"];
export type Term = { term: string; meaning: string };
export type TopicWords = Record<Exclude<TopicPart, "terms">, string | null> & { terms: Term[] };

export const isWritten = (topic: TopicWords, part: TopicPart) => Boolean(topic[part]?.length);

/** Words to know are written one per line, as Word: meaning */
export const termsToText = (terms: Term[]) => terms.map(({ term, meaning }) => (meaning ? `${term}: ${meaning}` : term)).join("\n");
export const textToTerms = (text: string): Term[] =>
  text
    .split("\n")
    .map((line) => {
      const [term, ...rest] = line.split(":");
      return { term: term.trim(), meaning: rest.join(":").trim() };
    })
    .filter(({ term }) => term);
