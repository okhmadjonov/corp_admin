import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import type { IconName } from "@/components/Icon/Icon";
import styles from "./Table.module.scss";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  width?: string;
  align?: "left" | "right" | "center";
  /**
   * Telefondagi (kartochka) ko'rinish:
   * - "title": kartochka sarlavhasi (yorliqsiz, katta)
   * - "media": rasm (chapda)
   * - "actions": pastda tugmalar
   * - "hidden": telefonda ko'rsatilmaydi
   * Berilmasa: "Yorliq: qiymat" qatori.
   */
  mobile?: "title" | "media" | "actions" | "hidden";
  /** planshetda (≤1100px) yashirish — kam muhim ustunlar uchun */
  hideOnTablet?: boolean;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string | number;
  loading?: boolean;
  /** fon yangilanishi (sahifa almashganda) — jadval xiralashadi */
  fetching?: boolean;
  emptyText?: string;
  emptyIcon?: IconName;
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
  skeletonRows?: number;
}

const INTERACTIVE = "button, a, input, select, textarea, label";

export function Table<T>({
  columns,
  rows,
  rowKey,
  loading,
  fetching,
  emptyText = "Ma'lumot yo'q",
  emptyIcon = "inbox",
  emptyAction,
  onRowClick,
  skeletonRows = 6,
}: Props<T>) {
  const cellClass = (c: Column<T>) =>
    [
      c.align === "right" && styles.right,
      c.align === "center" && styles.center,
      c.mobile && styles[`m_${c.mobile}`],
      c.hideOnTablet && styles.hideTablet,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleClick = (row: T) => (e: MouseEvent<HTMLTableRowElement>) => {
    if (!onRowClick) return;
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return; // ichki tugma bosilgan
    if (window.getSelection()?.toString()) return; // matn belgilanmoqda
    onRowClick(row);
  };

  const handleKey = (row: T) => (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (onRowClick && e.key === "Enter" && e.target === e.currentTarget) onRowClick(row);
  };

  const empty = !loading && (!rows || rows.length === 0);

  return (
    <div className={`${styles.wrap} ${fetching ? styles.fetching : ""}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={{ width: c.width }} className={cellClass(c)} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: skeletonRows }, (_, i) => (
              <tr key={`s${i}`} className={styles.skeletonRow} aria-hidden="true">
                {columns.map((c) => (
                  <td key={c.key} className={cellClass(c)}>
                    <span className={styles.skeleton} />
                  </td>
                ))}
              </tr>
            ))}

          {!loading &&
            rows?.map((row) => (
              <tr
                key={rowKey(row)}
                className={onRowClick ? styles.clickable : undefined}
                onClick={handleClick(row)}
                onKeyDown={handleKey(row)}
                tabIndex={onRowClick ? 0 : undefined}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cellClass(c)} data-label={c.header || undefined}>
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>

      {empty && (
        <div className={styles.empty}>
          <EmptyState icon={emptyIcon} title={emptyText} action={emptyAction} compact />
        </div>
      )}
    </div>
  );
}
