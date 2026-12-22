import styles from "./Logo.module.scss";

/** D&S belgisi: burgundy kvadrat, ichida "tikuv" chizig'i (saytdagi bilan bir xil) */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={styles.mark}>
      <rect width="48" height="48" rx="12" fill="#7b1e3a" />
      <rect
        x="4.5" y="4.5" width="39" height="39" rx="8.5"
        fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 2.4"
      />
      <text x="24" y="29.4" textAnchor="middle" fill="#fff" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="14.5">
        D&amp;S
      </text>
    </svg>
  );
}

/** Yon paneldagi to'liq logo: belgi + "D&S Admin" */
export function Logo({ light }: { light?: boolean }) {
  return (
    <span className={`${styles.logo} ${light ? styles.light : ""}`}>
      <LogoMark />
      <span className={styles.text}>
        <span className={styles.name}>D&amp;S</span>
        <span className={styles.sub}>Admin panel</span>
      </span>
    </span>
  );
}
