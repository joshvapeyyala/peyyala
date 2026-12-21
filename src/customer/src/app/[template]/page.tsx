import { site } from "@/frontend/content/site";
import { currentTemplate } from "@/frontend/templates/current";
import { TemplatePage } from "@/frontend/templates/page";

export default async function HomePage() {
  const { template } = await currentTemplate();
  return <TemplatePage template={template} site={site} />;
}
