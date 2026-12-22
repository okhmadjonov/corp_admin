import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/api/products";
import { Alert } from "@/components/Alert/Alert";
import { StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Icon } from "@/components/Icon/Icon";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { Thumb } from "@/components/Thumb/Thumb";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import { mainImage } from "@/features/products/helpers";
import { useReferences } from "@/features/references/useReferences";
import { missingLangs, uz } from "@/i18n/text";
import { LANGS, LANG_LABELS } from "@/i18n/types";
import type { Product } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatAgeRange, formatNumber, formatProductPrice } from "@/utils/format";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import { useUrlParam } from "@/utils/useUrlParam";
import styles from "../_shared/List.module.scss";

export default function ProductsListPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useListState();
  const refs = useReferences();
  const [genderId, setGenderId] = useUrlParam("gender");
  const [typeId, setTypeId] = useUrlParam("type");
  const [price, setPrice] = useUrlParam<"free" | "paid">("price");
  const [status, setStatus] = useUrlParam<"active" | "inactive">("status");
  const [deleting, setDeleting] = useState<Product | null>(null);
  useDocumentTitle("Lekalolar");

  const filters = { q: list.q, page: list.page, size: list.size, genderId, typeId, price, status };
  const filtered = !!(list.q || genderId || typeId || price || status);

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["products", "list", filters],
    queryFn: () =>
      productsApi.list({
        page: list.page,
        size: list.size,
        q: list.q || undefined,
        genderId: genderId || undefined,
        clothingTypeId: typeId || undefined,
        price: price || undefined,
        status: status || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["references"] });
      toast.success(`"${deleting ? uz(deleting.name) : ""}" o'chirildi`);
      setDeleting(null);
      if (data && data.items.length === 1 && list.page > 0) list.setPage(list.page - 1);
    },
  });

  const clearFilters = () => {
    list.setSearch("");
    setGenderId("");
    setTypeId("");
    setPrice("");
    setStatus("");
  };

  const columns: Column<Product>[] = [
    {
      key: "image",
      header: "",
      width: "64px",
      mobile: "media",
      render: (r) => <Thumb src={mainImage(r)} size={44} />,
    },
    {
      key: "name",
      header: "Nomi",
      width: "30%",
      mobile: "title",
      render: (r) => (
        <div className={styles.name}>
          <strong>{uz(r.name)}</strong>
          <span>O'lcham: {r.sizeRange || "—"}</span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Kim uchun",
      render: (r) => {
        const age = refs.ageMap.get(r.ageCategoryId);
        const gender = age && refs.genderMap.get(age.genderId);
        return (
          <div className={styles.name}>
            <strong className={styles.nowrap}>{gender ? uz(gender.name) : "—"}</strong>
            <span className={styles.nowrap}>
              {age ? formatAgeRange(age.minAgeMonths, age.maxAgeMonths) : ""}
            </span>
          </div>
        );
      },
    },
    {
      key: "type",
      header: "Turi",
      hideOnTablet: true,
      render: (r) => <span className={styles.nowrap}>{uz(refs.typeMap.get(r.clothingTypeId)?.name)}</span>,
    },
    {
      key: "price",
      header: "Narx",
      align: "right",
      render: (r) => (
        <span className={`num ${styles.price} ${r.price === 0 ? styles.free : ""}`}>{formatProductPrice(r.price)}</span>
      ),
    },
    {
      key: "files",
      header: "Fayllar",
      hideOnTablet: true,
      render: (r) => (
        <span className={styles.files}>
          <span className={r.images.length === 0 ? styles.missing : undefined} title="Ochiq rasmlar">
            <Icon name="image" size={14} />
            {r.images.length}
          </span>
          <span className={r.files.length === 0 ? styles.missing : undefined} title="Yopiq fayllar (PDF)">
            <Icon name="lock" size={14} />
            {r.files.length}
          </span>
        </span>
      ),
    },
    {
      key: "langs",
      header: "Tillar",
      hideOnTablet: true,
      render: (r) => {
        const miss = new Set([...missingLangs(r.name), ...missingLangs(r.description)]);
        return (
          <span className={styles.langs}>
            {LANGS.map((l) => (
              <span key={l} className={miss.has(l) ? styles.off : undefined} title={LANG_LABELS[l].name}>
                {LANG_LABELS[l].short}
              </span>
            ))}
          </span>
        );
      },
    },
    {
      key: "views",
      header: "Ko'rishlar",
      align: "right",
      hideOnTablet: true,
      render: (r) => <span className="num">{formatNumber(r.viewsCount)}</span>,
    },
    {
      key: "status",
      header: "Holati",
      render: (r) => <StatusBadge active={r.isActive} />,
    },
    {
      key: "actions",
      header: "",
      width: "120px",
      align: "right",
      mobile: "actions",
      render: (r) => {
        const site = siteUrl(`/p/${r.slug}`);
        return (
          <RowActions
            actions={[
              {
                label: "Saytda ko'rish",
                icon: "external",
                hidden: !site || !r.isActive,
                onClick: () => window.open(site, "_blank", "noopener"),
              },
              { label: "Tahrirlash", icon: "edit", onClick: () => navigate(`/products/${r.id}`) },
              {
                label: "O'chirish",
                icon: "trash",
                danger: true,
                onClick: () => {
                  remove.reset();
                  setDeleting(r);
                },
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Lekalolar"
        count={data?.total}
        description="Sotiladigan va tekin lekalolar: 4 tilda nom, narx, ochiq rasmlar va yopiq PDF fayllar."
        actions={
          <Button icon="plus" onClick={() => navigate("/products/new")}>
            Yangi lekalo
          </Button>
        }
      />

      <Toolbar end={isFetching && !isLoading && <span className={styles.updating}>Yangilanmoqda...</span>}>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Nomi yoki slug..." busy={list.typing} />
        <select className={styles.filter} value={genderId} onChange={(e) => setGenderId(e.target.value)} aria-label="Jins">
          <option value="">Barcha jinslar</option>
          {refs.genders.map((g) => (
            <option key={g.id} value={g.id}>
              {uz(g.name)}
            </option>
          ))}
        </select>
        <select className={styles.filter} value={typeId} onChange={(e) => setTypeId(e.target.value)} aria-label="Kiyim turi">
          <option value="">Barcha turlar</option>
          {refs.types.map((t) => (
            <option key={t.id} value={t.id}>
              {uz(t.name)}
            </option>
          ))}
        </select>
        <select className={styles.filter} value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Narx">
          <option value="">Pullik va tekin</option>
          <option value="paid">Faqat pullik</option>
          <option value="free">Faqat tekin</option>
        </select>
        <select className={styles.filter} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Holati">
          <option value="">Barcha holatlar</option>
          <option value="active">Faol</option>
          <option value="inactive">Nofaol</option>
        </select>
      </Toolbar>

      {error && (
        <div className={styles.alert}>
          <Alert
            tone="danger"
            title="Ro'yxatni yuklab bo'lmadi"
            action={
              <Button size="sm" variant="secondary" icon="refresh" onClick={() => refetch()}>
                Qayta urinish
              </Button>
            }
          >
            {getErrorMessage(error)}
          </Alert>
        </div>
      )}

      <Table
        columns={columns}
        rows={data?.items}
        rowKey={(r) => r.id}
        loading={isLoading}
        fetching={isPlaceholderData}
        onRowClick={(r) => navigate(`/products/${r.id}`)}
        emptyIcon={filtered ? "search" : "scissors"}
        emptyText={filtered ? "Filtr bo'yicha hech narsa topilmadi" : "Hali lekalo qo'shilmagan"}
        emptyAction={
          filtered ? (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Filtrlarni tozalash
            </Button>
          ) : (
            <Button size="sm" icon="plus" onClick={() => navigate("/products/new")}>
              Birinchi lekaloni qo'shish
            </Button>
          )
        }
      />

      <Pagination
        page={list.page}
        hasNext={data ? (list.page + 1) * list.size < data.total : false}
        onChange={list.setPage}
        total={data?.total}
        pageSize={list.size}
        onPageSizeChange={list.setSize}
      />

      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>{deleting ? uz(deleting.name) : ""}</b> o'chirilsinmi?
          </>
        }
        note={
          deleting && deleting.purchasesCount > 0
            ? `Uni ${deleting.purchasesCount} kishi sotib olgan — ular faylni yuklab olishda davom etadi (soft delete). Saytda ko'rinmay qoladi.`
            : "Saytda ko'rinmay qoladi. Ma'lumotlar bazada saqlanadi (soft delete)."
        }
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
