// A folder's yellow icon, open or shut, or a file's badge for its kind, the way an editor shows them
import { fileType, type Folder } from "../folders";
import styles from "./folder-icon.module.css";

const FOLDER = {
  shut: "M1.5 3.5a1 1 0 0 1 1-1h3l1.5 1.5h6.5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z",
  open: "M1.5 12.5v-9a1 1 0 0 1 1-1h3l1.5 1.5h5a1 1 0 0 1 1 1v1.5M1.5 12.5l1.6-5.2a1 1 0 0 1 .96-.7H14.3a.6.6 0 0 1 .57.78l-1.5 4.7a1 1 0 0 1-.95.7H2.5a1 1 0 0 1-1-1",
};

export function FolderIcon({ folder, open = false, size = 16 }: { folder: Pick<Folder, "folder" | "name">; open?: boolean; size?: number }) {
  if (folder.folder)
    return (
      <svg className={styles.folder} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <path d={FOLDER[open ? "open" : "shut"]} />
      </svg>
    );
  const { color, badge } = fileType(folder.name);
  const look = [...badge].length === 1 ? styles.symbol : badge.length > 2 ? styles.three : "";
  return (
    <b className={`${styles.badge} ${look}`} style={{ color, width: size, height: size, fontSize: size * 0.53 }} aria-hidden="true">
      {badge}
    </b>
  );
}
