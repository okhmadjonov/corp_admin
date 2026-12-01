import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon/Icon";
import { ToastContext, type ToastApi, type ToastTone } from "./toast";
import styles from "./Toast.module.scss";

interface Item {
  id: number;
  tone: ToastTone;
  message: string;
}

const DURATION = 3500;
const MAX = 4;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current++;
      setItems((list) => [...list.slice(-(MAX - 1)), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), tone === "danger" ? DURATION * 1.6 : DURATION);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (m) => push("success", m),
      error: (m) => push("danger", m),
      info: (m) => push("info", m),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className={styles.stack} aria-live="polite">
          {items.map((t) => (
            <div key={t.id} className={`${styles.toast} ${styles[t.tone]}`} role="status">
              <span className={styles.icon}>
                <Icon name={t.tone === "success" ? "check" : t.tone === "danger" ? "alert" : "info"} size={16} />
              </span>
              <span className={styles.message}>{t.message}</span>
              <button
                type="button"
                className={styles.close}
                onClick={() => dismiss(t.id)}
                aria-label="Yopish"
              >
                <Icon name="x" size={14} />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}
