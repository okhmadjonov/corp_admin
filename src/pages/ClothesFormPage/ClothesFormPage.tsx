import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { categoriesApi } from "@/api/categories";
import { clothesApi } from "@/api/clothes";
import { Alert } from "@/components/Alert/Alert";
import { StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { FormBar } from "@/components/FormBar/FormBar";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { useToast } from "@/components/Toast/toast";
import { UnsavedChangesGuard } from "@/components/UnsavedChangesGuard/UnsavedChangesGuard";
import { ClothesFields } from "@/features/clothes/ClothesForm";
import { toClothesForm, toClothesPayload, type ClothesFormState } from "@/features/clothes/clothesFormState";
import { ImagesSection } from "@/features/clothes/ImagesSection";
import { VariantsSection } from "@/features/clothes/VariantsSection";
import { LinksCard, LockedCard, MetaCard, StatusCard } from "@/features/editor/EditorAside";
import editor from "@/features/editor/Editor.module.scss";
import type { Clothes, ClothesInput, NamedItem, Tag } from "@/types/clothes";
import { getErrorMessage } from "@/utils/errors";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";

const FORM_ID = "clothes-form";

export default function ClothesFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const clothesId = Number(id);
  const navigate = useNavigate();

  const clothesQuery = useQuery({
    queryKey: ["clothes", "detail", clothesId],
    queryFn: () => clothesApi.get(clothesId),
    enabled: !isNew,
  });
  const genders = useQuery({
    queryKey: ["categories", "genders"],
    queryFn: () => categoriesApi.list("genders") as Promise<NamedItem[]>,
  });
  const seasons = useQuery({
    queryKey: ["categories", "seasons"],
    queryFn: () => categoriesApi.list("seasons") as Promise<NamedItem[]>,
  });
  const tags = useQuery({
    queryKey: ["categories", "tags"],
    queryFn: () => categoriesApi.list("tags") as Promise<Tag[]>,
  });

  useDocumentTitle(isNew ? "Yangi kiyim" : clothesQuery.data?.name ?? "Kiyim");

  const loadError = clothesQuery.error || genders.error || seasons.error || tags.error;
  if (loadError) {
    return (
      <div>
        <PageHeader title="Kiyim" breadcrumbs={[{ label: "Kiyimlar", to: "/clothes" }, { label: "Xatolik" }]} />
        <Alert
          tone="danger"
          title="Ma'lumotni yuklab bo'lmadi"
          action={
            <Button size="sm" variant="secondary" onClick={() => navigate("/clothes")}>
              Ro'yxatga qaytish
            </Button>
          }
        >
          {getErrorMessage(loadError)}
        </Alert>
      </div>
    );
  }

  if (!genders.data || !seasons.data || !tags.data || (!isNew && !clothesQuery.data)) {
    return <FullPageLoader inline />;
  }

  return (
    <ClothesEditor
      key={clothesQuery.data?.id ?? "new"}
      clothes={isNew ? undefined : clothesQuery.data}
      genders={genders.data}
      seasons={seasons.data}
      tags={tags.data}
    />
  );
}

interface EditorProps {
  clothes?: Clothes;
  genders: NamedItem[];
  seasons: NamedItem[];
  tags: Tag[];
}

