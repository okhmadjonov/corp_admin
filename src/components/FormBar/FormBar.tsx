import { useEffect } from "react";
import { Button } from "@/components/Button/Button";
import { Icon } from "@/components/Icon/Icon";
import styles from "./FormBar.module.scss";

interface Props {
  formId: string;
  isNew: boolean;
  dirty: boolean;
  saving: boolean;
  /** yangi yozuv uchun eslatma */
  newHint?: string;
  onReset: () => void;
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Sahifa pastida yopishib turadigan saqlash paneli.
 * Ctrl+S (Mac: ⌘S) — formani saqlaydi.
 */
export function FormBar({ formId, isNew, dirty, saving, newHint, onReset }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        // ochiq modal bo'lsa — uning formasi emas, sahifa formasi saqlanmasin
        if (document.querySelector("[role=dialog]")) return;
        (document.getElementById(formId) as HTMLFormElement | null)?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formId]);

  const status = isNew ? (
    <span className={styles.status}>
      <Icon name="info" size={16} />
      {newHint}
    </span>
  ) : dirty ? (
    <span className={`${styles.status} ${styles.dirty}`}>
      <span className={styles.dot} />
      Saqlanmagan o'zgarishlar bor
    </span>
  ) : (
    <span className={`${styles.status} ${styles.clean}`}>
      <Icon name="check" size={16} />
      Barcha o'zgarishlar saqlangan
    </span>
  );

  return (
    <div className={`${styles.bar} ${dirty || isNew ? styles.active : ""}`}>
      <div className={styles.inner}>
        {status}
        <div className={styles.actions}>
          {!isNew && dirty && (
            <Button variant="ghost" onClick={onReset} disabled={saving}>
              Bekor qilish
            </Button>
          )}
          <Button
            type="submit"
            form={formId}
            icon="check"
            loading={saving}
            disabled={!isNew && !dirty}
            title={`Saqlash (${isMac ? "⌘" : "Ctrl"}+S)`}
          >
            {isNew ? "Yaratish" : "Saqlash"}
            <kbd className={styles.kbd}>{isMac ? "⌘S" : "Ctrl+S"}</kbd>
          </Button>
        </div>
      </div>
    </div>
  );
}
