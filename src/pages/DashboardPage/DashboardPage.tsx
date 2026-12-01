import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { categoriesApi } from "@/api/categories";
import { clothesApi } from "@/api/clothes";
import { patternsApi } from "@/api/patterns";
import { usersApi } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Thumb } from "@/components/Thumb/Thumb";
import { useAuth } from "@/features/auth/useAuth";
import type { Clothes } from "@/types/clothes";
import type { Pattern } from "@/types/patterns";
import { getErrorMessage } from "@/utils/errors";
import { formatLongDate, formatNumber, formatRelative } from "@/utils/format";
import { clothesMainImage, patternPreview } from "@/utils/images";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./DashboardPage.module.scss";

// tahlil uchun oxirgi 100 ta yozuv (backend limiti); ko'p bo'lsa — "oxirgi 100 tadan" deb yoziladi
const SAMPLE = 100;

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
  items: { id: number; name: string; to: string }[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isSuper = user?.role.name === "super_admin";
  const [recentTab, setRecentTab] = useState<"clothes" | "patterns">("clothes");
  useDocumentTitle("Bosh sahifa");

  const clothes = useQuery({
    queryKey: ["clothes", "list", { q: "", page: 0, size: SAMPLE }],
    queryFn: () => clothesApi.list({ limit: SAMPLE, offset: 0 }),
  });
  const patterns = useQuery({
    queryKey: ["patterns", "list", { q: "", page: 0, size: SAMPLE }],
    queryFn: () => patternsApi.list({ limit: SAMPLE, offset: 0 }),
  });
  const genders = useQuery({ queryKey: ["categories", "genders"], queryFn: () => categoriesApi.list("genders") });
  const seasons = useQuery({ queryKey: ["categories", "seasons"], queryFn: () => categoriesApi.list("seasons") });
  const tags = useQuery({ queryKey: ["categories", "tags"], queryFn: () => categoriesApi.list("tags") });
  const users = useQuery({
    queryKey: ["users", "count"],
    queryFn: () => usersApi.list({ limit: 1, offset: 0 }),
    enabled: isSuper,
  });

  const c = clothes.data?.items ?? [];
  const p = patterns.data?.items ?? [];
  const partial = (clothes.data?.total ?? 0) > SAMPLE || (patterns.data?.total ?? 0) > SAMPLE;

  const issues: Issue[] = [
    {
      key: "noImage",
      label: "Rasmsiz kiyimlar",
      hint: "Saytda bo'sh rasm ko'rinadi",
      icon: "image",
      items: c.filter((x) => x.images.length === 0).map(toClothesLink),
    },
    {
      key: "noVariant",
      label: "Variantsiz kiyimlar",
      hint: "Narx ko'rinmaydi",
      icon: "box",
      items: c.filter((x) => x.variants.length === 0).map(toClothesLink),
    },
    {
      key: "noStock",
      label: "Omborda qolmagan",
      hint: "Barcha variantlar soni 0",
      icon: "box",
      items: c
        .filter((x) => x.variants.length > 0 && x.variants.every((v) => v.stock_quantity === 0))
        .map(toClothesLink),
    },
    {
      key: "noPreview",
      label: "Preview rasmsiz patternlar",
      hint: "Kartochkada rasm chiqmaydi",
      icon: "image",
      items: p.filter((x) => !patternPreview(x)).map(toPatternLink),
    },
    {
      key: "noPdf",
      label: "PDF'siz patternlar",
      hint: "Yuklab olinadigan fayl yo'q",
      icon: "file",
      items: p.filter((x) => !x.files.some((f) => f.kind === "download")).map(toPatternLink),
    },
  ].filter((i) => i.items.length > 0) as Issue[];

  const top = [
    ...c.map((x) => ({ kind: "Kiyim", id: x.id, name: x.name, views: x.views_count, to: `/clothes/${x.id}`, img: clothesMainImage(x) })),
    ...p.map((x) => ({ kind: "Pattern", id: x.id, name: x.name, views: x.views_count, to: `/patterns/${x.id}`, img: patternPreview(x) })),
  ]
    .filter((x) => x.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  const loading = clothes.isLoading || patterns.isLoading;
  const error = clothes.error || patterns.error;
  const categoryCount = (genders.data?.length ?? 0) + (seasons.data?.length ?? 0) + (tags.data?.length ?? 0);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.date}>{formatLongDate()}</p>
          <h1 className={styles.title}>
            {greeting()}, {user?.full_name.split(" ")[0]}
          </h1>
          <p className={styles.subtitle}>Katalogning bugungi holati va bajarilishi kerak bo'lgan ishlar.</p>
        </div>
        <div className={styles.heroActions}>
          <Button variant="secondary" icon="scissors" onClick={() => navigate("/patterns/new")}>
            Yangi pattern
          </Button>
          <Button icon="plus" onClick={() => navigate("/clothes/new")}>
            Yangi kiyim
          </Button>
        </div>
      </header>

      {error && <Alert tone="danger">{getErrorMessage(error)}</Alert>}

      {/* ---------- ko'rsatkichlar ---------- */}
      <div className={styles.stats}>
        <Stat
          to="/clothes"
          icon="shirt"
          label="Kiyimlar"
          value={clothes.data?.total}
          sub={clothes.data && `${c.filter((x) => x.is_active).length} faol${partial ? "*" : ""}`}
        />
        <Stat
          to="/patterns"
          icon="scissors"
          label="Patternlar"
          value={patterns.data?.total}
          sub={patterns.data && `${p.filter((x) => x.is_active).length} faol${partial ? "*" : ""}`}
        />
        <Stat
          to="/categories"
          icon="tags"
          label="Kategoriyalar"
          value={genders.data && seasons.data && tags.data ? categoryCount : undefined}
          sub={tags.data && `${tags.data.length} teg`}
        />
        {isSuper ? (
          <Stat to="/users" icon="users" label="Foydalanuvchilar" value={users.data?.total} sub="barcha rollar" />
        ) : (
          <Stat
            icon="eye"
            label="Ko'rishlar"
            value={clothes.data && patterns.data ? [...c, ...p].reduce((s, x) => s + x.views_count, 0) : undefined}
            sub="kiyim va patternlar"
          />
        )}
      </div>

      <div className={styles.grid}>
        {/* ---------- e'tibor talab qiladi ---------- */}
        <Card
          title="E'tibor talab qiladi"
          description={partial ? "Oxirgi 100 ta yozuv tahlil qilindi" : "To'liq bo'lmagan mahsulotlar"}
          flush
        >
          {loading ? (
            <div className={styles.cardLoading}>Tekshirilmoqda...</div>
          ) : issues.length === 0 ? (
            <EmptyState icon="check" title="Hammasi joyida" text="Barcha mahsulotlarda rasm, variant va fayllar bor." compact />
          ) : (
            <ul className={styles.issues}>
              {issues.map((issue) => (
                <IssueRow key={issue.key} issue={issue} />
              ))}
            </ul>
          )}
        </Card>

        {/* ---------- eng ko'p ko'rilgan ---------- */}
        <Card title="Eng ko'p ko'rilgan" description="Saytdagi batafsil sahifa ochilishlari" flush>
          {loading ? (
            <div className={styles.cardLoading}>Yuklanmoqda...</div>
          ) : top.length === 0 ? (
            <EmptyState icon="eye" title="Hali ko'rishlar yo'q" compact />
          ) : (
            <ol className={styles.list}>
              {top.map((x, i) => (
                <li key={`${x.kind}${x.id}`}>
                  <Link to={x.to} className={styles.listRow}>
                    <span className={styles.rank}>{i + 1}</span>
                    <Thumb src={x.img} size={36} />
                    <span className={styles.listMain}>
                      <strong>{x.name}</strong>
                      <span>{x.kind}</span>
                    </span>
                    <span className={styles.views}>
                      <Icon name="eye" size={14} />
                      {formatNumber(x.views)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      {/* ---------- oxirgi qo'shilganlar ---------- */}
      <Card
        title="Oxirgi qo'shilganlar"
        actions={
          <div className={styles.segment} role="tablist">
            {(["clothes", "patterns"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={recentTab === k}
                className={recentTab === k ? styles.segOn : undefined}
                onClick={() => setRecentTab(k)}
              >
                {k === "clothes" ? "Kiyimlar" : "Patternlar"}
              </button>
            ))}
          </div>
        }
        flush
      >
        {loading ? (
          <div className={styles.cardLoading}>Yuklanmoqda...</div>
        ) : (
          <RecentList
            rows={recentTab === "clothes" ? c.slice(0, 6) : p.slice(0, 6)}
            kind={recentTab}
          />
        )}
        <div className={styles.cardFooter}>
          <Link to={recentTab === "clothes" ? "/clothes" : "/patterns"}>
            Hammasini ko'rish <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </Card>
    </div>
  );
}

function toClothesLink(x: Clothes) {
  return { id: x.id, name: x.name, to: `/clothes/${x.id}` };
}

function toPatternLink(x: Pattern) {
  return { id: x.id, name: x.name, to: `/patterns/${x.id}` };
}

function Stat({
  to,
  icon,
  label,
  value,
  sub,
}: {
  to?: string;
  icon: IconName;
  label: string;
  value?: number;
  sub?: string | false;
}) {
  const body = (
    <>
      <span className={styles.statIcon}>
        <Icon name={icon} size={20} />
      </span>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>
        {value === undefined ? <span className={styles.statSkeleton} /> : formatNumber(value)}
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

function RecentList({ rows, kind }: { rows: (Clothes | Pattern)[]; kind: "clothes" | "patterns" }) {
  if (rows.length === 0) {
    return <EmptyState icon="inbox" title={kind === "clothes" ? "Hali kiyim yo'q" : "Hali pattern yo'q"} compact />;
  }
  return (
    <ul className={styles.list}>
      {rows.map((x) => {
        const img = kind === "clothes" ? clothesMainImage(x as Clothes) : patternPreview(x as Pattern);
        return (
          <li key={x.id}>
            <Link to={`/${kind}/${x.id}`} className={styles.listRow}>
              <Thumb src={img} size={40} />
              <span className={styles.listMain}>
                <strong>{x.name}</strong>
                <span>
                  {x.gender.name} · {x.season.name}
                </span>
              </span>
              <span className={styles.recentMeta}>
                <StatusBadge active={x.is_active} />
                <span className={styles.time}>{formatRelative(x.created_at)}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
