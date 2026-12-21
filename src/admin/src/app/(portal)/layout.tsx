import { requireAdmin } from "@/backend/lib/session";
import { Frame } from "@/frontend/components/frame/frame";

// Nothing is sent, not even the frame, until the session is checked
export const instant = false;

export default async function PortalLayout({ children }: LayoutProps<"/">) {
  return <Frame user={await requireAdmin()}>{children}</Frame>;
}
