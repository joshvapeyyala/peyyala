import { site } from "@/customer/content/site";
import { currentTemplate } from "@/customer/templates/current";
import { TemplatePage } from "@/customer/templates/page";

export default async function HomePage() {
  const { template } = await currentTemplate();
  return <TemplatePage template={template} site={site} />;
}
