import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { Icon } from "@/components/Icon/Icon";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import logo from "@/assets/logo.svg";
import logoWhite from "@/assets/logo-white.svg";
import styles from "./LoginPage.module.scss";

const FEATURES = [
  { icon: "shirt" as const, text: "Kiyimlar, rasmlar va o'lcham/rang variantlari" },
  { icon: "scissors" as const, text: "Patternlar: preview rasmlar va yopiq PDF fayllar" },
  { icon: "users" as const, text: "Xodimlar va rollar boshqaruvi" },
];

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
        setError(getErrorMessage(err)); // masalan 403: admin huquqi yo'q
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <aside className={styles.brand}>
        <img src={logoWhite} alt="sololearn.uz" className={styles.brandLogo} />
        <div className={styles.brandBody}>
          <h2>Katalogni boshqarish paneli</h2>
          <p>Saytdagi barcha ma'lumotlar shu yerdan boshqariladi.</p>
          <ul>
            {FEATURES.map((f) => (
              <li key={f.text}>
                <span>
                  <Icon name={f.icon} size={16} />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.brandFoot}>Faqat xodimlar uchun</p>
      </aside>

      <main className={styles.formSide}>
        <form className={styles.card} onSubmit={onSubmit}>
          <img className={styles.logo} src={logo} alt="sololearn.uz" />
          <div className={styles.heading}>
            <h1>Admin panelga kirish</h1>
            <p>Login va parolingizni kiriting</p>
          </div>

          {error && <Alert tone="danger">{error}</Alert>}

          <Field label="Login">
            <input
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
            />
          </Field>

          <Field label="Parol">
            <PasswordInput
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              required
            />
          </Field>

          <Button type="submit" block loading={submitting} className={styles.submit}>
            {submitting ? "Kirilmoqda..." : "Kirish"}
          </Button>

          <p className={styles.note}>
            <Icon name="lock" size={13} />
            Sessiya xavfsiz cookie'da saqlanadi
          </p>
        </form>
      </main>
    </div>
  );
}
