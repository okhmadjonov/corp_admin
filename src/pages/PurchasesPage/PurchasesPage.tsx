import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/api/products";
import { purchasesApi } from "@/api/purchases";
import { usersApi } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Field } from "@/components/Field/Field";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { Thumb } from "@/components/Thumb/Thumb";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import { PurchaseSourceBadge } from "@/features/orders/StatusBadges";
import { PURCHASE_SOURCE } from "@/features/orders/status";
import { uz } from "@/i18n/text";
import type { Purchase, PurchaseSource } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatDateTime, formatPhone, formatProductPrice, formatRelative } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import { useUrlParam } from "@/utils/useUrlParam";
import list from "../_shared/List.module.scss";

const SOURCES: PurchaseSource[] = ["Order", "Free", "AdminGrant"];

export default function PurchasesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const listState = useListState();
  const [sourceParam, setSource] = useUrlParam<PurchaseSource>("source");
  const source = SOURCES.includes(sourceParam as PurchaseSource) ? sourceParam : "";
  const [params, setParams] = useSearchParams();
  const granting = params.get("grant") === "1";
  const [revoking, setRevoking] = useState<Purchase | null>(null);
  useDocumentTitle("Xaridlar");

  const setGranting = (v: boolean) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (v) p.set("grant", "1");
        else p.delete("grant");
        return p;
      },
      { replace: true },
    );

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["purchases", "list", { q: listState.q, source, page: listState.page, size: listState.size }],
    queryFn: () =>
      purchasesApi.list({
        page: listState.page,
        size: listState.size,
        q: listState.q || undefined,
        source: source || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const revoke = useMutation({
    mutationFn: (id: string) => purchasesApi.revoke(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchases"] });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success("Huquq olib tashlandi");
      setRevoking(null);
    },
  });

  const columns: Column<Purchase>[] = [
    {
      key: "image",
      header: "",
      width: "56px",
      mobile: "media",
      render: (r) => <Thumb src={r.productImage ?? undefined} size={40} />,
    },
    {
      key: "product",
      header: "Lekalo",
      mobile: "title",
      render: (r) => (
        <Link to={`/products/${r.productId}`} className={list.name} onClick={(e) => e.stopPropagation()}>
          <strong>{r.productName}</strong>
        </Link>
      ),
    },
    {
      key: "user",
      header: "Xaridor",
      render: (r) => (
        <div className={list.user}>
          <strong>{r.userName}</strong>
          <span>{formatPhone(r.userPhone)}</span>
        </div>
      ),
    },
    {
      key: "source",
      header: "Manba",
      render: (r) => (
        <span className={list.nowrap}>
          <PurchaseSourceBadge source={r.source} />
          {r.orderNumber && <span className={list.muted}> #{r.orderNumber}</span>}
        </span>
      ),
    },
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
    {
      key: "actions",
      header: "",
      width: "60px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            {
              label: "Huquqni olib tashlash",
              icon: "trash",
              danger: true,
              disabled: r.source !== "AdminGrant",
              reason: "Faqat admin bergan huquqni olib tashlash mumkin",
              onClick: () => {
                revoke.reset();
                setRevoking(r);
              },
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Xaridlar"
        count={data?.total}
        description="Kim qaysi lekaloni yuklab olish huquqiga ega: to'langan buyurtma, tekin lekalo yoki admin sovg'asi."
        actions={
          <Button icon="gift" onClick={() => setGranting(true)}>
            Lekalo sovg'a qilish
          </Button>
        }
      />

      <Toolbar end={isFetching && !isLoading && <span className={list.updating}>Yangilanmoqda...</span>}>
        <SearchInput
          value={listState.search}
          onChange={listState.setSearch}
          placeholder="Xaridor, telefon yoki lekalo..."
          busy={listState.typing}
        />
        <select className={list.filter} value={source} onChange={(e) => setSource(e.target.value)} aria-label="Manba">
          <option value="">Barcha manbalar</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {PURCHASE_SOURCE[s].label}
            </option>
          ))}
        </select>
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
        emptyIcon={listState.q ? "search" : "gift"}
        emptyText={listState.q || source ? "Hech narsa topilmadi" : "Hali xarid yo'q"}
      />

      <Pagination
        page={listState.page}
        hasNext={data ? (listState.page + 1) * listState.size < data.total : false}
        onChange={listState.setPage}
        total={data?.total}
        pageSize={listState.size}
        onPageSizeChange={listState.setSize}
      />

      {granting && <GrantModal onClose={() => setGranting(false)} />}

      <ConfirmDialog
        open={revoking !== null}
        title="Huquqni olib tashlash"
        message={
          <>
            <b>{revoking?.userName}</b> endi <b>{revoking?.productName}</b> ni yuklab ololmaydi. Davom etilsinmi?
          </>
        }
        confirmLabel="Olib tashlash"
        pending={revoke.isPending}
        error={revoke.error ? getErrorMessage(revoke.error) : undefined}
        onConfirm={() => revoking && revoke.mutate(revoking.id)}
        onClose={() => setRevoking(null)}
      />
    </div>
  );
}

function GrantModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const customers = useQuery({ queryKey: ["users", "customers"], queryFn: usersApi.customers });
  const products = useQuery({ queryKey: ["products", "all"], queryFn: productsApi.all });
  const [userId, setUserId] = useState("");
  const [productId, setProductId] = useState("");
  const [error, setError] = useState("");

  const grant = useMutation({
    mutationFn: () => purchasesApi.grant(userId, productId),
    onSuccess: (p) => {
      qc.invalidateQueries({ queryKey: ["purchases"] });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success(`${p.userName} endi "${p.productName}" ni yuklab oladi`);
      onClose();
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!userId || !productId) return setError("Xaridor va lekaloni tanlang");
    setError("");
    grant.mutate();
  };

  const paid = (products.data ?? []).filter((p) => p.price > 0 && p.isActive);

  return (
    <Modal
      open
      title="Lekalo sovg'a qilish"
      description="Xaridorga to'lovsiz yuklab olish huquqi beriladi (manba: Admin sovg'asi). Masalan, to'lov boshqa yo'l bilan kelganda."
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={onSubmit} noValidate>
        {(error || grant.error) && <Alert tone="danger">{error || getErrorMessage(grant.error)}</Alert>}
        <Field label="Xaridor" required>
          <select value={userId} onChange={(e) => setUserId(e.target.value)} disabled={customers.isLoading} autoFocus>
            <option value="">{customers.isLoading ? "Yuklanmoqda..." : "Tanlang"}</option>
            {customers.data
              ?.filter((u) => u.isActive)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} — {formatPhone(u.phoneNumber)}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Lekalo" required hint="Faqat faol pullik lekalolar (tekinlari hammaga ochiq)">
          <select value={productId} onChange={(e) => setProductId(e.target.value)} disabled={products.isLoading}>
            <option value="">{products.isLoading ? "Yuklanmoqda..." : "Tanlang"}</option>
            {paid.map((p) => (
              <option key={p.id} value={p.id}>
                {uz(p.name)} — {formatProductPrice(p.price)}
              </option>
            ))}
          </select>
        </Field>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button type="submit" icon="gift" loading={grant.isPending}>
            Sovg'a qilish
          </Button>
        </div>
      </form>
    </Modal>
  );
}
