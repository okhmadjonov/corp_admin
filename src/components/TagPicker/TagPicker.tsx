import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@/components/Icon/Icon";
import type { Tag } from "@/types/clothes";
import styles from "./TagPicker.module.scss";

interface Props {
  tags: Tag[];
  value: number[];
  onChange: (ids: number[]) => void;
}

/** Teglarni tanlash (chip). Teglar ko'p bo'lsa — ichida qidiruv. */
export function TagPicker({ tags, value, onChange }: Props) {
  const [filter, setFilter] = useState("");

  if (tags.length === 0) {
    return (
      <p className={styles.empty}>
        Teglar hali yaratilmagan. <Link to="/categories?tab=tags">Teg qo'shish</Link>
      </p>
    );
  }

  const toggle = (id: number) =>
    onChange(value.includes(id) ? value.filter((t) => t !== id) : [...value, id]);

  const needle = filter.trim().toLowerCase();
  const shown = needle ? tags.filter((t) => t.name.toLowerCase().includes(needle)) : tags;

  return (
    <div className={styles.picker}>
      {tags.length > 12 && (
        <input
          className={styles.filter}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Teglarni qidirish..."
          // forma ichida: Enter qidiruvni emas, butun formani saqlab yubormasin
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          aria-label="Teglarni qidirish"
        />
      )}
      <div className={styles.chips}>
        {shown.map((t) => {
          const on = value.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              className={on ? `${styles.chip} ${styles.on}` : styles.chip}
              aria-pressed={on}
              onClick={() => toggle(t.id)}
            >
              {on && <Icon name="check" size={13} strokeWidth={2.5} />}
              {t.name}
            </button>
          );
        })}
        {shown.length === 0 && <span className={styles.none}>Topilmadi</span>}
      </div>
      {value.length > 0 && (
        <div className={styles.footer}>
          <span>{value.length} ta tanlangan</span>
          <button type="button" onClick={() => onChange([])}>
            Tozalash
          </button>
        </div>
      )}
    </div>
  );
}
