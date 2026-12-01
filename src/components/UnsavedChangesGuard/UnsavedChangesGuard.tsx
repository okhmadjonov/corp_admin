import { useEffect, type RefObject } from "react";
import { useBlocker } from "react-router-dom";
import { Button } from "@/components/Button/Button";
import { Modal } from "@/components/Modal/Modal";
import styles from "./UnsavedChangesGuard.module.scss";

interface Props {
  when: boolean;
  /** true bo'lsa so'ramaydi (masalan o'chirilgandan keyin ro'yxatga qaytish) */
  bypass?: RefObject<boolean>;
}

/**
 * Forma o'zgartirilgan, lekin saqlanmagan bo'lsa:
 * - boshqa sahifaga o'tishda so'raydi (menyu, havola, brauzerning "orqaga" tugmasi);
 * - tabni yopish / yangilashda brauzerning o'z ogohlantirishi chiqadi.
 */
export function UnsavedChangesGuard({ when, bypass }: Props) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && !bypass?.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!when) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [when]);

  return (
    <Modal
      open={blocker.state === "blocked"}
      title="Saqlanmagan o'zgarishlar bor"
      size="sm"
      onClose={() => blocker.reset?.()}
    >
      <p className={styles.text}>Sahifadan chiqsangiz, kiritgan o'zgarishlaringiz yo'qoladi.</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => blocker.proceed?.()}>
          Saqlamasdan chiqish
        </Button>
        <Button onClick={() => blocker.reset?.()} autoFocus>
          Sahifada qolish
        </Button>
      </div>
    </Modal>
  );
}
