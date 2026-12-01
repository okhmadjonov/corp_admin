import { Icon } from "@/components/Icon/Icon";
import styles from "./Pagination.module.scss";

interface Props {
  page: number; // 0 dan boshlanadi
  hasNext: boolean;
  onChange: (page: number) => void;
  total?: number;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
}

const SIZES = [10, 20, 50, 100]; // backend limit: 1..100

/** 1 … 4 5 [6] 7 8 … 20 */
function pageList(current: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const set = new Set([0, count - 1, current - 1, current, current + 1]);
  const pages = [...set].filter((p) => p >= 0 && p < count).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ page, hasNext, onChange, total, pageSize, onPageSizeChange }: Props) {
  const known = total !== undefined && pageSize !== undefined;
  const count = known ? Math.max(1, Math.ceil(total / pageSize)) : 0;

  if (known && total === 0) return null;

  const from = known ? page * pageSize + 1 : 0;
  const to = known ? Math.min(total, (page + 1) * pageSize) : 0;

  return (
    <nav className={styles.wrap} aria-label="Sahifalar">
      <div className={styles.info}>
        {known && (
          <span>
            <b className="num">
              {from}–{to}
            </b>{" "}
            / <span className="num">{total}</span> ta
          </span>
        )}
        {onPageSizeChange && pageSize && (
          <label className={styles.size}>
            <span>Sahifada</span>
            <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className={styles.pages}>
        <button
          type="button"
          className={styles.nav}
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          aria-label="Oldingi sahifa"
        >
          <Icon name="chevronLeft" size={16} />
        </button>

        {known ? (
          pageList(page, count).map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className={styles.ellipsis}>
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={`${styles.page} ${p === page ? styles.current : ""}`}
                aria-current={p === page ? "page" : undefined}
                onClick={() => onChange(p)}
              >
                {p + 1}
              </button>
            ),
          )
        ) : (
          <span className={styles.ellipsis}>{page + 1}-sahifa</span>
        )}

        <button
          type="button"
          className={styles.nav}
          disabled={!hasNext}
          onClick={() => onChange(page + 1)}
          aria-label="Keyingi sahifa"
        >
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </nav>
  );
}
