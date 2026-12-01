import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/api/users";
import { Alert } from "@/components/Alert/Alert";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge, type BadgeTone } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Field } from "@/components/Field/Field";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Pagination } from "@/components/Pagination/Pagination";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { useToast } from "@/components/Toast/toast";
import { Toolbar } from "@/components/Toolbar/Toolbar";
import { useAuth } from "@/features/auth/useAuth";
import { UserForm } from "@/features/users/UserForm";
import type { RoleName } from "@/types/auth";
import type { AdminUser } from "@/types/users";
import { getErrorMessage } from "@/utils/errors";
import { formatDate, formatDateTime } from "@/utils/format";
import { ROLE_LABELS, ROLE_NAMES } from "@/utils/roles";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useListState } from "@/utils/useListState";
import formStyles from "@/features/clothes/Sections.module.scss";
import styles from "./UsersPage.module.scss";

const ROLE_TONES: Record<RoleName, BadgeTone> = {
  super_admin: "violet",
  operator: "primary",
  user: "neutral",
};

function ResetPasswordForm({
  submitting,
  error,
  onSubmit,
  onCancel,
}: {
  submitting: boolean;
  error: string;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}) {
  const [password, setPassword] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(password);
  };

  return (
    <form className={formStyles.form} onSubmit={handleSubmit}>
      <Field label="Yangi parol" required hint="6–72 belgi.">
        <PasswordInput
          value={password}
          onChange={setPassword}
          minLength={6}
          maxLength={72}
          autoComplete="new-password"
          generator
          required
          autoFocus
        />
      </Field>
      <Alert tone="warning">Foydalanuvchining barcha ochiq sessiyalari tugatiladi — qayta kirishi kerak bo'ladi.</Alert>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className={formStyles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Bekor qilish
        </Button>
        <Button type="submit" icon="key" loading={submitting}>
          Parolni o'rnatish
        </Button>
      </div>
    </form>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useListState();
  const [params, setParams] = useSearchParams();
  const role = (ROLE_NAMES as string[]).includes(params.get("role") ?? "") ? (params.get("role") as RoleName) : "";
  useDocumentTitle("Foydalanuvchilar");

  const [editing, setEditing] = useState<AdminUser | "new" | null>(null);
  const [resetting, setResetting] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);

  const setRole = (value: RoleName | "") =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (value) p.set("role", value);
        else p.delete("role");
        p.delete("page");
        return p;
      },
      { replace: true },
    );

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["users", { q: list.q, role, page: list.page, size: list.size }],
    queryFn: () =>
      usersApi.list({
        limit: list.size,
        offset: list.page * list.size,
        q: list.q || undefined,
        role: role || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["users"] });

  const create = useMutation({
    mutationFn: usersApi.create,
    onSuccess: (u) => {
      refresh();
      toast.success(`@${u.login} yaratildi`);
      setEditing(null);
    },
  });

  const update = useMutation({
    mutationFn: ({ id, ...data }: { id: number; full_name: string; role: RoleName }) => usersApi.update(id, data),
    onSuccess: (u) => {
      refresh();
      toast.success(`@${u.login} saqlandi`);
      setEditing(null);
    },
  });

  const reset = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) => usersApi.resetPassword(id, password),
    onSuccess: () => {
      toast.success(`@${resetting?.login} uchun yangi parol o'rnatildi`);
      setResetting(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => usersApi.remove(id),
    onSuccess: () => {
      refresh();
      toast.success(`@${deleting?.login} o'chirildi`);
      setDeleting(null);
    },
  });

  const openForm = (value: AdminUser | "new") => {
    create.reset();
    update.reset();
    setEditing(value);
  };

  const columns: Column<AdminUser>[] = [
    {
      key: "user",
      header: "Foydalanuvchi",
      mobile: "title",
      render: (r) => (
        <div className={styles.user}>
          <Avatar name={r.full_name} size={34} />
          <div className={styles.userText}>
            <strong>
              {r.full_name}
              {r.id === me?.id && <span className={styles.me}>Siz</span>}
            </strong>
            <span>@{r.login}</span>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Rol",
      render: (r) => <Badge tone={ROLE_TONES[r.role.name]}>{ROLE_LABELS[r.role.name]}</Badge>,
    },
    {
      key: "created",
      header: "Qo'shilgan",
      render: (r) => (
        <span className={styles.muted} title={formatDateTime(r.created_at)}>
          {formatDate(r.created_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      width: "130px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            { label: "O'zgartirish", icon: "edit", onClick: () => openForm(r) },
            {
              label: "Parolni tiklash",
              icon: "key",
              onClick: () => {
                reset.reset();
                setResetting(r);
              },
            },
            {
              label: "O'chirish",
              icon: "trash",
              danger: true,
              disabled: r.id === me?.id,
              reason: "O'zingizni o'chira olmaysiz",
              onClick: () => {
                remove.reset();
                setDeleting(r);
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
        title="Foydalanuvchilar"
        count={data?.total}
        description="Admin panel xodimlari va saytda ro'yxatdan o'tganlar."
        actions={
          <Button icon="plus" onClick={() => openForm("new")}>
            Foydalanuvchi qo'shish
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
        <SearchInput
          value={list.search}
          onChange={list.setSearch}
          placeholder="Login yoki ism bo'yicha qidirish..."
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
        title={editing === "new" ? "Yangi foydalanuvchi" : "Foydalanuvchini o'zgartirish"}
        onClose={() => setEditing(null)}
      >
        <UserForm
          initial={editing && editing !== "new" ? editing : undefined}
          lockRole={editing !== null && editing !== "new" && editing.id === me?.id}
          submitting={create.isPending || update.isPending}
          error={
            create.error ? getErrorMessage(create.error) : update.error ? getErrorMessage(update.error) : ""
          }
          onCreate={(d) => create.mutate(d)}
          onUpdate={(d) => editing && editing !== "new" && update.mutate({ id: editing.id, ...d })}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <Modal
        open={resetting !== null}
        title="Parolni tiklash"
        description={resetting && `${resetting.full_name} (@${resetting.login})`}
        size="sm"
        onClose={() => setResetting(null)}
      >
        <ResetPasswordForm
          submitting={reset.isPending}
          error={reset.error ? getErrorMessage(reset.error) : ""}
          onSubmit={(password) => resetting && reset.mutate({ id: resetting.id, password })}
          onCancel={() => setResetting(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>@{deleting?.login}</b> o'chirilsinmi?
          </>
        }
        note="Uning kirish huquqi darhol bekor qilinadi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
