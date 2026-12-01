import { Icon } from "@/components/Icon/Icon";
import { mediaUrl } from "@/utils/media";
import styles from "./ImageGrid.module.scss";

export interface GridImage {
  id: number;
  url: string;
  thumb_url: string | null;
  is_main: boolean;
}

interface Props {
  images: GridImage[];
  onMakeMain: (img: GridImage) => void;
  onDelete: (img: GridImage) => void;
  /** qaysi rasm ustida amal bajarilmoqda */
  busyId?: number;
}

/** Rasmlar to'ri: asosiy belgisi, ustiga kelganda amallar (telefonda doim ko'rinadi) */
export function ImageGrid({ images, onMakeMain, onDelete, busyId }: Props) {
  return (
    <ul className={styles.grid}>
      {images.map((img) => (
        <li key={img.id} className={`${styles.item} ${busyId === img.id ? styles.busy : ""}`}>
          <img src={mediaUrl(img.thumb_url ?? img.url)} alt="" loading="lazy" decoding="async" />

          {img.is_main && (
            <span className={styles.main}>
              <Icon name="star" size={12} strokeWidth={2.2} />
              Asosiy
            </span>
          )}

          <div className={styles.actions}>
            {!img.is_main && (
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
              href={mediaUrl(img.url)}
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
