// Every Notebook page that isn't built yet. A page with its own folder wins
// over this one, so it shrinks by itself. Delete it with the last one.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/backend/lib/session";
import { findPlace } from "@/frontend/components/frame/nav";
import { NotBuiltScreen } from "@/frontend/features/notebook/screens/not-built-screen";
import { sections } from "@/frontend/features/notebook/sections";

export const instant = false;

type Props = PageProps<"/notebook/[...page]">;

async function pageName({ params }: Props) {
  const { section, page, exact } = findPlace("/notebook", sections, `/notebook/${(await params).page.join("/")}`);
  return section && page && exact && (page.id ? page.name : section.name);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await pageName(props)) || "Not found" };
}

export default async function NotBuiltPage(props: Props) {
  await requireAdmin();
  return <NotBuiltScreen name={(await pageName(props)) || notFound()} />;
}
