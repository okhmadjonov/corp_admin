import type { ReactNode } from "react";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Icon } from "@/components/Icon/Icon";
import { Modal } from "@/components/Modal/Modal";
import styles from "./ConfirmDialog.module.scss";

interface Props {
  open: boolean;
  title?: string;
  /** asosiy savol, masalan: <b>Palto</b> o'chirilsinmi? */
  message: ReactNode;
  /** qo'shimcha ogohlantirish (kichik matn) */
  note?: ReactNode;
  confirmLabel?: string;
  /** "primary" — xavfsiz tasdiqlash (masalan, to'landi deb belgilash) */
  tone?: "danger" | "primary";
  pending?: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** O'chirish kabi qaytarib bo'lmaydigan amallar uchun yagona tasdiqlash oynasi */
export function ConfirmDialog({
  open,
  title = "O'chirishni tasdiqlang",
  message,
  note,
  confirmLabel = "O'chirish",
  tone = "danger",
  pending,
  error,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="sm">
      <div className={styles.body}>
        <span className={styles.icon}>
          <Icon name="alert" size={20} />
        </span>
        <div>
          <p className={styles.message}>{message}</p>
          {note && <p className={styles.note}>{note}</p>}
        </div>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          Bekor qilish
        </Button>
        <Button variant={tone} icon={tone === "danger" ? "trash" : "check"} loading={pending} onClick={onConfirm} autoFocus>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
