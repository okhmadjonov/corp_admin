import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi, type UserUpdateInput } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge, type BadgeTone } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import { useAuth } from "@/features/auth/useAuth";
import { UserForm } from "@/features/users/UserForm";
import type { RoleName, User } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatDate, formatDateTime, formatPhone } from "@/utils/format";
import { ROLE_LABELS, ROLE_NAMES } from "@/utils/roles";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import { useUrlParam } from "@/utils/useUrlParam";
import styles from "./UsersPage.module.scss";

const ROLE_TONES: Record<RoleName, BadgeTone> = {
  SuperAdmin: "violet",
  Operator: "primary",
  Customer: "neutral",
};

export default function UsersPage() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useListState();
  const [roleParam, setRole] = useUrlParam<RoleName>("role");
  const role = ROLE_NAMES.includes(roleParam as RoleName) ? roleParam : "";
  const [editing, setEditing] = useState<User | "new" | null>(null);
  useDocumentTitle("Foydalanuvchilar");

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["users", "list", { q: list.q, role, page: list.page, size: list.size }],
    queryFn: () => usersApi.list({ page: list.page, size: list.size, q: list.q || undefined, role: role || undefined }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["users"] });

  const create = useMutation({
    mutationFn: usersApi.create,
    onSuccess: (u) => {
      refresh();
      toast.success(`${u.fullName} qo'shildi`);
      setEditing(null);
    },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UserUpdateInput }) => usersApi.update(id, data, me?.id ?? ""),
    onSuccess: (u) => {
      refresh();
      toast.success(`${u.fullName} saqlandi`);
      setEditing(null);
    },
    onError: (err) => {
      if (editing === null) toast.error(getErrorMessage(err));
    },
  });

  const toggleBlock = (u: User) =>
    update.mutate({ id: u.id, data: { fullName: u.fullName, role: u.role, isActive: !u.isActive } });

  const openForm = (value: User | "new") => {
    create.reset();
    update.reset();
    setEditing(value);
  };

  const columns: Column<User>[] = [
    {
      key: "user",
      header: "Foydalanuvchi",
      mobile: "title",
      render: (r) => (
        <div className={styles.user}>
          <Avatar name={r.fullName} size={34} />
          <div className={styles.userText}>
            <strong>
              {r.fullName}
              {r.id === me?.id && <span className={styles.me}>Siz</span>}
            </strong>
            <span>{formatPhone(r.phoneNumber)}</span>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Rol",
      render: (r) => <Badge tone={ROLE_TONES[r.role]}>{ROLE_LABELS[r.role]}</Badge>,
    },
    {
      key: "activity",
      header: "Xaridlar",
      align: "right",
      hideOnTablet: true,
      render: (r) =>
        r.role === "Customer" ? (
          <span className="num" title={`${r.ordersCount} ta buyurtma`}>
            {r.purchasesCount}
          </span>
        ) : (
          <span className={styles.muted}>—</span>
        ),
    },
    {
      key: "status",
      header: "Holati",
      render: (r) => (
        <Badge tone={r.isActive ? "success" : "danger"} dot>
          {r.isActive ? "Faol" : "Bloklangan"}
        </Badge>
      ),
    },
    {
      key: "created",
      header: "Ro'yxatdan o'tgan",
      hideOnTablet: true,
      render: (r) => (
        <span className={styles.muted} title={formatDateTime(r.createdAt)}>
          {formatDate(r.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      width: "110px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            { label: "O'zgartirish", icon: "edit", onClick: () => openForm(r) },
            {
              label: r.isActive ? "Bloklash" : "Blokdan chiqarish",
              icon: r.isActive ? "ban" : "check",
              danger: r.isActive,
              disabled: r.id === me?.id,
              reason: "O'zingizni bloklay olmaysiz",
              onClick: () => toggleBlock(r),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Foydalanuvchilar"
        count={data?.total}
        description="Admin panel xodimlari (Super admin, Operator) va saytdagi xaridorlar."
        actions={
          <Button icon="userPlus" onClick={() => openForm("new")}>
            Xodim qo'shish
          </Button>
        }
      />

      <div className={styles.segment} role="tablist" aria-label="Rol bo'yicha">
        {(["", ...ROLE_NAMES] as const).map((r) => (
          <button
            key={r || "all"}
            type="button"
            role="tab"
            aria-selected={role === r}
            className={role === r ? styles.segOn : undefined}
            onClick={() => setRole(r)}
          >
            {r ? ROLE_LABELS[r] : "Barchasi"}
          </button>
        ))}
      </div>

      <Toolbar end={isFetching && !isLoading && <span className={styles.muted}>Yangilanmoqda...</span>}>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Ism yoki telefon..." busy={list.typing} />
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
        onRowClick={openForm}
        emptyIcon={list.q ? "search" : "users"}
        emptyText={list.q || role ? "Hech kim topilmadi" : "Foydalanuvchilar yo'q"}
      />

      <Pagination
        page={list.page}
        hasNext={data ? (list.page + 1) * list.size < data.total : false}
        onChange={list.setPage}
        total={data?.total}
        pageSize={list.size}
        onPageSizeChange={list.setSize}
      />

      <Modal
        open={editing !== null}
        title={editing === "new" ? "Yangi xodim" : "Foydalanuvchini o'zgartirish"}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <UserForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing !== "new" ? editing : undefined}
            self={editing !== "new" && editing.id === me?.id}
            submitting={create.isPending || update.isPending}
            error={create.error ? getErrorMessage(create.error) : update.error ? getErrorMessage(update.error) : ""}
            onCreate={(d) => create.mutate(d)}
            onUpdate={(d) => editing !== "new" && update.mutate({ id: editing.id, data: d })}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
