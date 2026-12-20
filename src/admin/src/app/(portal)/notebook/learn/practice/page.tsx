import type { Metadata } from "next";
import { getPractice } from "@/backend/features/notebook/learn/practice";
import { PracticeScreen } from "@/frontend/features/notebook/learn/screens/practice-screen";

export const metadata: Metadata = { title: "Practice" };
export const instant = false;

export default async function PracticePage() {
  return <PracticeScreen {...await getPractice()} />;
}
