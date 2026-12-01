import type { ReactNode } from "react";
import styles from "./Badge.module.scss";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger" | "violet";

interface Props {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  title?: string;
}

export function Badge({ tone = "neutral", dot, children, title }: Props) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`} title={title}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}

/** Faol / nofaol holati — ro'yxatlarda bir xil ko'rinish */
export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge tone={active ? "success" : "neutral"} dot>
      {active ? "Faol" : "Nofaol"}
    </Badge>
  );
}
