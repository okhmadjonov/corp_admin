import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { clothesApi } from "@/api/clothes";
import { Icon } from "@/components/Icon/Icon";
import { Thumb } from "@/components/Thumb/Thumb";
import type { ClothesBrief } from "@/types/patterns";
import { clothesMainImage } from "@/utils/images";
import { useDebouncedValue } from "@/utils/useDebouncedValue";
import styles from "./ClothesPicker.module.scss";

interface Props {
  selected: ClothesBrief[];
  onChange: (value: ClothesBrief[]) => void;
}

/** Pattern qaysi kiyimlarga mos: tanlanganlar (chip) + qidiruvli ro'yxat */
export function ClothesPicker({ selected, onChange }: Props) {
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["clothes", "picker", q],
    queryFn: () => clothesApi.list({ limit: 20, offset: 0, q: q || undefined }),
  });

  const isSelected = (id: number) => selected.some((s) => s.id === id);

  const toggle = (c: ClothesBrief) =>
    onChange(
      isSelected(c.id)
        ? selected.filter((s) => s.id !== c.id)
        : [...selected, { id: c.id, name: c.name, slug: c.slug }],
    );

  return (
    <div className={styles.picker}>
      {selected.length > 0 ? (
        <div className={styles.chips}>
          {selected.map((s) => (
            <span key={s.id} className={styles.chip}>
              {s.name}
              <button type="button" onClick={() => toggle(s)} aria-label={`${s.name} — olib tashlash`}>
                <Icon name="x" size={13} strokeWidth={2.4} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className={styles.none}>Hali kiyim tanlanmagan.</p>
      )}

      <div className={styles.box}>
        <div className={styles.searchRow}>
          <Icon name="search" size={15} />
          <input
            className={styles.search}
            placeholder="Kiyim nomi bo'yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Kiyim qidirish"
            // forma ichida: Enter qidiruvni emas, butun formani saqlab yubormasin
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          />
          {isFetching && !isLoading && <span className={styles.loading}>...</span>}
        </div>

        <ul className={styles.list}>
          {isLoading && <li className={styles.info}>Yuklanmoqda...</li>}
          {data?.items.length === 0 && <li className={styles.info}>Kiyim topilmadi</li>}
          {data?.items.map((c) => {
            const on = isSelected(c.id);
            return (
              <li key={c.id}>
                <label className={`${styles.item} ${on ? styles.on : ""}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(c)} />
                  <Thumb src={clothesMainImage(c)} size={32} />
                  <span className={styles.itemText}>
                    <strong>{c.name}</strong>
                    <span>
                      {c.gender.name} · {c.season.name}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        {data && data.total > data.items.length && (
          <div className={styles.more}>
            {data.total - data.items.length} ta yana bor — aniqroq qidiring
          </div>
        )}
      </div>
    </div>
  );
}
