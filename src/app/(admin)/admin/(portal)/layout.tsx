import { Shell } from "@/admin/components/shell/shell";
import { sampleAccount, sampleAvailability, sampleMail } from "@/admin/mock/account";
import { sampleConversations } from "@/admin/mock/conversations";
import { AdminProvider } from "@/admin/state/admin-store";
import { getActiveTemplate } from "@/shared/server/settings";

// Pages for the signed-in admin: the shell around every page.
// Sample data for now. Later this layout checks the session (step 6) and
// loads settings and conversations from the database (step 7).
export default async function PortalLayout({ children }: LayoutProps<"/admin">) {
  const settings = { availability: sampleAvailability, mail: sampleMail, liveTemplate: await getActiveTemplate() };

  return (
    <AdminProvider settings={settings} conversations={sampleConversations}>
      <Shell account={sampleAccount}>{children}</Shell>
    </AdminProvider>
  );
}
