import { useEffect, useRef } from "react";
import { Icon } from "@/components/Icon/Icon";
import styles from "./SearchInput.module.scss";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** "/" tugmasi bosilganda fokus olish */
  hotkey?: boolean;
  /** yuklanish ko'rsatkichi (qidiruv natijasi kelmoqda) */
  busy?: boolean;
}

export function SearchInput({ value, onChange, placeholder = "Qidirish...", hotkey = true, busy }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable]");
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        ref.current?.focus();
        ref.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  return (
    <div className={styles.wrap}>
      <Icon name="search" size={16} className={styles.icon} />
      <input
        ref={ref}
        type="search"
        className={styles.input}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.stopPropagation();
            onChange("");
          }
        }}
      />
      {busy ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : value ? (
        <button type="button" className={styles.clear} onClick={() => onChange("")} aria-label="Tozalash">
          <Icon name="x" size={14} />
        </button>
      ) : (
        hotkey && <kbd className={styles.kbd}>/</kbd>
      )}
    </div>
  );
}
