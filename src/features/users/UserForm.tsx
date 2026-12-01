import { useState, type FormEvent } from "react";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import type { RoleName } from "@/types/auth";
import type { AdminUser, UserCreate, UserUpdate } from "@/types/users";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_NAMES } from "@/utils/roles";
import styles from "@/features/clothes/Sections.module.scss";
import own from "./UserForm.module.scss";

interface Props {
  initial?: AdminUser;
  lockRole?: boolean;
  submitting: boolean;
  error: string;
  onCreate: (data: UserCreate) => void;
  onUpdate: (data: UserUpdate) => void;
  onCancel: () => void;
}

export function UserForm({ initial, lockRole, submitting, error, onCreate, onUpdate, onCancel }: Props) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(initial?.full_name ?? "");
  const [role, setRole] = useState<RoleName>(initial?.role.name ?? "operator");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (initial) {
      onUpdate({ full_name: fullName.trim(), role });
    } else {
      onCreate({ login: login.trim(), password, full_name: fullName.trim(), role });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {initial ? (
        <div className={own.loginInfo}>
          <span>Login</span>
          <strong>@{initial.login}</strong>
          <span className={own.muted}>o'zgartirib bo'lmaydi</span>
        </div>
      ) : (
        <>
          <Field label="Login" required hint="Kamida 3 belgi. Keyin o'zgartirib bo'lmaydi.">
            <input
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              minLength={3}
              maxLength={100}
              autoComplete="off"
              spellCheck={false}
              required
              autoFocus
            />
          </Field>
          <Field label="Parol" required hint="6–72 belgi. «Yaratish» kuchli parol tuzadi — uni foydalanuvchiga yetkazing.">
            <PasswordInput
              value={password}
              onChange={setPassword}
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              generator
              required
            />
          </Field>
        </>
      )}

      <Field label="To'liq ismi" required>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          minLength={2}
          maxLength={150}
          required
          autoFocus={Boolean(initial)}
        />
      </Field>

      <Field label="Rol" as="group" hint={lockRole ? "O'z rolingizni o'zgartira olmaysiz." : undefined}>
        <div className={own.roles} role="radiogroup">
          {ROLE_NAMES.map((r) => (
            <label key={r} className={`${own.role} ${role === r ? own.roleOn : ""} ${lockRole ? own.disabled : ""}`}>
              <input
                type="radio"
                name="role"
                value={r}
                checked={role === r}
                disabled={lockRole}
                onChange={() => setRole(r)}
              />
              <span>
                <strong>{ROLE_LABELS[r]}</strong>
                <span>{ROLE_DESCRIPTIONS[r]}</span>
              </span>
            </label>
          ))}
        </div>
      </Field>

      {error && <Alert tone="danger">{error}</Alert>}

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
