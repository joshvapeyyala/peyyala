import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTopic } from "@/backend/features/notebook/learn/data";
import { TopicScreen } from "@/frontend/features/notebook/learn/screens/topic-screen";

export const instant = false;

type Props = PageProps<"/notebook/learn/topics/[topic]">;

const find = async ({ params }: Props) => getTopic((await params).topic);

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.topic.name ?? "Not found" };
}

export default async function TopicPage(props: Props) {
  return <TopicScreen {...((await find(props)) ?? notFound())} />;
}
