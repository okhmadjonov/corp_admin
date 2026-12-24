import { useState, type FormEvent } from "react";
import { authApi } from "@/api/auth";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useToast } from "@/components/Toast/toast";
import { getErrorMessage } from "@/utils/errors";
import styles from "@/features/products/Sections.module.scss";

const PASSWORD_RULE = /^(?=.*\d).{8,}$/; // backend: >= 8 belgi + raqam

/** O'z parolini almashtirish (profil menyusidan). Boshqa qurilmalardagi sessiyalar yopiladi, joriysi qoladi */
export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return setError("Joriy parolni kiriting");
    if (!PASSWORD_RULE.test(next)) return setError("Yangi parol kamida 8 belgi va bitta raqamdan iborat bo'lsin");
    if (next === current) return setError("Yangi parol eskisidan farq qilsin");
    if (next !== repeat) return setError("Yangi parollar bir xil emas");
    setError("");
    setSaving(true);
    try {
      await authApi.changePassword(current, next);
      toast.success("Parol almashtirildi. Boshqa qurilmalardagi sessiyalar yopildi");
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Joriy parol" required>
        <PasswordInput value={current} onChange={setCurrent} maxLength={72} autoComplete="current-password" autoFocus />
      </Field>
      <Field label="Yangi parol" required hint="Kamida 8 belgi va bitta raqam. «Yaratish» kuchli parol tuzadi.">
        <PasswordInput value={next} onChange={setNext} maxLength={72} autoComplete="new-password" generator />
      </Field>
      <Field label="Yangi parolni takrorlang" required>
        <PasswordInput value={repeat} onChange={setRepeat} maxLength={72} autoComplete="new-password" />
      </Field>

      {error && <Alert tone="danger">{error}</Alert>}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onDone}>
          Bekor qilish
        </Button>
        <Button type="submit" icon="check" loading={saving}>
          Almashtirish
        </Button>
      </div>
    </form>
  );
}
