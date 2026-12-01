import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { categoriesApi } from "@/api/categories";
import { patternsApi } from "@/api/patterns";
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
import { FilesSection } from "@/features/patterns/FilesSection";
import { PatternFields } from "@/features/patterns/PatternForm";
import { toPatternForm, toPatternPayload, type PatternFormState } from "@/features/patterns/patternFormState";
import type { NamedItem, Tag } from "@/types/clothes";
import type { Pattern, PatternInput } from "@/types/patterns";
import { getErrorMessage } from "@/utils/errors";
import { formatPrice } from "@/utils/format";
import { siteUrl } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";

const FORM_ID = "pattern-form";

export default function PatternFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const patternId = Number(id);
  const navigate = useNavigate();

  const patternQuery = useQuery({
    queryKey: ["patterns", "detail", patternId],
    queryFn: () => patternsApi.get(patternId),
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

  useDocumentTitle(isNew ? "Yangi pattern" : patternQuery.data?.name ?? "Pattern");

  const loadError = patternQuery.error || genders.error || seasons.error || tags.error;
  if (loadError) {
    return (
      <div>
        <PageHeader title="Pattern" breadcrumbs={[{ label: "Patternlar", to: "/patterns" }, { label: "Xatolik" }]} />
        <Alert
          tone="danger"
          title="Ma'lumotni yuklab bo'lmadi"
          action={
            <Button size="sm" variant="secondary" onClick={() => navigate("/patterns")}>
              Ro'yxatga qaytish
            </Button>
          }
        >
          {getErrorMessage(loadError)}
        </Alert>
      </div>
    );
  }

  if (!genders.data || !seasons.data || !tags.data || (!isNew && !patternQuery.data)) {
    return <FullPageLoader inline />;
  }

  return (
    <PatternEditor
      key={patternQuery.data?.id ?? "new"}
      pattern={isNew ? undefined : patternQuery.data}
      genders={genders.data}
      seasons={seasons.data}
      tags={tags.data}
    />
  );
}

interface EditorProps {
  pattern?: Pattern;
  genders: NamedItem[];
  seasons: NamedItem[];
  tags: Tag[];
}

function PatternEditor({ pattern, genders, seasons, tags }: EditorProps) {
  const isNew = !pattern;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const leaving = useRef(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<PatternFormState>(() => toPatternForm(pattern));
  const set = <K extends keyof PatternFormState>(key: K, value: PatternFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const baseline = useMemo(() => JSON.stringify(toPatternPayload(toPatternForm(pattern))), [pattern]);
  const dirty = JSON.stringify(toPatternPayload(form)) !== baseline;

  const save = useMutation({
    mutationFn: (data: PatternInput) => (pattern ? patternsApi.update(pattern.id, data) : patternsApi.create(data)),
    onSuccess: (saved) => {
      qc.setQueryData(["patterns", "detail", saved.id], saved);
      qc.invalidateQueries({ queryKey: ["patterns"] });
      qc.invalidateQueries({ queryKey: ["clothes"] }); // kiyim sahifalarida patternlar ro'yxati yangilansin
      if (isNew) {
        toast.success("Pattern yaratildi. Endi preview rasm va PDF yuklang");
        leaving.current = true;
        navigate(`/patterns/${saved.id}`, { replace: true });
      } else {
        toast.success("O'zgarishlar saqlandi");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => patternsApi.remove(id),
    onSuccess: (_, id) => {
      toast.success(`"${pattern?.name}" o'chirildi`);
      leaving.current = true;
      navigate("/patterns");
      qc.removeQueries({ queryKey: ["patterns", "detail", id] });
      qc.invalidateQueries({ queryKey: ["patterns"] });
      qc.invalidateQueries({ queryKey: ["clothes"] });
    },
  });

  const site = pattern?.is_active ? siteUrl(`/patterns/${pattern.slug}`) : undefined;
  const previews = pattern?.files.filter((f) => f.kind === "preview").length ?? 0;
  const pdfs = pattern?.files.filter((f) => f.kind === "download").length ?? 0;

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: "Patternlar", to: "/patterns" }, { label: isNew ? "Yangi" : pattern.name }]}
        title={isNew ? "Yangi pattern" : pattern.name}
        meta={pattern && <StatusBadge active={pattern.is_active} />}
        description={isNew ? "Asosiy ma'lumotni kiriting va saqlang — keyin preview rasm va PDF yuklanadi." : undefined}
        actions={
          pattern && (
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
              if (e.target !== e.currentTarget) return;
              save.mutate(toPatternPayload(form));
            }}
          >
            {save.error && <Alert tone="danger" title="Saqlanmadi">{getErrorMessage(save.error)}</Alert>}
            <PatternFields
              form={form}
              set={set}
              genders={genders}
              seasons={seasons}
              tags={tags}
              autoFocus={isNew}
            />
          </form>

          {pattern ? (
            <FilesSection patternId={pattern.id} files={pattern.files} />
          ) : (
            <LockedCard
              title="Fayllar"
              text="Pattern yaratilgandan keyin shu sahifada preview rasmlar va yuklab olinadigan PDF'ni yuklaysiz."
            />
          )}
        </div>

        <aside className={editor.aside}>
          <StatusCard active={form.is_active} onChange={(v) => set("is_active", v)} siteHref={site} kind="pattern" />
          {pattern && (
            <MetaCard
              id={pattern.id}
              slug={pattern.slug}
              createdAt={pattern.created_at}
              views={pattern.views_count}
              extra={[
                { label: "Narx", value: Number(pattern.price) === 0 ? "Bepul" : formatPrice(pattern.price) },
                { label: "Preview rasmlar", value: previews },
                { label: "PDF fayllar", value: pdfs },
                { label: "Mos kiyimlar", value: pattern.clothes.length },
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
        newHint="Yaratilgandan keyin preview rasm va PDF yuklanadi"
        onReset={() => {
          setForm(toPatternForm(pattern));
          save.reset();
        }}
      />

      <UnsavedChangesGuard when={dirty && !save.isPending} bypass={leaving} />

      <ConfirmDialog
        open={deleting}
        message={
          <>
            <b>{pattern?.name}</b> o'chirilsinmi?
          </>
        }
        note="Uning barcha fayllari (rasm va PDF) ham o'chadi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => pattern && remove.mutate(pattern.id)}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
