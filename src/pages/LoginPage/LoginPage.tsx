import { useRef, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { Icon } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import icon from "@/assets/icon-white.svg";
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
  const [capsLock, setCapsLock] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  if (loading) return <FullPageLoader />; // cookie'dagi sessiya tekshirilmoqda
  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // login kiritilib Enter bosilsa — parolga o'tadi
    if (!password) {
      passwordRef.current?.focus();
      return;
    }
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

  const ready = loginValue.trim().length > 0 && password.length > 0;

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <main className={styles.center}>
        <img src={icon} alt="sololearn.uz" className={styles.logo} />
        <h1 className={styles.title}>Admin panelga kirish</h1>
        <p className={styles.subtitle}>
          Katalogni boshqarish uchun xodim
          <br />
          login va parolingizni kiriting.
        </p>

        <form className={styles.form} onSubmit={onSubmit}>
          <input
            className={styles.input}
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            placeholder="Login"
            aria-label="Login"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
          />

          <div className={styles.passwordRow}>
            <input
              ref={passwordRef}
              className={styles.input}
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              onBlur={() => setCapsLock(false)}
              placeholder="Parol"
              aria-label="Parol"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className={styles.eye}
              onClick={() => {
                setShowPassword((v) => !v);
                passwordRef.current?.focus();
              }}
              aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
              aria-pressed={showPassword}
              title={showPassword ? "Yashirish" : "Ko'rsatish"}
            >
              <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
            </button>
            <button
              type="submit"
              className={`${styles.submit} ${ready ? styles.submitReady : ""}`}
              disabled={submitting}
              aria-label="Kirish"
              title="Kirish"
            >
              {submitting ? <Spinner size={14} /> : <Icon name="arrowLeft" size={16} className={styles.arrow} />}
            </button>
          </div>

          {capsLock && <p className={styles.notice}>Caps Lock yoqilgan</p>}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </form>
      </main>

      <footer className={styles.footer}>
        <span className={styles.line} aria-hidden="true" />
        <p>
          Akkauntingiz yo'qmi? <span>Super admin bilan bog'laning.</span>
        </p>
      </footer>
    </div>
  );
}
