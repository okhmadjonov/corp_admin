import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { downloadsApi } from "@/api/downloads";
import { Alert } from "@/components/Alert/Alert";
import { Badge, type BadgeTone } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { Thumb } from "@/components/Thumb/Thumb";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import type { DownloadRequest, DownloadStatus } from "@/types/downloads";
import { getErrorMessage } from "@/utils/errors";
import { formatDateTime, formatRelative } from "@/utils/format";
import { mediaUrl } from "@/utils/media";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import list from "@/pages/ClothesListPage/ClothesListPage.module.scss";
import styles from "./DownloadRequestsPage.module.scss";

const STATUS: Record<DownloadStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Kutilmoqda", tone: "warning" },
  approved: { label: "Ruxsat berilgan", tone: "success" },
  rejected: { label: "Rad etilgan", tone: "danger" },
};

const TABS: { value: DownloadStatus | null; label: string }[] = [
  { value: "pending", label: "Kutilmoqda" },
  { value: "approved", label: "Ruxsat berilgan" },
  { value: "rejected", label: "Rad etilgan" },
  { value: null, label: "Hammasi" },
];

/** Pattern fayllarini yuklab olish so'rovlari: ruxsat berish / rad etish */
export default function DownloadRequestsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const state = useListState();
  const [params, setParams] = useSearchParams();
  useDocumentTitle("Yuklab olish so'rovlari");

  // ?status=all -> hammasi; parametr yo'q -> kutilayotganlar (eng kerakli ro'yxat)
  const statusParam = params.get("status");
  const status: DownloadStatus | null =
    statusParam === "all" ? null : statusParam && statusParam in STATUS ? (statusParam as DownloadStatus) : "pending";

  const setStatus = (value: DownloadStatus | null) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        p.delete("page");
        if (value === "pending") p.delete("status");
        else p.set("status", value ?? "all");
        return p;
      },
      { replace: true },
    );

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["downloads", "list", { status, q: state.q, page: state.page, size: state.size }],
    queryFn: () =>
      downloadsApi.list({
        status: status ?? undefined,
        q: state.q || undefined,
        limit: state.size,
        offset: state.page * state.size,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  const decide = useMutation({
    mutationFn: ({ id, value }: { id: number; value: "approved" | "rejected" }) => downloadsApi.decide(id, value),
    onSuccess: (item) => {
      qc.invalidateQueries({ queryKey: ["downloads"] });
      if (item.status === "approved") toast.success(`${item.user.full_name}: ruxsat berildi`);
      else toast.success(`${item.user.full_name}: rad etildi`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const busy = (id: number, value: "approved" | "rejected") =>
    decide.isPending && decide.variables?.id === id && decide.variables.value === value;

  const columns: Column<DownloadRequest>[] = [
    {
      key: "image",
      header: "",
      width: "64px",
      mobile: "media",
      render: (r) => <Thumb src={mediaUrl(r.pattern.preview_thumb)} size={44} />,
    },
    {
      key: "pattern",
      header: "Pattern",
      mobile: "title",
      render: (r) => (
        <div className={list.name}>
          <strong>{r.pattern.name}</strong>
          <span>
            {r.user.full_name} · @{r.user.login}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Holati",
      render: (r) => (
        <Badge tone={STATUS[r.status].tone} dot>
          {STATUS[r.status].label}
        </Badge>
      ),
    },
    {
      key: "created",
      header: "So'ralgan",
      hideOnTablet: true,
      render: (r) => (
        <span className={`${list.muted} ${list.nowrap}`} title={formatDateTime(r.created_at)}>
          {formatRelative(r.created_at)}
        </span>
      ),
    },
    {
      key: "decided",
      header: "Kim hal qildi",
      hideOnTablet: true,
      render: (r) =>
        r.decided_by && r.decided_at ? (
          <span className={list.muted} title={formatDateTime(r.decided_at)}>
            {r.decided_by.full_name}, {formatRelative(r.decided_at)}
          </span>
        ) : (
          <span className={list.muted}>—</span>
        ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <div className={styles.actions}>
          {r.status !== "approved" && (
            <Button
              size="sm"
              icon="check"
              loading={busy(r.id, "approved")}
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: r.id, value: "approved" })}
            >
              Ruxsat berish
            </Button>
          )}
          {r.status !== "rejected" && (
            <Button
              size="sm"
              variant={r.status === "approved" ? "dangerGhost" : "secondary"}
              icon="x"
              loading={busy(r.id, "rejected")}
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: r.id, value: "rejected" })}
            >
              {r.status === "approved" ? "Ruxsatni bekor qilish" : "Rad etish"}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Yuklab olish so'rovlari"
        count={data?.total}
        description="Foydalanuvchilar pattern faylini yuklab olish uchun ruxsat so'raydi. Ruxsat shu pattern uchun doimiy beriladi."
      />

      <div className={styles.tabs} role="tablist" aria-label="Holat bo'yicha">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={status === t.value}
            className={status === t.value ? `${styles.tab} ${styles.tabOn}` : styles.tab}
            onClick={() => setStatus(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Toolbar end={isFetching && !isLoading && <span className={list.updating}>Yangilanmoqda...</span>}>
        <SearchInput
          value={state.search}
          onChange={state.setSearch}
          placeholder="Login, ism yoki pattern nomi..."
          busy={state.typing}
        />
      </Toolbar>

      {error && (
        <div className={list.alert}>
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
        emptyIcon={state.q ? "search" : "inbox"}
        emptyText={
          state.q
            ? `"${state.q}" bo'yicha hech narsa topilmadi`
            : status === "pending"
              ? "Javob kutayotgan so'rov yo'q"
              : "So'rovlar yo'q"
        }
      />

      <Pagination
        page={state.page}
        hasNext={data ? (state.page + 1) * state.size < data.total : false}
        onChange={state.setPage}
        total={data?.total}
        pageSize={state.size}
        onPageSizeChange={state.setSize}
      />
    </div>
  );
}
