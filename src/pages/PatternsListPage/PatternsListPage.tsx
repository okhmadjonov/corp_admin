import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { patternsApi } from "@/api/patterns";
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
import type { Pattern } from "@/types/patterns";
import { getErrorMessage } from "@/utils/errors";
import { formatDateTime, formatNumber, formatPrice, formatRelative } from "@/utils/format";
import { patternPreview } from "@/utils/images";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import styles from "@/pages/ClothesListPage/ClothesListPage.module.scss";

export default function PatternsListPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useListState();
  const [deleting, setDeleting] = useState<Pattern | null>(null);
  useDocumentTitle("Patternlar");

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["patterns", "list", { q: list.q, page: list.page, size: list.size }],
    queryFn: () =>
      patternsApi.list({ limit: list.size, offset: list.page * list.size, q: list.q || undefined }),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id: number) => patternsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patterns"] });
      qc.invalidateQueries({ queryKey: ["clothes"] }); // kiyimlardagi bog'lanishlar
      toast.success(`"${deleting?.name}" o'chirildi`);
      setDeleting(null);
      if (data && data.items.length === 1 && list.page > 0) list.setPage(list.page - 1);
    },
  });

  const columns: Column<Pattern>[] = [
    {
      key: "image",
      header: "",
      width: "64px",
      mobile: "media",
      render: (r) => <Thumb src={patternPreview(r)} size={44} />,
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
      render: (r) =>
        Number(r.price) === 0 ? (
          <span className={styles.muted}>Bepul</span>
        ) : (
          <span className={`num ${styles.nowrap}`}>{formatPrice(r.price)}</span>
        ),
    },
    {
      key: "files",
      header: "Fayllar",
      render: (r) => {
        const previews = r.files.filter((f) => f.kind === "preview").length;
        const pdfs = r.files.filter((f) => f.kind === "download").length;
        return (
          <span className={styles.files}>
            <span className={previews ? undefined : styles.missing} title={`${previews} ta preview rasm`}>
              <Icon name="image" size={14} /> {previews}
            </span>
            <span className={pdfs ? undefined : styles.missing} title={`${pdfs} ta PDF`}>
              <Icon name="file" size={14} /> {pdfs}
            </span>
          </span>
        );
      },
    },
    {
      key: "clothes",
      header: "Kiyimlar",
      align: "right",
      hideOnTablet: true,
      render: (r) => <span className="num">{r.clothes.length}</span>,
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
        const site = siteUrl(`/patterns/${r.slug}`);
        return (
          <RowActions
            actions={[
              {
                label: "Saytda ko'rish",
                icon: "external",
                hidden: !site || !r.is_active,
                onClick: () => window.open(site, "_blank", "noopener"),
              },
              { label: "Tahrirlash", icon: "edit", onClick: () => navigate(`/patterns/${r.id}`) },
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
        title="Patternlar"
        count={data?.total}
        description="Kiyim andozalari: preview rasmlar va yuklab olinadigan PDF fayllar."
        actions={
          <Button icon="plus" onClick={() => navigate("/patterns/new")}>
            Yangi pattern
          </Button>
        }
      />

      <Toolbar end={isFetching && !isLoading && <span className={styles.updating}>Yangilanmoqda...</span>}>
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
        onRowClick={(r) => navigate(`/patterns/${r.id}`)}
        emptyIcon={list.q ? "search" : "scissors"}
        emptyText={list.q ? `"${list.q}" bo'yicha hech narsa topilmadi` : "Hali pattern qo'shilmagan"}
        emptyAction={
          list.q ? (
            <Button variant="secondary" size="sm" onClick={() => list.setSearch("")}>
              Qidiruvni tozalash
            </Button>
          ) : (
            <Button size="sm" icon="plus" onClick={() => navigate("/patterns/new")}>
              Birinchi patternni qo'shish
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
        note="Uning barcha fayllari (rasm va PDF) ham o'chadi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
