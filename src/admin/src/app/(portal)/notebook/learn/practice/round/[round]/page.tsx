import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRound } from "@/backend/features/notebook/learn/practice";
import { RoundScreen } from "@/frontend/features/notebook/learn/screens/round-screen";

export const metadata: Metadata = { title: "Practice round" };
export const instant = false;

/** ?topic=, ?category= or ?entry= keeps the round to just that one */
export default async function RoundPage({ params, searchParams }: PageProps<"/notebook/learn/practice/round/[round]">) {
  const [{ round }, { topic, category, entry }] = await Promise.all([params, searchParams]);
  const one = (value?: string | string[]) => (typeof value === "string" ? value : undefined);
  return <RoundScreen {...((await getRound(round, { topic: one(topic), category: one(category), entry: one(entry) })) ?? notFound())} />;
}
