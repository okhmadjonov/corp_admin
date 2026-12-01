import { useRef, useState, type DragEvent } from "react";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./Dropzone.module.scss";

interface Props {
  accept: string[];
  onFiles: (files: File[]) => void;
  title: string;
  hint: string;
  icon?: IconName;
  multiple?: boolean;
  busy?: boolean;
  /** yuklanish holati matni: "2 / 5 yuklanmoqda..." */
  busyText?: string;
  compact?: boolean;
}

/** Fayl tanlash yoki sudrab tashlash maydoni */
export function Dropzone({
  accept,
  onFiles,
  title,
  hint,
  icon = "upload",
  multiple = true,
  busy,
  busyText,
  compact,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!busy) take(e.dataTransfer.files);
  };

  return (
    <div
      className={[styles.zone, over && styles.over, busy && styles.busy, compact && styles.compact]
        .filter(Boolean)
        .join(" ")}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
      }}
      onDrop={onDrop}
    >
      <button
        type="button"
        className={styles.button}
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <span className={styles.icon}>{busy ? <Spinner size={18} /> : <Icon name={icon} size={20} />}</span>
        <span className={styles.text}>
          <strong>{busy ? busyText || "Yuklanmoqda..." : title}</strong>
          <span>{over ? "Qo'yib yuboring" : hint}</span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept.join(",")}
        multiple={multiple}
        hidden
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
