import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./FullPageLoader.module.scss";

/** inline: layout ichida (sahifa ma'lumoti yuklanmoqda), aks holda butun ekran */
export function FullPageLoader({ inline }: { inline?: boolean }) {
  return (
    <div className={inline ? styles.inline : styles.wrap}>
      <Spinner size={22} label="Yuklanmoqda" />
      <span>Yuklanmoqda...</span>
    </div>
  );
}
