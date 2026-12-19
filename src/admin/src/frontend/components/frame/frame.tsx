// What's around every page: the top bar. The breadcrumbs, side list and
// Ctrl K come with the Notebook.
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./frame.module.css";
import { ProfileMenu } from "./profile-menu";

export function Frame({ user, children }: { user: { name: string; email: string }; children: ReactNode }) {
  return (
    <>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand}>
          Admin
        </Link>
        <ProfileMenu user={user} />
      </header>
      <main className={styles.page}>{children}</main>
    </>
  );
}
