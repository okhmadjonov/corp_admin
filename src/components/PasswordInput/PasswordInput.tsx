import { useState, type InputHTMLAttributes } from "react";
import { Icon } from "@/components/Icon/Icon";
import styles from "./PasswordInput.module.scss";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  /** "Yaratish" tugmasi — tasodifiy kuchli parol */
  generator?: boolean;
}

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

function randomPassword(length = 12) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  const pass = Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
  // backend talabi: kamida bitta raqam
  return /\d/.test(pass) ? pass : pass.slice(0, -1) + String(bytes[0] % 8 + 2);
}

export function PasswordInput({ value, onChange, generator, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  return (
    <div className={styles.wrap}>
      <div className={styles.field}>
        <input
          {...rest}
          type={visible ? "text" : "password"}
          value={value}
          className={`${styles.input} ${visible ? "mono" : ""}`}
          onChange={(e) => onChange(e.target.value)}
          onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
          onBlur={() => setCapsLock(false)}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
          title={visible ? "Yashirish" : "Ko'rsatish"}
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={16} />
        </button>
      </div>
      {generator && (
        <button
          type="button"
          className={styles.generate}
          onClick={() => {
            onChange(randomPassword());
            setVisible(true);
          }}
        >
          <Icon name="refresh" size={14} />
          Yaratish
        </button>
      )}
      {capsLock && <span className={styles.caps}>Caps Lock yoqilgan</span>}
    </div>
  );
}
