import type { ReactNode } from "react";
import styles from "./Field.module.scss";

interface Props {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  /** belgilar hisoblagichi: [hozirgi, maksimal] */
  counter?: [number, number];
  children: ReactNode;
  /**
   * "label": bitta input/select/textarea (yorliqni bosganda fokus)
   * "group": bir nechta element (teglar, ro'yxat)
   */
  as?: "label" | "group";
  className?: string;
}

export function Field({ label, required, hint, error, counter, children, as = "label", className }: Props) {
  const Tag = as === "label" ? "label" : "div";
  const near = counter && counter[0] > counter[1] * 0.9;

  return (
    <Tag
      className={[styles.field, className].filter(Boolean).join(" ")}
      role={as === "group" ? "group" : undefined}
      aria-label={as === "group" ? label : undefined}
    >
      <span className={styles.labelRow}>
        <span className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </span>
        {counter && (
          <span className={`${styles.counter} ${near ? styles.near : ""}`}>
            {counter[0]}/{counter[1]}
          </span>
        )}
      </span>
      {children}
      {error ? (
        <span className={styles.error}>{error}</span>
      ) : (
        hint && <span className={styles.hint}>{hint}</span>
      )}
    </Tag>
  );
}

/** Maydonlarni ustunlarga joylash (telefonda bitta ustun) */
export function FieldRow({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <div className={`${styles.row} ${cols === 3 ? styles.cols3 : ""}`}>{children}</div>;
}
