import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/Card/Card";
import { Icon } from "@/components/Icon/Icon";
import { Switch } from "@/components/Switch/Switch";
import { formatDateTime, formatNumber } from "@/utils/format";
import styles from "./Editor.module.scss";

/** "Holat" kartochkasi: saytda ko'rinishi + havola */
export function StatusCard({
  active,
  onChange,
  siteHref,
  kind,
}: {
  active: boolean;
  onChange: (v: boolean) => void;
  siteHref?: string;
  kind: string;
}) {
  return (
    <Card title="Holat">
      <Switch
        checked={active}
        onChange={onChange}
        label={active ? "Faol — saytda ko'rinadi" : "Nofaol — saytda yashirin"}
        description={`O'chirilsa, ${kind} saytdan yashiriladi, lekin o'chib ketmaydi.`}
      />
      {siteHref && (
        <a href={siteHref} target="_blank" rel="noreferrer" className={styles.siteLink}>
          <Icon name="external" size={15} />
          Saytda ko'rish
        </a>
      )}
    </Card>
  );
}

/** Yozuv haqida qisqa ma'lumot (ID, slug, sana, ko'rishlar) */
export function MetaCard({
  id,
  slug,
  createdAt,
  views,
  extra,
}: {
  id: string;
  slug: string;
  createdAt: string;
  views: number;
  extra?: { label: string; value: ReactNode }[];
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(slug);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard ruxsati yo'q — e'tiborsiz
    }
  };

  return (
    <Card title="Ma'lumot">
      <dl className={styles.meta}>
        <div>
          <dt>ID</dt>
          <dd><code className={styles.slug} title={id}>{id.slice(0, 8)}…</code></dd>
        </div>
        <div>
          <dt>Slug</dt>
          <dd>
            <code className={styles.slug}>{slug}</code>
            <button type="button" className={styles.copy} onClick={copy} title="Nusxa olish" aria-label="Slug'dan nusxa olish">
              <Icon name={copied ? "check" : "copy"} size={14} />
            </button>
          </dd>
        </div>
        <div>
          <dt>Qo'shilgan</dt>
          <dd>{formatDateTime(createdAt)}</dd>
        </div>
        <div>
          <dt>Ko'rishlar</dt>
          <dd className="num">{formatNumber(views)}</dd>
        </div>
        {extra?.map((e) => (
          <div key={e.label}>
            <dt>{e.label}</dt>
            <dd>{e.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Bog'langan yozuvlar ro'yxati  */
export function LinksCard({
  title,
  items,
  to,
  empty,
}: {
  title: string;
  items: { id: string; name: string }[];
  to: (id: string) => string;
  empty: string;
}) {
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className={styles.muted}>{empty}</p>
      ) : (
        <ul className={styles.links}>
          {items.map((it) => (
            <li key={it.id}>
              <Link to={to(it.id)}>
                {it.name}
                <Icon name="chevronRight" size={14} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Yangi yozuvda rasm/variant bo'limlari o'rniga */
export function LockedCard({ title, text }: { title: string; text: string }) {
  return (
    <div className={styles.locked}>
      <span className={styles.lockedIcon}>
        <Icon name="lock" size={18} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </div>
  );
}
