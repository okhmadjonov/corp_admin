import type { ReactNode } from "react";
import { Icon } from "@/components/Icon/Icon";
import styles from "./ChipPicker.module.scss";

export interface ChipOption {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface Props {
  options: ChipOption[];
  value: string[];
  onChange: (ids: string[]) => void;
}

/** Bir nechtasini tanlash (masalan fasllar) */
export function ChipPicker({ options, value, onChange }: Props) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <div className={styles.chips}>
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            className={on ? `${styles.chip} ${styles.on}` : styles.chip}
            aria-pressed={on}
            onClick={() => toggle(o.id)}
          >
            {on ? <Icon name="check" size={13} strokeWidth={2.5} /> : o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
