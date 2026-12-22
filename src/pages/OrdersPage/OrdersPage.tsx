import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ordersApi } from "@/api/orders";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { Thumb } from "@/components/Thumb/Thumb";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import { OrderStatusBadge } from "@/features/orders/StatusBadges";
import { ORDER_STATUS } from "@/features/orders/status";
import type { Order, OrderStatus } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatDateTime, formatPhone, formatPrice, formatRelative } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import { useUrlParam } from "@/utils/useUrlParam";
import list from "../_shared/List.module.scss";
import tabs from "../_shared/Tabs.module.scss";
import styles from "./OrdersPage.module.scss";

const STATUSES: OrderStatus[] = ["Pending", "Paid", "Cancelled"];

export default function OrdersPage() {
  const listState = useListState();
  const [statusParam, setStatus] = useUrlParam<OrderStatus>("status");
  const status = STATUSES.includes(statusParam as OrderStatus) ? statusParam : "";
  const [params, setParams] = useSearchParams();
  const openId = params.get("open");
  useDocumentTitle("Buyurtmalar");

  const setOpen = (id: string | null) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (id) p.set("open", id);
        else p.delete("open");
        return p;
      },
      { replace: true },
    );

  const counts = useQuery({ queryKey: ["orders", "counts"], queryFn: ordersApi.counts });
  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["orders", "list", { q: listState.q, status, page: listState.page, size: listState.size }],
    queryFn: () =>
      ordersApi.list({
        page: listState.page,
        size: listState.size,
        q: listState.q || undefined,
        status: status || undefined,
      }),
    placeholderData: keepPreviousData,
  });
  const all = useQuery({ queryKey: ["orders", "all"], queryFn: ordersApi.all, enabled: !!openId });
  const opened = openId ? (data?.items.find((o) => o.id === openId) ?? all.data?.find((o) => o.id === openId)) : undefined;

  const columns: Column<Order>[] = [
    {
      key: "number",
      header: "№",
      width: "80px",
      render: (r) => <strong className="num">#{r.number}</strong>,
    },
    {
      key: "customer",
      header: "Xaridor",
      mobile: "title",
      render: (r) => (
        <div className={list.user}>
          <strong>{r.userName}</strong>
          <span>{formatPhone(r.userPhone)}</span>
        </div>
      ),
    },
    {
      key: "items",
      header: "Lekalolar",
      render: (r) => (
        <span className={styles.thumbs}>
          {r.items.slice(0, 3).map((it) => (
            <Thumb key={it.productId} src={it.image ?? undefined} size={30} />
          ))}
          {r.items.length} ta
        </span>
      ),
    },
    {
      key: "total",
      header: "Summa",
      align: "right",
      render: (r) => <span className={`num ${list.price}`}>{formatPrice(r.total)}</span>,
    },
    { key: "status", header: "Holati", render: (r) => <OrderStatusBadge status={r.status} /> },
    {
      key: "created",
      header: "Sana",
      hideOnTablet: true,
      render: (r) => (
        <span className={`${list.muted} ${list.nowrap}`} title={formatDateTime(r.createdAt)}>
          {formatRelative(r.createdAt)}
        </span>
      ),
    },
  ];

  const tabList: { key: OrderStatus | ""; label: string; count?: number }[] = [
    { key: "", label: "Barchasi", count: counts.data?.all },
    ...STATUSES.map((s) => ({ key: s, label: ORDER_STATUS[s].label, count: counts.data?.[s] })),
  ];

  return (
    <div>
      <PageHeader
        title="Buyurtmalar"
        count={counts.data?.all}
        description="Savatchadan yaratilgan buyurtmalar. Payme/Click ulanguncha to'lovni shu yerda qo'lda tasdiqlaysiz."
      />

      <div className={tabs.tabs} role="tablist">
        {tabList.map((t) => (
          <button
            key={t.key || "all"}
            type="button"
            role="tab"
            aria-selected={status === t.key}
            className={status === t.key ? `${tabs.tab} ${tabs.active}` : tabs.tab}
            onClick={() => setStatus(t.key)}
          >
            {t.label}
            {t.count !== undefined && <span className={tabs.count}>{t.count}</span>}
          </button>
        ))}
      </div>

      <Toolbar end={isFetching && !isLoading && <span className={list.updating}>Yangilanmoqda...</span>}>
        <SearchInput
          value={listState.search}
          onChange={listState.setSearch}
          placeholder="Raqam, ism yoki telefon..."
          busy={listState.typing}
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
        onRowClick={(r) => setOpen(r.id)}
        emptyIcon={listState.q ? "search" : "receipt"}
        emptyText={listState.q || status ? "Buyurtma topilmadi" : "Hali buyurtma yo'q"}
      />

      <Pagination
        page={listState.page}
        hasNext={data ? (listState.page + 1) * listState.size < data.total : false}
        onChange={listState.setPage}
        total={data?.total}
        pageSize={listState.size}
        onPageSizeChange={listState.setSize}
      />

      {opened && <OrderModal key={opened.id} order={opened} onClose={() => setOpen(null)} />}
    </div>
  );
}

function OrderModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [confirm, setConfirm] = useState<"paid" | "cancel" | null>(null);

  const action = useMutation({
    mutationFn: (kind: "paid" | "cancel") => (kind === "paid" ? ordersApi.markPaid(order.id) : ordersApi.cancel(order.id)),
    onSuccess: (o) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["purchases"] });
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success(
        o.status === "Paid" ? `#${o.number} to'langan deb belgilandi — xaridor fayllarni yuklab oladi` : `#${o.number} bekor qilindi`,
      );
      setConfirm(null);
    },
  });

  return (
    <Modal open title={`Buyurtma #${order.number}`} description={<OrderStatusBadge status={order.status} />} onClose={onClose}>
      <div className="form-stack">
        <dl className={styles.meta}>
          <div>
            <dt>Xaridor</dt>
            <dd>{order.userName}</dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              <a href={`tel:+${order.userPhone}`}>{formatPhone(order.userPhone)}</a>
            </dd>
          </div>
          <div>
            <dt>Yaratilgan</dt>
            <dd>{formatDateTime(order.createdAt)}</dd>
          </div>
          <div>
            <dt>To'langan</dt>
            <dd>{order.paidAt ? formatDateTime(order.paidAt) : "—"}</dd>
          </div>
        </dl>

        <ul className={styles.items}>
          {order.items.map((it) => (
            <li key={it.productId}>
              <Thumb src={it.image ?? undefined} size={44} />
              <Link to={`/products/${it.productId}`}>{it.productName}</Link>
              <span className="num">{formatPrice(it.price)}</span>
            </li>
          ))}
        </ul>

        <div className={styles.total}>
          <span>Jami</span>
          <strong className="num">{formatPrice(order.total)}</strong>
        </div>

        {action.error && <Alert tone="danger">{getErrorMessage(action.error)}</Alert>}

        {order.status === "Pending" ? (
          <>
            <Alert tone="info">
              Payme/Click ulanganda bu holat avtomatik o'zgaradi. Hozircha to'lov kelganini tekshirib, qo'lda tasdiqlang.
            </Alert>
            <div className={styles.actions}>
              <Button variant="dangerGhost" icon="x" onClick={() => setConfirm("cancel")}>
                Bekor qilish
              </Button>
              <Button icon="check" onClick={() => setConfirm("paid")}>
                To'landi deb belgilash
              </Button>
            </div>
          </>
        ) : (
          <div className={styles.actions}>
            <Button variant="secondary" onClick={onClose}>
              Yopish
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirm !== null}
        message={
          confirm === "paid" ? (
            <>
              <b>#{order.number}</b> to'langan deb belgilansinmi?
            </>
          ) : (
            <>
              <b>#{order.number}</b> bekor qilinsinmi?
            </>
          )
        }
        note={
          confirm === "paid"
            ? `${order.userName} ${order.items.length} ta lekaloni yuklab olish huquqini oladi.`
            : "Buyurtma qayta tiklanmaydi — xaridor yangisini yaratishi kerak bo'ladi."
        }
        title={confirm === "paid" ? "To'lovni tasdiqlang" : "Bekor qilishni tasdiqlang"}
        confirmLabel={confirm === "paid" ? "Ha, to'landi" : "Ha, bekor qilish"}
        tone={confirm === "paid" ? "primary" : "danger"}
        pending={action.isPending}
        onConfirm={() => confirm && action.mutate(confirm)}
        onClose={() => setConfirm(null)}
      />
    </Modal>
  );
}
