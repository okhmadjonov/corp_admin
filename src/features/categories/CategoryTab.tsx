import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoriesApi, type Category, type CategoryKind } from "@/api/categories";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Field } from "@/components/Field/Field";
import { Modal } from "@/components/Modal/Modal";
import { RowActions } from "@/components/RowActions/RowActions";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Table, type Column } from "@/components/Table/Table";
import { useToast } from "@/components/Toast/toast";
import { getErrorMessage } from "@/utils/errors";
import styles from "./CategoryTab.module.scss";

interface Props {
  kind: CategoryKind;
  title: string;
  /** birlikdagi nomi: "fasl", "teg" */
  single: string;
  description: string;
  showSlug?: boolean;
}

interface FormProps {
  initial: string;
  submitting: boolean;
  error: string;
  /** shu nom ro'yxatda bormi (saqlashdan oldin ogohlantirish) */
  exists: (name: string) => boolean;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}

const MAX = 50;

function CategoryForm({ initial, submitting, error, exists, onSubmit, onCancel }: FormProps) {
  const [name, setName] = useState(initial);
  const value = name.trim();
  const duplicate = value !== initial.trim() && exists(value);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value);
      }}
    >
      <Field
        label="Nomi"
        required
        counter={[name.length, MAX]}
        error={duplicate ? "Bunday nom allaqachon bor" : undefined}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX}
          aria-invalid={duplicate || undefined}
          autoFocus
          required
        />
      </Field>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Bekor qilish
        </Button>
        <Button
          type="submit"
          icon="check"
          loading={submitting}
          disabled={!value || duplicate || value === initial.trim()}
        >
          Saqlash
        </Button>
      </div>
    </form>
  );
}

export function CategoryTab({ kind, title, single, description, showSlug }: Props) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [search, setSearch] = useState("");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["categories", kind],
    queryFn: () => categoriesApi.list(kind),
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["categories", kind] });

  const save = useMutation({
    mutationFn: (name: string) =>
      editing && editing !== "new"
        ? categoriesApi.update(kind, editing.id, name)
        : categoriesApi.create(kind, name),
    onSuccess: (saved) => {
      refresh();
      toast.success(editing === "new" ? `"${saved.name}" qo'shildi` : `"${saved.name}" saqlandi`);
      setEditing(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => categoriesApi.remove(kind, id),
    onSuccess: () => {
      refresh();
      toast.success(`"${deleting?.name}" o'chirildi`);
      setDeleting(null);
    },
  });

  const openForm = (value: Category | "new") => {
    save.reset();
    setEditing(value);
  };

  const needle = search.trim().toLowerCase();
  const rows = needle
    ? data?.filter((c) => c.name.toLowerCase().includes(needle) || c.slug?.includes(needle))
    : data;

  const exists = (name: string) =>
    Boolean(data?.some((c) => c.name.toLowerCase() === name.toLowerCase()));

  const columns: Column<Category>[] = [
    {
      key: "id",
      header: "ID",
      width: "80px",
      mobile: "hidden",
      render: (r) => <span className={`num ${styles.muted}`}>#{r.id}</span>,
    },
    { key: "name", header: "Nomi", mobile: "title", render: (r) => <strong>{r.name}</strong> },
    ...(showSlug
      ? [
          {
            key: "slug",
            header: "Slug",
            render: (r: Category) => <code className={styles.slug}>{r.slug}</code>,
          },
        ]
      : []),
    {
      key: "actions",
      header: "",
      width: "100px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            { label: "O'zgartirish", icon: "edit", onClick: () => openForm(r) },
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
      ),
    },
  ];

  return (
    <Card
      title={title}
      description={description}
      actions={
        <Button icon="plus" onClick={() => openForm("new")}>
          Qo'shish
        </Button>
      }
    >
      {(data?.length ?? 0) > 6 && (
        <div className={styles.search}>
          <SearchInput value={search} onChange={setSearch} placeholder={`${title} ichida qidirish...`} />
        </div>
      )}

      {error && (
        <div className={styles.alert}>
          <Alert
            tone="danger"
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
        rows={rows}
        rowKey={(r) => r.id}
        loading={isLoading}
        skeletonRows={3}
        onRowClick={openForm}
        emptyIcon={needle ? "search" : "tags"}
        emptyText={needle ? "Hech narsa topilmadi" : `Hali ${single} qo'shilmagan`}
        emptyAction={
          !needle && (
            <Button size="sm" icon="plus" onClick={() => openForm("new")}>
              Qo'shish
            </Button>
          )
        }
      />

      <Modal
        open={editing !== null}
        title={editing === "new" ? `Yangi ${single}` : `${title}: o'zgartirish`}
        description={
          showSlug && editing === "new"
            ? "Slug nomdan avtomatik yasaladi va keyin o'zgarmaydi."
            : undefined
        }
        size="sm"
        onClose={() => setEditing(null)}
      >
        <CategoryForm
          initial={editing && editing !== "new" ? editing.name : ""}
          submitting={save.isPending}
          error={save.error ? getErrorMessage(save.error) : ""}
          exists={exists}
          onSubmit={(name) => save.mutate(name)}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>{deleting?.name}</b> o'chirilsinmi?
          </>
        }
        note="Agar u biror kiyim yoki patternda ishlatilayotgan bo'lsa, o'chirib bo'lmaydi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
