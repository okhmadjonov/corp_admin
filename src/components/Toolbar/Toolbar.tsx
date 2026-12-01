import type { ReactNode } from "react";
import styles from "./Toolbar.module.scss";

/** Jadval tepasidagi qator: chapda qidiruv/filtrlar, o'ngda qo'shimcha */
export function Toolbar({ children, end }: { children: ReactNode; end?: ReactNode }) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.start}>{children}</div>
      {end && <div className={styles.end}>{end}</div>}
    </div>
  );
}
