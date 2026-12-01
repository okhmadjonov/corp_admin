import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clothesApi } from "@/api/clothes";
import { Alert } from "@/components/Alert/Alert";
import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Field, FieldRow } from "@/components/Field/Field";
import { Modal } from "@/components/Modal/Modal";
import { RowActions } from "@/components/RowActions/RowActions";
import { Table, type Column } from "@/components/Table/Table";
import { useToast } from "@/components/Toast/toast";
import type { ClothesVariant, VariantInput } from "@/types/clothes";
import { getErrorMessage } from "@/utils/errors";
import { formatNumber, formatPrice, formatPriceRange } from "@/utils/format";
import styles from "./Sections.module.scss";

interface Props {
  clothesId: number;
  /** SKU taklifi uchun (masalan "palto") */
  slug: string;
  variants: ClothesVariant[];
}

interface FormProps {
  initial?: Partial<ClothesVariant>;
  slug: string;
  submitting: boolean;
  error: string;
  skuTaken: (sku: string) => boolean;
  onSubmit: (data: VariantInput) => void;
  onCancel: () => void;
}

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const LOW_STOCK = 5;

/** "palto" + "M" + "Qora" -> "PALTO-M-QORA" (lotin harflari, raqam va chiziqcha) */
function suggestSku(slug: string, size: string, color: string) {
  const part = (s: string) =>
    s
      .trim()
      .toUpperCase()
      .replace(/[ʻʼ'`‘’]/g, "")
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  return [part(slug), part(size), part(color)].filter(Boolean).join("-").slice(0, 64);
}

function VariantForm({ initial, slug, submitting, error, skuTaken, onSubmit, onCancel }: FormProps) {
  const [size, setSize] = useState(initial?.size ?? "");
  const [color, setColor] = useState(initial?.color ?? "");
  const [price, setPrice] = useState(initial?.price ? String(Number(initial.price)) : "");
  const [stock, setStock] = useState(String(initial?.stock_quantity ?? 0));
  const [sku, setSku] = useState(initial?.sku ?? "");

  const taken = sku.trim() !== (initial?.id ? initial.sku : "") && skuTaken(sku.trim());

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onSubmit({
          size: size.trim(),
          color: color.trim(),
          price: price.trim(),
          stock_quantity: Number(stock) || 0,
          sku: sku.trim(),
        });
      }}
    >
      <FieldRow>
        <Field label="O'lcham" required>
          <input
            value={size}
            onChange={(e) => setSize(e.target.value)}
            maxLength={20}
            placeholder="M"
            list="variant-sizes"
            required
            autoFocus
          />
        </Field>
        <Field label="Rang" required>
          <input
            value={color}
            onChange={(e) => setColor(e.target.value)}
            maxLength={50}
            placeholder="Qora"
            required
          />
        </Field>
      </FieldRow>
      <datalist id="variant-sizes">
        {SIZES.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <FieldRow>
        <Field label="Narx (so'm)" required hint={price && Number(price) > 0 ? formatPrice(price) : undefined}>
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="250000"
            required
          />
        </Field>
        <Field label="Ombordagi soni" hint="0 bo'lsa — «Tugagan»">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
        </Field>
      </FieldRow>

      <Field
        label="SKU (noyob kod)"
        required
        error={taken ? "Bu SKU shu kiyimda allaqachon bor" : undefined}
        hint="Har bir variant uchun takrorlanmas kod. «Yasash» o'lcham va rangdan avtomatik tuzadi."
      >
        <div className={styles.inputWithButton}>
          <input
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            maxLength={64}
            placeholder="PALTO-M-QORA"
            className="mono"
            aria-invalid={taken || undefined}
            required
          />
          <Button
            variant="secondary"
            disabled={!size.trim() && !color.trim()}
            onClick={() => setSku(suggestSku(slug, size, color))}
          >
            Yasash
          </Button>
        </div>
      </Field>

      {error && <Alert tone="danger">{error}</Alert>}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Bekor qilish
        </Button>
        <Button type="submit" icon="check" loading={submitting} disabled={taken}>
          Saqlash
        </Button>
      </div>
    </form>
  );
}

type Editing = { mode: "new"; copy?: ClothesVariant } | { mode: "edit"; variant: ClothesVariant } | null;

