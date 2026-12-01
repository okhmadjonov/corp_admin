import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clothesApi } from "@/api/clothes";
import { Alert } from "@/components/Alert/Alert";
import { Badge, StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { Thumb } from "@/components/Thumb/Thumb";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import type { Clothes } from "@/types/clothes";
import { getErrorMessage } from "@/utils/errors";
import { formatNumber, formatPriceRange, formatRelative, formatDateTime } from "@/utils/format";
import { clothesMainImage } from "@/utils/images";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import styles from "./ClothesListPage.module.scss";

export default function ClothesListPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useListState();
  const [deleting, setDeleting] = useState<Clothes | null>(null);
  useDocumentTitle("Kiyimlar");

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["clothes", "list", { q: list.q, page: list.page, size: list.size }],
    queryFn: () =>
      clothesApi.list({ limit: list.size, offset: list.page * list.size, q: list.q || undefined }),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id: number) => clothesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clothes"] });
      toast.success(`"${deleting?.name}" o'chirildi`);
      setDeleting(null);
      // oxirgi sahifadagi yagona yozuv o'chsa — oldingi sahifaga
      if (data && data.items.length === 1 && list.page > 0) list.setPage(list.page - 1);
    },
  });

  const columns: Column<Clothes>[] = [
    {
      key: "image",
      header: "",
      width: "64px",
      mobile: "media",
      render: (r) => <Thumb src={clothesMainImage(r)} size={44} />,
    },
    {
      key: "name",
      header: "Nomi",
      mobile: "title",
      render: (r) => (
        <div className={styles.name}>
          <strong>{r.name}</strong>
          <span>{[r.brand, r.material].filter(Boolean).join(" · ") || r.slug}</span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Jins / fasl",
      render: (r) => (
        <span className={styles.nowrap}>
          {r.gender.name} · {r.season.name}
        </span>
      ),
    },
    {
      key: "price",
      header: "Narx",
      align: "right",
      render: (r) => {
        const range = formatPriceRange(r.variants.map((v) => v.price));
        return range ? <span className="num">{range}</span> : <Badge tone="warning">Variant yo'q</Badge>;
      },
    },
    {
      key: "stock",
      header: "Omborda",
      align: "right",
      hideOnTablet: true,
      render: (r) => {
        if (r.variants.length === 0) return <span className={styles.muted}>—</span>;
        const stock = r.variants.reduce((s, v) => s + v.stock_quantity, 0);
        return stock === 0 ? (
          <Badge tone="danger">Tugagan</Badge>
        ) : (
          <span className={`num ${styles.nowrap}`} title={`${r.variants.length} ta variant`}>
            {formatNumber(stock)} dona
          </span>
        );
      },
    },
    {
      key: "views",
      header: "Ko'rishlar",
      align: "right",
      hideOnTablet: true,
      render: (r) => <span className="num">{formatNumber(r.views_count)}</span>,
    },
    {
      key: "status",
      header: "Holati",
      render: (r) => <StatusBadge active={r.is_active} />,
    },
    {
      key: "created",
      header: "Qo'shilgan",
      hideOnTablet: true,
      render: (r) => (
        <span className={`${styles.muted} ${styles.nowrap}`} title={formatDateTime(r.created_at)}>
          {formatRelative(r.created_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      width: "120px",
      align: "right",
      mobile: "actions",
      render: (r) => {
        const site = siteUrl(`/clothes/${r.slug}`);
        return (
          <RowActions
            actions={[
              {
                label: "Saytda ko'rish",
                icon: "external",
                hidden: !site || !r.is_active,
                onClick: () => window.open(site, "_blank", "noopener"),
              },
              { label: "Tahrirlash", icon: "edit", onClick: () => navigate(`/clothes/${r.id}`) },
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
        title="Kiyimlar"
        count={data?.total}
        description="Saytdagi tayyor kiyimlar: rasmlar, o'lcham va rang variantlari."
        actions={
          <Button icon="plus" onClick={() => navigate("/clothes/new")}>
            Yangi kiyim
          </Button>
        }
      />

      <Toolbar
        end={
          isFetching &&
          !isLoading && (
            <span className={styles.updating}>Yangilanmoqda...</span>
          )
        }
      >
        <SearchInput
          value={list.search}
          onChange={list.setSearch}
          placeholder="Nomi bo'yicha qidirish..."
          busy={list.typing}
        />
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
        onRowClick={(r) => navigate(`/clothes/${r.id}`)}
        emptyIcon={list.q ? "search" : "shirt"}
        emptyText={list.q ? `"${list.q}" bo'yicha hech narsa topilmadi` : "Hali kiyim qo'shilmagan"}
        emptyAction={
          list.q ? (
            <Button variant="secondary" size="sm" onClick={() => list.setSearch("")}>
              Qidiruvni tozalash
            </Button>
          ) : (
            <Button size="sm" icon="plus" onClick={() => navigate("/clothes/new")}>
              Birinchi kiyimni qo'shish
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
            <b>{deleting?.name}</b> o'chirilsinmi?
          </>
        }
        note="Uning barcha rasmlari va variantlari ham o'chadi. Saytda ko'rinmay qoladi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
