import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { Button } from "@/components/Button/Button";
import { Icon } from "@/components/Icon/Icon";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./ErrorPage.module.scss";

/** Kutilmagan xato (komponent yiqilsa) yoki noto'g'ri manzil */
export default function ErrorPage({ inline }: { inline?: boolean }) {
  const error = useRouteError();
  useDocumentTitle("Xatolik");

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const details = error instanceof Error ? error.message : isRouteErrorResponse(error) ? error.statusText : "";

  return (
    <div className={inline ? styles.inline : styles.page}>
      <div className={styles.box}>
        <span className={styles.icon}>
          <Icon name={notFound ? "search" : "alert"} size={26} />
        </span>
        <h1 className={styles.title}>{notFound ? "Sahifa topilmadi" : "Nimadir noto'g'ri ketdi"}</h1>
        <p className={styles.text}>
          {notFound
            ? "Bunday manzil mavjud emas yoki o'chirilgan."
            : "Sahifani ko'rsatishda kutilmagan xato yuz berdi. Sahifani yangilab ko'ring."}
        </p>
        {details && !notFound && <pre className={styles.details}>{details}</pre>}
        <div className={styles.actions}>
          <Button variant="secondary" icon="refresh" onClick={() => window.location.reload()}>
            Yangilash
          </Button>
          <Link to="/" className={styles.home}>
            <Icon name="dashboard" size={17} />
            Bosh sahifa
          </Link>
        </div>
      </div>
    </div>
  );
}
