// The first page: every app in the admin. What needs you comes here later.
import Link from "next/link";
import { Icon } from "../../components/ui/icon";
import { PageTitle } from "../../components/ui/page-title";
import { features } from "../../feature-list";
import styles from "./launcher-screen.module.css";

export function LauncherScreen({ firstName }: { firstName: string }) {
  return (
    <>
      <PageTitle title={`Hello, ${firstName}`}>Your apps. Each one opens here once it&apos;s built.</PageTitle>
      <ul className={styles.apps}>
        {features.map(({ id, name, about, icon, ready }) => {
          const app = (
            <>
              <span className={styles.icon}>
                <Icon name={icon} size={20} />
              </span>
              <span className={styles.text}>
                <b>{name}</b>
                {about}
              </span>
              <span className={styles.end}>{ready ? <Icon name="open" /> : "Not built yet"}</span>
            </>
          );
          return <li key={id}>{ready ? <Link href={`/${id}`}>{app}</Link> : <div>{app}</div>}</li>;
        })}
      </ul>
    </>
  );
}
