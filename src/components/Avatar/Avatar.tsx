import styles from "./Avatar.module.scss";

const TONES = 6;

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

/** Ism bosh harflari; rang ismdan barqaror tanlanadi */
export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const hash = [...name].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      className={`${styles.avatar} ${styles[`tone${hash % TONES}`]}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
