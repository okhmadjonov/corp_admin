import { useState, type FormEvent } from "react";
import type { UserCreateInput, UserUpdateInput } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { Switch } from "@/components/Switch/Switch";
import type { RoleName, User } from "@/types/domain";
import { formatPhone } from "@/utils/format";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_NAMES } from "@/utils/roles";
import styles from "@/features/products/Sections.module.scss";
import own from "./UserForm.module.scss";

interface Props {
  initial?: User;
  /** o'zini tahrirlayapti: rol va bloklash yopiq */
  self?: boolean;
  submitting: boolean;
  error: string;
  onCreate: (data: UserCreateInput) => void;
  onUpdate: (data: UserUpdateInput) => void;
  onCancel: () => void;
}

const maskLocal = (d: string) =>
  [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");

export function UserForm({ initial, self, submitting, error, onCreate, onUpdate, onCancel }: Props) {
  const [phone, setPhone] = useState(""); // +998 dan keyingi 9 raqam
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [role, setRole] = useState<RoleName>(initial?.role ?? "Operator");
  const [active, setActive] = useState(initial?.isActive ?? true);
  const [localError, setLocalError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fullName.trim().length < 2) return setLocalError("Ismni kiriting");
    if (!initial && phone.length !== 9) return setLocalError("Telefon raqamni to'liq kiriting");
    setLocalError("");
    if (initial) {
      onUpdate({ fullName: fullName.trim(), role, isActive: active, password: password || undefined });
    } else {
      onCreate({ phoneNumber: `998${phone}`, password, fullName: fullName.trim(), role });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {initial ? (
        <div className={own.loginInfo}>
          <span>Telefon</span>
          <strong>{formatPhone(initial.phoneNumber)}</strong>
          <span className={own.muted}>login sifatida ishlatiladi</span>
        </div>
      ) : (
        <Field label="Telefon raqam" required hint="Login sifatida ishlatiladi, keyin o'zgarmaydi.">
          <input
            value={phone ? `+998 ${maskLocal(phone)}` : ""}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").replace(/^998/, "").slice(0, 9))}
            placeholder="+998 90 123 45 67"
            inputMode="tel"
            autoComplete="off"
            autoFocus
          />
        </Field>
      )}

      <Field label="To'liq ismi" required>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={150} autoFocus={Boolean(initial)} />
      </Field>

      <Field
        label={initial ? "Yangi parol" : "Parol"}
        required={!initial}
        hint={initial ? "Bo'sh qoldirilsa, parol o'zgarmaydi." : "Kamida 8 belgi va bitta raqam. «Yaratish» kuchli parol tuzadi."}
      >
        <PasswordInput value={password} onChange={setPassword} maxLength={72} autoComplete="new-password" generator />
      </Field>

      <Field label="Rol" as="group" hint={self ? "O'z rolingizni o'zgartira olmaysiz." : undefined}>
        <div className={own.roles} role="radiogroup">
          {ROLE_NAMES.map((r) => (
            <label key={r} className={`${own.role} ${role === r ? own.roleOn : ""} ${self ? own.disabled : ""}`}>
              <input type="radio" name="role" value={r} checked={role === r} disabled={self} onChange={() => setRole(r)} />
              <span>
                <strong>{ROLE_LABELS[r]}</strong>
                <span>{ROLE_DESCRIPTIONS[r]}</span>
              </span>
            </label>
          ))}
        </div>
      </Field>

      {initial && (
        <Switch
          checked={active}
          onChange={setActive}
          disabled={self}
          label={active ? "Faol" : "Bloklangan"}
          description={self ? "O'zingizni bloklay olmaysiz." : "Bloklangan foydalanuvchi tizimga kira olmaydi."}
        />
      )}

      {(localError || error) && <Alert tone="danger">{localError || error}</Alert>}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Bekor qilish
        </Button>
        <Button type="submit" icon="check" loading={submitting}>
          {initial ? "Saqlash" : "Yaratish"}
        </Button>
      </div>
    </form>
  );
}
