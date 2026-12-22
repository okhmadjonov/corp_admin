import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ordersApi } from "@/api/orders";
import { productsApi } from "@/api/products";
import { usersApi } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Thumb } from "@/components/Thumb/Thumb";
import { useAuth } from "@/features/auth/useAuth";
import { OrderStatusBadge } from "@/features/orders/StatusBadges";
import { mainImage, productMissingLangs } from "@/features/products/helpers";
import { useReferences } from "@/features/references/useReferences";
import { uz } from "@/i18n/text";
import { getErrorMessage } from "@/utils/errors";
import { formatLongDate, formatNumber, formatPrice, formatProductPrice, formatRelative } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./DashboardPage.module.scss";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Xayrli tun";
  if (h < 12) return "Xayrli tong";
  if (h < 18) return "Xayrli kun";
  return "Xayrli kech";
}

interface Issue {
  key: string;
  label: string;
  hint: string;
  icon: IconName;
  items: { id: string; name: string; to: string }[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useDocumentTitle("Bosh sahifa");

  const products = useQuery({ queryKey: ["products", "all"], queryFn: productsApi.all });
  const orders = useQuery({ queryKey: ["orders", "all"], queryFn: ordersApi.all });
  const customers = useQuery({ queryKey: ["users", "customers"], queryFn: usersApi.customers });
  const refs = useReferences();

  const p = products.data ?? [];
  const o = orders.data ?? [];
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const paidThisMonth = o.filter((x) => x.status === "Paid" && x.paidAt && new Date(x.paidAt).getTime() >= monthStart);
  const pending = o.filter((x) => x.status === "Pending");
  const toLink = (x: (typeof p)[number]) => ({ id: x.id, name: uz(x.name), to: `/products/${x.id}` });

  const issues: Issue[] = [
    {
      key: "pending",
      label: "To'lov kutilayotgan buyurtmalar",
      hint: "To'lov tasdiqlansa, xaridor faylni yuklab oladi",
      icon: "receipt",
      items: pending.map((x) => ({ id: x.id, name: `№${x.number} — ${x.userName}`, to: `/orders?status=Pending` })),
    },
    {
      key: "noFiles",
      label: "Faylsiz lekalolar",
      hint: "Xaridor yuklab oladigan PDF yo'q",
      icon: "file",
      items: p.filter((x) => x.files.length === 0).map(toLink),
    },
    {
      key: "noImage",
      label: "Rasmsiz lekalolar",
      hint: "Saytda bo'sh rasm ko'rinadi",
      icon: "image",
      items: p.filter((x) => x.images.length === 0).map(toLink),
    },
    {
      key: "langs",
      label: "Tarjimasi to'liq emas",
      hint: "Ba'zi tillarda nom yoki tavsif yo'q",
      icon: "globe",
      items: p.filter((x) => productMissingLangs(x).length > 0).map(toLink),
    },
    {
      key: "inactive",
      label: "Nofaol lekalolar",
      hint: "Saytda ko'rinmaydi",
      icon: "eyeOff",
      items: p.filter((x) => !x.isActive).map(toLink),
    },
  ].filter((i) => i.items.length > 0) as Issue[];

  const top = [...p].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 6);
  const recent = [...o].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  const loading = products.isLoading || orders.isLoading;
  const error = products.error || orders.error;

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.date}>{formatLongDate()}</p>
          <h1 className={styles.title}>
            {greeting()}, {user?.fullName.split(" ")[0]}
          </h1>
          <p className={styles.subtitle}>Do'konning bugungi holati va bajarilishi kerak bo'lgan ishlar.</p>
        </div>
        <div className={styles.heroActions}>
          <Button variant="secondary" icon="receipt" onClick={() => navigate("/orders?status=Pending")}>
            Buyurtmalar
          </Button>
          <Button icon="plus" onClick={() => navigate("/products/new")}>
            Yangi lekalo
          </Button>
        </div>
      </header>

      {error && <Alert tone="danger">{getErrorMessage(error)}</Alert>}

      <div className={styles.stats}>
        <Stat
          to="/products"
          icon="scissors"
          label="Lekalolar"
          value={products.data?.length}
          sub={products.data && `${p.filter((x) => x.price === 0).length} tekin · ${p.filter((x) => x.isActive).length} faol`}
        />
        <Stat
          to="/orders?status=Pending"
          icon="clock"
          label="To'lov kutilmoqda"
          value={orders.data ? pending.length : undefined}
          sub={orders.data && `jami ${o.length} ta buyurtma`}
        />
        <Stat
          icon="wallet"
          label="Shu oy tushum"
          valueText={orders.data ? formatPrice(paidThisMonth.reduce((s, x) => s + x.total, 0)) : undefined}
          sub={orders.data && `${paidThisMonth.length} ta to'langan buyurtma`}
        />
        <Stat
          to={user?.role === "SuperAdmin" ? "/users?role=Customer" : undefined}
          icon="users"
          label="Xaridorlar"
          value={customers.data?.length}
          sub={customers.data && `${customers.data.filter((x) => x.purchasesCount > 0).length} tasida xarid bor`}
        />
      </div>

      <div className={styles.grid}>
        <Card title="E'tibor talab qiladi" description="Bajarilishi kerak bo'lgan ishlar" flush>
          {loading ? (
            <div className={styles.cardLoading}>Tekshirilmoqda...</div>
          ) : issues.length === 0 ? (
            <EmptyState icon="check" title="Hammasi joyida" text="Barcha lekalolar to'liq, kutilayotgan buyurtma yo'q." compact />
          ) : (
            <ul className={styles.issues}>
              {issues.map((issue) => (
                <IssueRow key={issue.key} issue={issue} />
              ))}
            </ul>
          )}
        </Card>

        <Card title="Eng ko'p ko'rilgan" description="Saytdagi lekalo sahifasi ochilishlari" flush>
          {loading ? (
            <div className={styles.cardLoading}>Yuklanmoqda...</div>
          ) : top.length === 0 ? (
            <EmptyState icon="eye" title="Hali ko'rishlar yo'q" compact />
          ) : (
            <ol className={styles.list}>
              {top.map((x, i) => {
                const age = refs.ageMap.get(x.ageCategoryId);
                const gender = age && refs.genderMap.get(age.genderId);
                return (
                  <li key={x.id}>
                    <Link to={`/products/${x.id}`} className={styles.listRow}>
                      <span className={styles.rank}>{i + 1}</span>
                      <Thumb src={mainImage(x)} size={36} />
                      <span className={styles.listMain}>
                        <strong>{uz(x.name)}</strong>
                        <span>
                          {gender ? uz(gender.name) : "—"} · {formatProductPrice(x.price)}
                        </span>
                      </span>
                      <span className={styles.views}>
                        <Icon name="eye" size={14} />
                        {formatNumber(x.viewsCount)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>

      <Card title="Oxirgi buyurtmalar" flush>
        {loading ? (
          <div className={styles.cardLoading}>Yuklanmoqda...</div>
        ) : recent.length === 0 ? (
          <EmptyState icon="inbox" title="Hali buyurtma yo'q" compact />
        ) : (
          <ul className={styles.list}>
            {recent.map((x) => (
              <li key={x.id}>
                <Link to={`/orders?open=${x.id}`} className={styles.listRow}>
                  <Thumb src={x.items[0]?.image ?? undefined} size={40} />
                  <span className={styles.listMain}>
                    <strong>
                      №{x.number} · {x.userName}
                    </strong>
                    <span>
                      {x.items.length} ta lekalo · {formatPrice(x.total)}
                    </span>
                  </span>
                  <span className={styles.recentMeta}>
                    <OrderStatusBadge status={x.status} />
                    <span className={styles.time}>{formatRelative(x.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.cardFooter}>
          <Link to="/orders">
            Hammasini ko'rish <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </Card>
    </div>
  );
}

function Stat({
  to,
  icon,
  label,
  value,
  valueText,
  sub,
}: {
  to?: string;
  icon: IconName;
  label: string;
  value?: number;
  valueText?: string;
  sub?: string | false;
}) {
  const shown = valueText ?? (value === undefined ? undefined : formatNumber(value));
  const body = (
    <>
      <span className={styles.statIcon}>
        <Icon name={icon} size={20} />
      </span>
      <span className={styles.statLabel}>{label}</span>
      <span className={`${styles.statValue} ${valueText ? styles.statValueText : ""}`}>
        {shown === undefined ? <span className={styles.statSkeleton} /> : shown}
      </span>
      <span className={styles.statSub}>{sub || " "}</span>
    </>
  );
  return to ? (
    <Link to={to} className={`${styles.stat} ${styles.statLink}`}>
      {body}
    </Link>
  ) : (
    <div className={styles.stat}>{body}</div>
  );
}

function IssueRow({ issue }: { issue: Issue }) {
  const [open, setOpen] = useState(false);
  const shown = issue.items.slice(0, 8);

  return (
    <li className={styles.issue}>
      <button type="button" className={styles.issueHead} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className={styles.issueIcon}>
          <Icon name={issue.icon} size={16} />
        </span>
        <span className={styles.issueText}>
          <strong>{issue.label}</strong>
          <span>{issue.hint}</span>
        </span>
        <span className={styles.issueCount}>{issue.items.length}</span>
        <Icon name="chevronDown" size={16} className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} />
      </button>
      {open && (
        <div className={styles.issueItems}>
          {shown.map((it) => (
            <Link key={it.id} to={it.to}>
              {it.name}
            </Link>
          ))}
          {issue.items.length > shown.length && (
            <span className={styles.more}>va yana {issue.items.length - shown.length} ta</span>
          )}
        </div>
      )}
    </li>
  );
}
