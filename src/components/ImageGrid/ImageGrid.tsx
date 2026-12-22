import { Icon } from "@/components/Icon/Icon";
import styles from "./ImageGrid.module.scss";

export interface GridImage {
  id: string;
  url: string;
  isMain: boolean;
}

interface Props {
  images: GridImage[];
  onMakeMain: (img: GridImage) => void;
  onDelete: (img: GridImage) => void;
  /** qaysi rasm ustida amal bajarilmoqda */
  busyId?: string;
}

/** Rasmlar to'ri: asosiy belgisi, ustiga kelganda amallar (telefonda doim ko'rinadi) */
export function ImageGrid({ images, onMakeMain, onDelete, busyId }: Props) {
  return (
    <ul className={styles.grid}>
      {images.map((img) => (
        <li key={img.id} className={`${styles.item} ${busyId === img.id ? styles.busy : ""}`}>
          <img src={img.url} alt="" loading="lazy" decoding="async" />

          {img.isMain && (
            <span className={styles.main}>
              <Icon name="star" size={12} strokeWidth={2.2} />
              Asosiy
            </span>
          )}

          <div className={styles.actions}>
            {!img.isMain && (
              <button
                type="button"
                className={styles.action}
                onClick={() => onMakeMain(img)}
                title="Asosiy qilish"
                aria-label="Asosiy qilish"
                disabled={busyId !== undefined}
              >
                <Icon name="star" size={15} />
              </button>
            )}
            <a
              className={styles.action}
              href={img.url}
              target="_blank"
              rel="noreferrer"
              title="To'liq o'lchamda ochish"
              aria-label="To'liq o'lchamda ochish"
            >
              <Icon name="eye" size={15} />
            </a>
            <button
              type="button"
              className={`${styles.action} ${styles.danger}`}
              onClick={() => onDelete(img)}
              title="O'chirish"
              aria-label="O'chirish"
              disabled={busyId !== undefined}
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
