// What's around every page: the top bar, with where you are, Ctrl K and the
// profile menu. An app with sections adds its side list in its own layout.
import type { ReactNode } from "react";
import { NoticeProvider } from "../ui/notice";
import { Crumbs } from "./crumbs";
import styles from "./frame.module.css";
import { Jump } from "./jump";
import { ProfileMenu } from "./profile-menu";
import { TrailProvider } from "./trail";

export function Frame({ user, children }: { user: { name: string; email: string }; children: ReactNode }) {
  return (
    <TrailProvider>
      <header className={styles.bar}>
        <Crumbs />
        <Jump />
        <ProfileMenu user={user} />
      </header>
      <NoticeProvider>
        <main className={styles.page}>{children}</main>
      </NoticeProvider>
    </TrailProvider>
  );
}
