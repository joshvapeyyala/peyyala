import type { Metadata } from "next";
import { getHome } from "@/backend/features/notebook/home/data";
import { HomeScreen } from "@/frontend/features/notebook/home/screens/home-screen";

export const metadata: Metadata = { title: "Home" };
export const instant = false;

export default async function HomePage() {
  return <HomeScreen {...await getHome()} />;
}
