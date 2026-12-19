"use client";

// The breadcrumbs know the sections and their pages. A page deeper than that
// adds its own last steps with <Trail>.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Step = { name: string; href?: string };

const Steps = createContext<{ steps: Step[]; setSteps: (steps: Step[]) => void }>({ steps: [], setSteps: () => {} });

export function TrailProvider({ children }: { children: ReactNode }) {
  const [steps, setSteps] = useState<Step[]>([]);
  return <Steps value={{ steps, setSteps }}>{children}</Steps>;
}

export const useTrail = () => useContext(Steps).steps;

/** steps: after the section's page. The last one is this page. */
export function Trail({ steps }: { steps: Step[] }) {
  const { setSteps } = useContext(Steps);
  // Text, so the same steps made again don't count as a change
  const text = JSON.stringify(steps);
  useEffect(() => {
    setSteps(JSON.parse(text));
    return () => setSteps([]);
  }, [setSteps, text]);
  return null;
}
