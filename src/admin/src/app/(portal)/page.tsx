import { getLauncher } from "@/backend/features/launcher/data";
import { LauncherScreen } from "@/frontend/features/launcher/launcher-screen";

export const instant = false;

export default async function LauncherPage() {
  return <LauncherScreen {...await getLauncher()} />;
}