function ClothesEditor({ clothes, genders, seasons, tags }: EditorProps) {
  const isNew = !clothes;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const leaving = useRef(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<ClothesFormState>(() => toClothesForm(clothes));
  const set = <K extends keyof ClothesFormState>(key: K, value: ClothesFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // "toza" holat — serverdagi qiymat; farq bo'lsa forma o'zgartirilgan
  const baseline = useMemo(() => JSON.stringify(toClothesPayload(toClothesForm(clothes), clothes)), [clothes]);
  const dirty = JSON.stringify(toClothesPayload(form, clothes)) !== baseline;

  const save = useMutation({
    mutationFn: (data: ClothesInput) => (clothes ? clothesApi.update(clothes.id, data) : clothesApi.create(data)),
    onSuccess: (saved) => {
      qc.setQueryData(["clothes", "detail", saved.id], saved);
      qc.invalidateQueries({ queryKey: ["clothes"] });
      if (isNew) {
        toast.success("Kiyim yaratildi. Endi rasm va variantlarni qo'shing");
        leaving.current = true;
        navigate(`/clothes/${saved.id}`, { replace: true });
      } else {
        toast.success("O'zgarishlar saqlandi");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => clothesApi.remove(id),
    onSuccess: (_, id) => {
      toast.success(`"${clothes?.name}" o'chirildi`);
      leaving.current = true;
      navigate("/clothes");
      qc.removeQueries({ queryKey: ["clothes", "detail", id] });
      qc.invalidateQueries({ queryKey: ["clothes"] });
    },
  });

  const site = clothes?.is_active ? siteUrl(`/clothes/${clothes.slug}`) : undefined;

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: "Kiyimlar", to: "/clothes" }, { label: isNew ? "Yangi" : clothes.name }]}
        title={isNew ? "Yangi kiyim" : clothes.name}
        meta={clothes && <StatusBadge active={clothes.is_active} />}
        description={isNew ? "Asosiy ma'lumotni kiriting va saqlang — keyin rasm va variantlar qo'shiladi." : undefined}
        actions={
          clothes && (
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
            onSubmit={(e) => {
              e.preventDefault();
              if (e.target !== e.currentTarget) return; // modal ichidagi forma emas
              save.mutate(toClothesPayload(form, clothes));
            }}
          >
            {save.error && <Alert tone="danger" title="Saqlanmadi">{getErrorMessage(save.error)}</Alert>}
            <ClothesFields
              form={form}
              set={set}
              genders={genders}
              seasons={seasons}
              tags={tags}
              autoFocus={isNew}
            />
          </form>

          {clothes ? (
            <>
              <ImagesSection clothesId={clothes.id} images={clothes.images} />
              <VariantsSection clothesId={clothes.id} slug={clothes.slug} variants={clothes.variants} />
            </>
          ) : (
            <LockedCard
              title="Rasmlar va variantlar"
              text="Kiyim yaratilgandan keyin shu sahifada rasm yuklaysiz va o'lcham/rang variantlarini qo'shasiz."
            />
          )}
        </div>

        <aside className={editor.aside}>
          <StatusCard active={form.is_active} onChange={(v) => set("is_active", v)} siteHref={site} kind="kiyim" />
          {clothes && (
            <>
              <MetaCard
                id={clothes.id}
                slug={clothes.slug}
                createdAt={clothes.created_at}
                views={clothes.views_count}
                extra={[
                  { label: "Rasmlar", value: clothes.images.length },
                  { label: "Variantlar", value: clothes.variants.length },
                ]}
              />
              <LinksCard
                title="Mos patternlar"
                items={clothes.patterns}
                to={(pid) => `/patterns/${pid}`}
                empty="Bog'langan pattern yo'q. Pattern sahifasida «Qaysi kiyimlarga mos» bo'limidan bog'lanadi."
              />
            </>
          )}
        </aside>
      </div>

      <FormBar
        formId={FORM_ID}
        isNew={isNew}
        dirty={dirty}
        saving={save.isPending}
        newHint="Yaratilgandan keyin rasm va variantlar qo'shiladi"
        onReset={() => {
          setForm(toClothesForm(clothes));
          save.reset();
        }}
      />

      <UnsavedChangesGuard when={dirty && !save.isPending} bypass={leaving} />

      <ConfirmDialog
        open={deleting}
        message={
          <>
            <b>{clothes?.name}</b> o'chirilsinmi?
          </>
        }
        note="Uning barcha rasmlari va variantlari ham o'chadi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => clothes && remove.mutate(clothes.id)}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
