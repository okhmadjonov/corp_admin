import type { ReactNode } from "react";
import styles from "./Card.module.scss";

interface Props {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  /** ichki bo'shliqsiz (jadval yoki ro'yxat to'g'ridan-to'g'ri) */
  flush?: boolean;
  className?: string;
  id?: string;
}

/** Oq fondagi bo'lim: sarlavha + amallar + kontent */
export function Card({ title, description, actions, children, flush, className, id }: Props) {
  return (
    <section id={id} className={[styles.card, className].filter(Boolean).join(" ")}>
      {(title || actions) && (
        <header className={styles.header}>
          <div className={styles.titles}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </header>
      )}
      {children !== undefined && <div className={flush ? styles.flush : styles.body}>{children}</div>}
    </section>
  );
}
