import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { Icon } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./LoginPage.module.scss";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  useDocumentTitle("Kirish");

  const fromLoc = (location.state as { from?: { pathname: string; search?: string; hash?: string } } | null)
    ?.from;
  const from = fromLoc ? `${fromLoc.pathname}${fromLoc.search ?? ""}${fromLoc.hash ?? ""}` : "/";

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  if (loading) return <FullPageLoader />; // cookie'dagi sessiya tekshirilmoqda
  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(loginValue.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof Error && err.message === "FORBIDDEN_ROLE") {
        setError("Sizda admin panelga kirish huquqi yo'q");
      } else if (isAxiosError(err) && err.response?.status === 401) {
        setError("Login yoki parol noto'g'ri");
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={onSubmit}>
        <div className={styles.head}>
          <h1 className={styles.title}>Kirish</h1>
          <p className={styles.subtitle}>Admin panel akkauntingizga kiring</p>
        </div>

        <label className={styles.field}>
          <span>Login</span>
          <input
            className={styles.input}
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
          />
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
              title={showPassword ? "Yashirish" : "Ko'rsatish"}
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

        <p className={styles.note}>
          Akkauntingiz yo'qmi? <b>Super admin bilan bog'laning.</b>
        </p>
      </form>
    </div>
  );
}
