// Stands in for a page until it's built. Delete it with the last one.
import { PageTitle } from "../../../components/ui/page-title";

export function NotBuiltScreen({ name }: { name: string }) {
  return <PageTitle title={name}>This page isn&apos;t built yet.</PageTitle>;
}
