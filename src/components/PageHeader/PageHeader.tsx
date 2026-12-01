import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@/components/Icon/Icon";
import styles from "./PageHeader.module.scss";

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  title: ReactNode;
  description?: ReactNode;
  /** sarlavha yonidagi son (jami) */
  count?: number;
  breadcrumbs?: Crumb[];
  /** sarlavha yonida (holat belgisi va h.k.) */
  meta?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, count, breadcrumbs, meta, actions }: Props) {
  return (
    <header className={styles.header}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className={styles.crumbs} aria-label="Yo'l">
          {breadcrumbs.map((c, i) => (
            <span key={i} className={styles.crumb}>
              {i > 0 && <Icon name="chevronRight" size={14} className={styles.sep} />}
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
      )}

      <div className={styles.row}>
        <div className={styles.titleBox}>
          <div className={styles.titleLine}>
            <h1 className={styles.title}>{title}</h1>
            {count !== undefined && <span className={styles.count}>{count}</span>}
            {meta}
          </div>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );
}
