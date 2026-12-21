// The rounds you can start from Practice, in words
export const ROUND = {
  today: { name: "Today's round", about: "What you missed, what's due again, then new ones. Up to 10.", none: "Nothing to go over. You know them all." },
  missed: { name: "The ones you missed", about: "Only the questions you marked Not yet.", none: "Nothing you missed." },
  decisions: { name: "Your decisions", about: "Why you built things the way you did, from your log.", none: "No decisions with a why in your log yet." },
  all: { name: "Everything", about: "Every question, the ones you know last.", none: "No questions yet." },
};
export type RoundId = keyof typeof ROUND;