export function VariantsSection({ clothesId, slug, variants }: Props) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<ClothesVariant | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["clothes"] });

  const save = useMutation({
    mutationFn: (data: VariantInput) =>
      editing?.mode === "edit"
        ? clothesApi.updateVariant(clothesId, editing.variant.id, data)
        : clothesApi.addVariant(clothesId, data),
    onSuccess: (v) => {
      refresh();
      toast.success(editing?.mode === "edit" ? `${v.size} / ${v.color} saqlandi` : `${v.size} / ${v.color} qo'shildi`);
      setEditing(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => clothesApi.removeVariant(clothesId, id),
    onSuccess: () => {
      refresh();
      toast.success("Variant o'chirildi");
      setDeleting(null);
    },
  });

  const open = (value: Editing) => {
    save.reset();
    setEditing(value);
  };

  const totalStock = variants.reduce((s, v) => s + v.stock_quantity, 0);
  const range = formatPriceRange(variants.map((v) => v.price));

  const columns: Column<ClothesVariant>[] = [
    {
      key: "variant",
      header: "Variant",
      mobile: "title",
      render: (r) => (
        <span className={styles.variantName}>
          <span className={styles.size}>{r.size}</span>
          {r.color}
        </span>
      ),
    },
    {
      key: "price",
      header: "Narx",
      align: "right",
      render: (r) => <span className="num">{formatPrice(r.price)}</span>,
    },
    {
      key: "stock",
      header: "Omborda",
      align: "right",
      render: (r) =>
        r.stock_quantity === 0 ? (
          <Badge tone="danger">Tugagan</Badge>
        ) : r.stock_quantity <= LOW_STOCK ? (
          <Badge tone="warning">{r.stock_quantity} dona</Badge>
        ) : (
          <span className="num">{formatNumber(r.stock_quantity)} dona</span>
        ),
    },
    {
      key: "sku",
      header: "SKU",
      render: (r) => <code className={styles.sku}>{r.sku}</code>,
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
            { label: "O'zgartirish", icon: "edit", onClick: () => open({ mode: "edit", variant: r }) },
            { label: "Nusxa olish", icon: "copy", onClick: () => open({ mode: "new", copy: r }) },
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

  const copyOf = editing?.mode === "new" ? editing.copy : undefined;

  const formInitial =
    editing?.mode === "edit"
      ? editing.variant
      : copyOf
        ? { ...copyOf, id: undefined, sku: "" } // nusxa: SKU yangidan
        : undefined;

  return (
    <Card
      id="variants"
      title={
        <>
          Variantlar <span className={styles.count}>{variants.length}</span>
        </>
      }
      description={
        variants.length > 0
          ? `${range} · jami ${formatNumber(totalStock)} dona`
          : "O'lcham, rang, narx va ombordagi soni"
      }
      actions={
        <Button icon="plus" variant="secondary" onClick={() => open({ mode: "new" })}>
          Variant qo'shish
        </Button>
      }
    >
      {variants.length === 0 && (
        <div className={styles.alert}>
          <Alert tone="warning">
            Hali variant yo'q. Kamida bitta variant qo'shing — aks holda saytda narx ko'rinmaydi.
          </Alert>
        </div>
      )}

      {variants.length > 0 && (
        <Table
          columns={columns}
          rows={variants}
          rowKey={(r) => r.id}
          onRowClick={(r) => open({ mode: "edit", variant: r })}
        />
      )}

      <Modal
        open={editing !== null}
        title={editing?.mode === "edit" ? "Variantni o'zgartirish" : copyOf ? "Variantdan nusxa" : "Yangi variant"}
        description={copyOf ? "O'lcham yoki rangni o'zgartiring va yangi SKU kiriting." : undefined}
        onClose={() => setEditing(null)}
      >
        <VariantForm
          key={editing?.mode === "edit" ? editing.variant.id : `new-${copyOf?.id ?? ""}`}
          initial={formInitial}
          slug={slug}
          submitting={save.isPending}
          error={save.error ? getErrorMessage(save.error) : ""}
          skuTaken={(sku) => variants.some((v) => v.sku.toLowerCase() === sku.toLowerCase())}
          onSubmit={(data) => save.mutate(data)}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>
              {deleting?.size} / {deleting?.color}
            </b>{" "}
            varianti o'chirilsinmi?
          </>
        }
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
