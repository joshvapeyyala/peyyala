import { site } from "@/customer/content/site";
import { TemplatePage } from "@/customer/templates/page";
import { registry } from "@/customer/templates/registry";
import { getActiveTemplate } from "@/shared/server/settings";

export default async function HomePage() {
  const id = await getActiveTemplate();
  return <TemplatePage template={registry[id]} site={site} />;
}
