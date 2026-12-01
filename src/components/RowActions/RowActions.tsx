import { Button } from "@/components/Button/Button";
import type { IconName } from "@/components/Icon/Icon";
import styles from "./RowActions.module.scss";

export interface RowAction {
  label: string;
  icon: IconName;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
  /** disabled bo'lganda sababi (tooltip) */
  reason?: string;
  hidden?: boolean;
}

/** Jadval qatoridagi ikonka-tugmalar (kompyuterda) — telefonda matn bilan */
export function RowActions({ actions }: { actions: RowAction[] }) {
  return (
    <div className={styles.actions}>
      {actions
        .filter((a) => !a.hidden)
        .map((a) => (
          <Button
            key={a.label}
            size="sm"
            variant={a.danger ? "dangerGhost" : "ghost"}
            icon={a.icon}
            className={styles.btn}
            disabled={a.disabled}
            title={a.disabled && a.reason ? a.reason : a.label}
            aria-label={a.label}
            onClick={a.onClick}
          >
            <span className={styles.text}>{a.label}</span>
          </Button>
        ))}
    </div>
  );
}
