import type { Services } from "@/frontend/content/types";
import { FlowStep } from "./flow-step";

// "How working together goes": the steps from first chat to launch
export function Flow({ services }: { services: Services }) {
  return (
    <>
      <h2 className="flowh">{services.flowTitle}</h2>
      <ol className="card flow2 reveal">
        {services.flow.map((step, index) => (
          <FlowStep key={step.id} step={step} number={index + 1} />
        ))}
      </ol>
    </>
  );
}
