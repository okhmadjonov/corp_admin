import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { productsApi } from "@/api/products";
import { Alert } from "@/components/Alert/Alert";
import { StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { FormBar } from "@/components/FormBar/FormBar";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { useToast } from "@/components/Toast/toast";
import { UnsavedChangesGuard } from "@/components/UnsavedChangesGuard/UnsavedChangesGuard";
import { LockedCard, MetaCard, StatusCard } from "@/features/editor/EditorAside";
import editor from "@/features/editor/Editor.module.scss";
import { FilesSection } from "@/features/products/FilesSection";
import { productMissingLangs } from "@/features/products/helpers";
import { ImagesSection } from "@/features/products/ImagesSection";
import { ProductFields } from "@/features/products/ProductFields";
import {
  toProductForm,
  toProductPayload,
  validateProduct,
  type ProductFormState,
} from "@/features/products/productFormState";
import { useReferences } from "@/features/references/useReferences";
import { uz } from "@/i18n/text";
import { LANG_LABELS } from "@/i18n/types";
import type { Product, ProductInput } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatDateTime, formatNumber, formatProductPrice } from "@/utils/format";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";

const FORM_ID = "product-form";

export default function ProductFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const refs = useReferences();

  const productQuery = useQuery({
    queryKey: ["products", "detail", id],
    queryFn: () => productsApi.get(id!),
    enabled: !isNew,
  });

  useDocumentTitle(isNew ? "Yangi lekalo" : productQuery.data ? uz(productQuery.data.name) : "Lekalo");

  const loadError = productQuery.error || refs.error;
  if (loadError) {
    return (
      <div>
        <PageHeader title="Lekalo" breadcrumbs={[{ label: "Lekalolar", to: "/products" }, { label: "Xatolik" }]} />
        <Alert
          tone="danger"
          title="Ma'lumotni yuklab bo'lmadi"
          action={
            <Button size="sm" variant="secondary" onClick={() => navigate("/products")}>
              Ro'yxatga qaytish
            </Button>
          }
        >
          {getErrorMessage(loadError)}
        </Alert>
      </div>
    );
  }

  if (refs.loading || (!isNew && !productQuery.data)) return <FullPageLoader inline />;

  return <ProductEditor key={productQuery.data?.id ?? "new"} product={isNew ? undefined : productQuery.data} />;
}

function ProductEditor({ product }: { product?: Product }) {
  const isNew = !product;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const refs = useReferences();
  const leaving = useRef(false);
  const [deleting, setDeleting] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const genderOf = (ageId: string) => refs.ageMap.get(ageId)?.genderId ?? "";
  const [form, setForm] = useState<ProductFormState>(() => toProductForm(product, genderOf));
  const set = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const patch = (p: Partial<ProductFormState>) => setForm((f) => ({ ...f, ...p }));

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const baseline = useMemo(() => JSON.stringify(toProductPayload(toProductForm(product, genderOf))), [product]);
  const dirty = JSON.stringify(toProductPayload(form)) !== baseline;
  const errors = showErrors ? validateProduct(form) : {};

  const save = useMutation({
    mutationFn: (data: ProductInput) => (product ? productsApi.update(product.id, data) : productsApi.create(data)),
    onSuccess: (saved) => {
      qc.setQueryData(["products", "detail", saved.id], saved);
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["references"] });
      setShowErrors(false);
      if (isNew) {
        toast.success("Lekalo yaratildi. Endi rasm va yopiq faylni yuklang");
        leaving.current = true;
        navigate(`/products/${saved.id}`, { replace: true });
      } else {
        toast.success("O'zgarishlar saqlandi");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: (_, id) => {
      toast.success(`"${product ? uz(product.name) : ""}" o'chirildi`);
      leaving.current = true;
      navigate("/products");
      qc.removeQueries({ queryKey: ["products", "detail", id] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const submit = () => {
    const errs = validateProduct(form);
    if (Object.keys(errs).length > 0) {
      setShowErrors(true);
      toast.error("Majburiy maydonlarni to'ldiring");
      return;
    }
    save.mutate(toProductPayload(form));
  };

  const site = product?.isActive ? siteUrl(`/p/${product.slug}`) : undefined;
  const missing = product ? productMissingLangs(product) : [];
  const title = product ? uz(product.name) : "Yangi lekalo";

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: "Lekalolar", to: "/products" }, { label: isNew ? "Yangi" : title }]}
        title={title}
        meta={product && <StatusBadge active={product.isActive} />}
        description={isNew ? "Asosiy ma'lumotni kiriting va saqlang — keyin ochiq rasmlar va yopiq fayl yuklanadi." : undefined}
        actions={
          product && (
            <Button
              variant="dangerGhost"
              icon="trash"
              onClick={() => {
                remove.reset();
                setDeleting(true);
              }}
            >
              O'chirish
            </Button>
          )
        }
      />

      <div className={editor.layout}>
        <div className={editor.main}>
          <form
            id={FORM_ID}
            className={editor.main}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (e.target !== e.currentTarget) return;
              submit();
            }}
          >
            {save.error && (
              <Alert tone="danger" title="Saqlanmadi">
                {getErrorMessage(save.error)}
              </Alert>
            )}
            <ProductFields
              form={form}
              set={set}
              patch={patch}
              errors={errors}
              genders={refs.genders}
              seasons={refs.seasons}
              ages={refs.ages}
              types={refs.types}
            />
          </form>

          {product ? (
            <>
              <ImagesSection productId={product.id} images={product.images} />
              <FilesSection productId={product.id} files={product.files} />
            </>
          ) : (
            <LockedCard
              title="Rasmlar va fayllar"
              text="Lekalo yaratilgandan keyin shu sahifada ochiq rasmlar va yopiq lekalo faylini (PDF) yuklaysiz."
            />
          )}
        </div>

        <aside className={editor.aside}>
          <StatusCard active={form.isActive} onChange={(v) => set("isActive", v)} siteHref={site} kind="lekalo" />
          {product && (
            <MetaCard
              id={product.id}
              slug={product.slug}
              createdAt={product.createdAt}
              views={product.viewsCount}
              extra={[
                { label: "Narx", value: formatProductPrice(product.price) },
                { label: "Sotib olganlar", value: formatNumber(product.purchasesCount) },
                {
                  label: "Tarjima",
                  value: missing.length === 0 ? "4 tilda to'liq" : `Yo'q: ${missing.map((l) => LANG_LABELS[l].short).join(", ")}`,
                },
                ...(product.updatedAt ? [{ label: "O'zgartirilgan", value: formatDateTime(product.updatedAt) }] : []),
              ]}
            />
          )}
        </aside>
      </div>

      <FormBar
        formId={FORM_ID}
        isNew={isNew}
        dirty={dirty}
        saving={save.isPending}
        newHint="Yaratilgandan keyin rasm va yopiq fayl yuklanadi"
        onReset={() => {
          setForm(toProductForm(product, genderOf));
          setShowErrors(false);
          save.reset();
        }}
      />

      <UnsavedChangesGuard when={dirty && !save.isPending} bypass={leaving} />

      <ConfirmDialog
        open={deleting}
        message={
          <>
            <b>{title}</b> o'chirilsinmi?
          </>
        }
        note={
          product && product.purchasesCount > 0
            ? `${product.purchasesCount} kishi sotib olgan — ular yuklab olishda davom etadi (soft delete).`
            : "Saytda ko'rinmay qoladi (soft delete)."
        }
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => product && remove.mutate(product.id)}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
