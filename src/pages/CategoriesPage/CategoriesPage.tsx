import { useSearchParams } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { categoriesApi, type CategoryKind } from "@/api/categories";
import type { IconName } from "@/components/Icon/Icon";
import { Icon } from "@/components/Icon/Icon";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { CategoryTab } from "@/features/categories/CategoryTab";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./CategoriesPage.module.scss";

interface TabDef {
  kind: CategoryKind;
  label: string;
  single: string;
  description: string;
  icon: IconName;
  showSlug?: boolean;
}

const TABS: TabDef[] = [
  {
    kind: "genders",
    label: "Jins / yosh",
    single: "jins / yosh",
    description: "Saytdagi asosiy bo'limlar: Ayollar, Erkaklar, Bolalar.",
    icon: "users",
  },
  {
    kind: "seasons",
    label: "Fasllar",
    single: "fasl",
    description: "Kiyim va patternlar qaysi faslga mo'ljallangan.",
    icon: "sun",
  },
  {
    kind: "tags",
    label: "Teglar",
    single: "teg",
    description: "Qo'shimcha belgilar (masalan: klassik, sport). Slug saytdagi filtr manzilida ishlatiladi.",
    icon: "tags",
    showSlug: true,
  },
];

export default function CategoriesPage() {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.kind === params.get("tab")) ?? TABS[0];
  useDocumentTitle(`Kategoriyalar · ${active.label}`);

  // tablardagi sonlar (ma'lumot keshda — tab almashganda qayta so'ralmaydi)
  const counts = useQueries({
    queries: TABS.map((t) => ({
      queryKey: ["categories", t.kind],
      queryFn: () => categoriesApi.list(t.kind),
    })),
  });

  return (
    <div>
      <PageHeader
        title="Kategoriyalar"
        description="Kiyim va patternlarni guruhlash uchun ma'lumotnomalar."
      />

      <div className={styles.tabs} role="tablist" aria-label="Kategoriya turlari">
        {TABS.map((tab, i) => {
          const selected = tab.kind === active.kind;
          return (
            <button
              key={tab.kind}
              type="button"
              role="tab"
              aria-selected={selected}
              className={selected ? `${styles.tab} ${styles.active}` : styles.tab}
              onClick={() => setParams(i === 0 ? {} : { tab: tab.kind }, { replace: true })}
            >
              <Icon name={tab.icon} size={16} />
              {tab.label}
              {counts[i].data && <span className={styles.count}>{counts[i].data.length}</span>}
            </button>
          );
        })}
      </div>

      <CategoryTab
        key={active.kind}
        kind={active.kind}
        title={active.label}
        single={active.single}
        description={active.description}
        showSlug={active.showSlug}
      />
    </div>
  );
}
