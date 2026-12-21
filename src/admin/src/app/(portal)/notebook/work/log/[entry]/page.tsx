import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLogEntry } from "@/backend/features/notebook/work/data";
import { EntryScreen } from "@/frontend/features/notebook/work/screens/entry-screen";

export const instant = false;

type Props = PageProps<"/notebook/work/log/[entry]">;

const find = async ({ params }: Props) => getLogEntry((await params).entry);

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.entry.title ?? "Not found" };
}

export default async function LogEntryPage(props: Props) {
  return <EntryScreen {...((await find(props)) ?? notFound())} />;
}
