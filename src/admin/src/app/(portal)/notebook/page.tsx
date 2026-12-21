import { getSummaries } from "@/backend/features/notebook/data";
import { SectionsScreen } from "@/frontend/features/notebook/screens/sections-screen";

export const instant = false;

export default async function SectionsPage() {
  return <SectionsScreen summaries={await getSummaries()} />;
}
