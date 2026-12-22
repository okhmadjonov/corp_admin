import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { DEMO_ACCOUNTS } from "@/api/mock/db";
import { isDemo } from "@/api/mode";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { Icon } from "@/components/Icon/Icon";
import { LogoMark } from "@/components/Logo/Logo";
import { Spinner } from "@/components/Spinner/Spinner";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { formatPhone } from "@/utils/format";
import { ROLE_LABELS } from "@/utils/roles";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./LoginPage.module.scss";

/** "90 123 45 67" ko'rinishi (+998 dan keyingi 9 raqam) */
function maskLocal(digits: string): string {
  const d = digits.slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  useDocumentTitle("Kirish");

  const fromLoc = (location.state as { from?: { pathname: string; search?: string; hash?: string } } | null)
    ?.from;
  const from = fromLoc ? `${fromLoc.pathname}${fromLoc.search ?? ""}${fromLoc.hash ?? ""}` : "/";

  const [local, setLocal] = useState(""); // faqat 9 ta raqam
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (local.length !== 9) {
      setError("Telefon raqamni to'liq kiriting");
      return;
    }
    setSubmitting(true);
    try {
      await login(`998${local}`, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (phone: string, pass: string) => {
    setLocal(phone.slice(3));
    setPassword(pass);
    setError("");
  };

  return (
    <div className={styles.page}>
      <aside className={styles.brandSide}>
        <div className={styles.brandTop}>
          <LogoMark size={44} />
          <span>
            <strong>D&amp;S</strong>
            <small>Admin panel</small>
          </span>
        </div>
        <div className={styles.brandText}>
          <h2>Lekalolar do'konini boshqarish</h2>
          <p>Katalog, buyurtmalar, xaridlar va foydalanuvchilar — bitta joyda.</p>
        </div>
        <div className={styles.stitch} aria-hidden="true" />
      </aside>

      <main className={styles.formSide}>
        <form className={styles.card} onSubmit={onSubmit}>
          <div className={styles.head}>
            <span className={styles.mobileLogo}>
              <LogoMark size={44} />
            </span>
            <h1 className={styles.title}>Kirish</h1>
            <p className={styles.subtitle}>Telefon raqam va parol bilan kiring</p>
          </div>

          <label className={styles.field}>
            <span>Telefon raqam</span>
            <span className={styles.phoneWrap}>
              <span className={styles.prefix}>+998</span>
              <input
                className={`${styles.input} ${styles.phoneInput}`}
                value={maskLocal(local)}
                onChange={(e) => setLocal(e.target.value.replace(/\D/g, "").slice(0, 9))}
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="90 123 45 67"
                autoFocus
                required
              />
            </span>
          </label>

          <label className={styles.field}>
            <span>Parol</span>
            <span className={styles.passwordWrap}>
              <input
                className={`${styles.input} ${styles.passwordInput}`}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                onBlur={() => setCapsLock(false)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className={styles.eye}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
                aria-pressed={showPassword}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
              </button>
            </span>
            {capsLock && <small className={styles.caps}>Caps Lock yoqilgan</small>}
          </label>

          {error && (
            <div className={styles.error} role="alert">
              <Icon name="alert" size={17} />
              {error}
            </div>
          )}

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting && <Spinner size={16} />}
            {submitting ? "Kirilmoqda..." : "Kirish"}
          </button>

          {isDemo() && (
          <div className={styles.demo}>
            <span className={styles.demoTitle}>
              <Icon name="info" size={15} />
              Demo rejim — server topilmadi, soxta ma'lumotlar bilan ishlaydi
            </span>
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.phone} type="button" className={styles.demoBtn} onClick={() => fillDemo(a.phone, a.password)}>
                <span>
                  <b>{ROLE_LABELS[a.role]}</b>
                  {formatPhone(a.phone)}
                </span>
                <code>{a.password}</code>
              </button>
            ))}
          </div>
          )}
        </form>
      </main>
    </div>
  );
}
