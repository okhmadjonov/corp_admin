import { useState } from "react";
import { Icon } from "@/components/Icon/Icon";
import styles from "./Thumb.module.scss";

/** Ro'yxatlardagi kichik rasm; yo'q yoki ochilmasa — kulrang belgi */
export function Thumb({ src, size = 44, alt = "" }: { src?: string; size?: number; alt?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const show = src && failed !== src;

  return (
    <span className={styles.thumb} style={{ width: size, height: size }}>
      {show ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(src)} />
      ) : (
        <Icon name="image" size={Math.round(size * 0.42)} />
      )}
    </span>
  );
}
