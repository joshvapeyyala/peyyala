import type { FlowStep as Step } from "@/frontend/content/types";

// One step of "How working together goes"
export function FlowStep({ step, number }: { step: Step; number: number }) {
  return (
    <li>
      <b>{number}</b>
      <h4>{step.title}</h4>
      <p>{step.text}</p>
    </li>
  );
}
