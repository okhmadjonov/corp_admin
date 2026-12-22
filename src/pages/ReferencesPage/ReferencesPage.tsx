import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { referencesApi } from "@/api/references";
import { Alert } from "@/components/Alert/Alert";
import { Badge, StatusBadge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Field, FieldRow } from "@/components/Field/Field";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { RowActions } from "@/components/RowActions/RowActions";
import { Switch } from "@/components/Switch/Switch";
import { Table, type Column } from "@/components/Table/Table";
import { useToast } from "@/components/Toast/toast";
import { TranslationsField } from "@/components/TranslationsField/TranslationsField";
import { useReferences } from "@/features/references/useReferences";
import { emptyText, missingLangs, slugify, uz } from "@/i18n/text";
import { LANGS, LANG_LABELS, type LocalizedText } from "@/i18n/types";
import type { AgeCategory, ClothingType, Gender, Season } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatAgeMonths, formatAgeRange } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { useUrlParam } from "@/utils/useUrlParam";
import list from "../_shared/List.module.scss";
import tabs from "../_shared/Tabs.module.scss";

type Tab = "ages" | "types" | "fixed";

function Langs({ text }: { text: LocalizedText }) {
  const miss = new Set(missingLangs(text));
  return (
    <span className={list.langs}>
      {LANGS.map((l) => (
        <span key={l} className={miss.has(l) ? list.off : undefined} title={text[l] || "To'ldirilmagan"}>
          {LANG_LABELS[l].short}
        </span>
      ))}
    </span>
  );
}

export default function ReferencesPage() {
  const refs = useReferences();
  const [tabParam, setTab] = useUrlParam<Tab>("tab");
  const tab: Tab = tabParam || "ages";
  useDocumentTitle("Ma'lumotnomalar");

  const TABS: { key: Tab; label: string; count: number }[] = [
    { key: "ages", label: "Yosh kategoriyalari", count: refs.ages.length },
    { key: "types", label: "Kiyim turlari", count: refs.types.length },
    { key: "fixed", label: "Jins va fasllar", count: refs.genders.length + refs.seasons.length },
  ];

  return (
    <div>
      <PageHeader
        title="Ma'lumotnomalar"
        description="Lekalolarni tasniflash uchun: kim uchun (jins + yosh), qanday kiyim, qaysi fasl. Hammasi 4 tilda."
      />

      <div className={tabs.tabs} role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? `${tabs.tab} ${tabs.active}` : tabs.tab}
            onClick={() => setTab(t.key === "ages" ? "" : t.key)}
          >
            {t.label}
            <span className={tabs.count}>{t.count}</span>
          </button>
        ))}
      </div>

      {refs.error && (
        <div className={list.alert}>
          <Alert tone="danger">{getErrorMessage(refs.error)}</Alert>
        </div>
      )}

      {tab === "ages" && <AgesTab ages={refs.ages} genders={refs.genders} loading={refs.loading} />}
      {tab === "types" && <TypesTab types={refs.types} loading={refs.loading} />}
      {tab === "fixed" && <FixedTab genders={refs.genders} seasons={refs.seasons} loading={refs.loading} />}
    </div>
  );
}

/* ================= Yosh kategoriyalari ================= */

function AgesTab({ ages, genders, loading }: { ages: AgeCategory[]; genders: Gender[]; loading: boolean }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<AgeCategory | "new" | null>(null);
  const [deleting, setDeleting] = useState<AgeCategory | null>(null);
  const [gender, setGender] = useState("");

  const remove = useMutation({
    mutationFn: (id: string) => referencesApi.removeAgeCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["references"] });
      toast.success("Yosh kategoriyasi o'chirildi");
      setDeleting(null);
    },
  });

  const genderName = (id: string) => uz(genders.find((g) => g.id === id)?.name);
  const rows = ages.filter((a) => !gender || a.genderId === gender);

  const columns: Column<AgeCategory>[] = [
    {
      key: "name",
      header: "Nomi",
      mobile: "title",
      render: (r) => (
        <div className={list.name}>
          <strong>{uz(r.name)}</strong>
          <span>{genderName(r.genderId)}</span>
        </div>
      ),
    },
    {
      key: "range",
      header: "Yosh oralig'i",
      render: (r) => (
        <span className={list.nowrap}>
          {formatAgeRange(r.minAgeMonths, r.maxAgeMonths)}
        </span>
      ),
    },
    { key: "langs", header: "Tillar", hideOnTablet: true, render: (r) => <Langs text={r.name} /> },
    { key: "count", header: "Lekalolar", align: "right", render: (r) => <span className="num">{r.productsCount}</span> },
    { key: "sort", header: "Tartib", align: "right", hideOnTablet: true, render: (r) => <span className="num">{r.sortOrder}</span> },
    { key: "status", header: "Holati", render: (r) => <StatusBadge active={r.isActive} /> },
    {
      key: "actions",
      header: "",
      width: "100px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            { label: "Tahrirlash", icon: "edit", onClick: () => setEditing(r) },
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
    <>
      <div style={{ display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap", marginBottom: 14 }}>
        <select className={list.filter} value={gender} onChange={(e) => setGender(e.target.value)} aria-label="Jins">
          <option value="">Barcha jinslar</option>
          {genders.map((g) => (
            <option key={g.id} value={g.id}>
              {uz(g.name)}
            </option>
          ))}
        </select>
        <Button icon="plus" onClick={() => setEditing("new")}>
          Yangi yosh kategoriyasi
        </Button>
      </div>

      <Table
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        onRowClick={(r) => setEditing(r)}
        emptyIcon="layers"
        emptyText="Yosh kategoriyasi yo'q"
      />

      {editing && (
        <AgeModal
          age={editing === "new" ? undefined : editing}
          genders={genders}
          defaultGender={gender}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>{deleting && uz(deleting.name)}</b> o'chirilsinmi?
          </>
        }
        note="Lekalolar bog'langan kategoriyani o'chirib bo'lmaydi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function AgeModal({
  age,
  genders,
  defaultGender,
  onClose,
}: {
  age?: AgeCategory;
  genders: Gender[];
  defaultGender: string;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState<LocalizedText>(age ? { ...age.name } : emptyText());
  const [genderId, setGenderId] = useState(age?.genderId ?? defaultGender ?? "");
  const [min, setMin] = useState(String(age?.minAgeMonths ?? ""));
  const [max, setMax] = useState(String(age?.maxAgeMonths ?? ""));
  const [sort, setSort] = useState(String(age?.sortOrder ?? 0));
  const [active, setActive] = useState(age?.isActive ?? true);
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: () => {
      const input = {
        genderId,
        name,
        minAgeMonths: Number(min),
        maxAgeMonths: Number(max),
        sortOrder: Number(sort) || 0,
        isActive: active,
      };
      return age ? referencesApi.updateAgeCategory(age.id, input) : referencesApi.createAgeCategory(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["references"] });
      toast.success(age ? "Saqlandi" : "Yosh kategoriyasi qo'shildi");
      onClose();
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.uz.trim()) return setError("O'zbekcha nom majburiy");
    if (!genderId) return setError("Jinsni tanlang");
    if (min === "" || max === "") return setError("Yosh oralig'ini kiriting");
    setError("");
    save.mutate();
  };

  return (
    <Modal open title={age ? "Yosh kategoriyasini tahrirlash" : "Yangi yosh kategoriyasi"} onClose={onClose} size="lg">
      <form className="form-stack" onSubmit={onSubmit} noValidate>
        {(error || save.error) && <Alert tone="danger">{error || getErrorMessage(save.error)}</Alert>}
        <Field label="Jins" required>
          <select value={genderId} onChange={(e) => setGenderId(e.target.value)}>
            <option value="">Tanlang</option>
            {genders.map((g) => (
              <option key={g.id} value={g.id}>
                {uz(g.name)}
              </option>
            ))}
          </select>
        </Field>
        <TranslationsField
          fields={[{ key: "name", label: "Nomi", required: true, maxLength: 60, placeholder: "Masalan: 3–5 yosh" }]}
          values={{ name }}
          onChange={(_, v) => setName(v)}
        />
        <FieldRow cols={3}>
          <Field label="Dan (oy)" required hint={min ? formatAgeMonths(Number(min)) : "Oylarda"}>
            <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="Gacha (oy)" required hint={max ? formatAgeMonths(Number(max)) : "Oylarda"}>
            <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="Tartib" hint="Kichigi oldin">
            <input inputMode="numeric" value={sort} onChange={(e) => setSort(e.target.value.replace(/\D/g, ""))} />
          </Field>
        </FieldRow>
        <Switch checked={active} onChange={setActive} label="Faol" description="Nofaol kategoriya saytdagi filtrda ko'rinmaydi." />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button type="submit" loading={save.isPending} icon="check">
            Saqlash
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ================= Kiyim turlari ================= */

function TypesTab({ types, loading }: { types: ClothingType[]; loading: boolean }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<ClothingType | "new" | null>(null);
  const [deleting, setDeleting] = useState<ClothingType | null>(null);

  const remove = useMutation({
    mutationFn: (id: string) => referencesApi.removeClothingType(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["references"] });
      toast.success("Kiyim turi o'chirildi");
      setDeleting(null);
    },
  });

  const columns: Column<ClothingType>[] = [
    {
      key: "name",
      header: "Nomi",
      mobile: "title",
      render: (r) => (
        <div className={list.name}>
          <strong>{uz(r.name)}</strong>
          <span>{r.slug}</span>
        </div>
      ),
    },
    { key: "langs", header: "Tillar", render: (r) => <Langs text={r.name} /> },
    { key: "count", header: "Lekalolar", align: "right", render: (r) => <span className="num">{r.productsCount}</span> },
    {
      key: "actions",
      header: "",
      width: "100px",
      align: "right",
      mobile: "actions",
      render: (r) => (
        <RowActions
          actions={[
            { label: "Tahrirlash", icon: "edit", onClick: () => setEditing(r) },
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
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <Button icon="plus" onClick={() => setEditing("new")}>
          Yangi kiyim turi
        </Button>
      </div>
      <Table
        columns={columns}
        rows={types}
        rowKey={(r) => r.id}
        loading={loading}
        onRowClick={(r) => setEditing(r)}
        emptyIcon="shirt"
        emptyText="Kiyim turi yo'q"
      />
      {editing && <TypeModal type={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={deleting !== null}
        message={
          <>
            <b>{deleting && uz(deleting.name)}</b> o'chirilsinmi?
          </>
        }
        note="Lekalolar bog'langan turni o'chirib bo'lmaydi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function TypeModal({ type, onClose }: { type?: ClothingType; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState<LocalizedText>(type ? { ...type.name } : emptyText());
  const [slug, setSlug] = useState(type?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!type);
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: () => (type ? referencesApi.updateClothingType(type.id, { slug, name }) : referencesApi.createClothingType({ slug, name })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["references"] });
      toast.success(type ? "Saqlandi" : "Kiyim turi qo'shildi");
      onClose();
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.uz.trim()) return setError("O'zbekcha nom majburiy");
    if (!slug) return setError("Slug majburiy");
    setError("");
    save.mutate();
  };

  return (
    <Modal open title={type ? "Kiyim turini tahrirlash" : "Yangi kiyim turi"} onClose={onClose} size="lg">
      <form className="form-stack" onSubmit={onSubmit} noValidate>
        {(error || save.error) && <Alert tone="danger">{error || getErrorMessage(save.error)}</Alert>}
        <TranslationsField
          fields={[{ key: "name", label: "Nomi", required: true, maxLength: 60, placeholder: "Masalan: Ko'ylak" }]}
          values={{ name }}
          onChange={(_, v) => {
            setName(v);
            if (!slugTouched) setSlug(slugify(v.uz));
          }}
        />
        <Field label="Slug" required hint="Saytdagi filtr manzilida ishlatiladi: ?type=...">
          <input
            value={slug}
            spellCheck={false}
            onChange={(e) => {
              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              setSlugTouched(true);
            }}
          />
        </Field>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button type="submit" loading={save.isPending} icon="check">
            Saqlash
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ================= Jins va fasllar (seed) ================= */

function FixedTab({ genders, seasons, loading }: { genders: Gender[]; seasons: Season[]; loading: boolean }) {
  type Row = { id: string; kind: string; slug: string; name: LocalizedText };
  const rows: Row[] = [
    ...genders.map((g) => ({ id: g.id, kind: "Jins", slug: g.slug, name: g.name })),
    ...seasons.map((s) => ({ id: s.id, kind: "Fasl", slug: s.slug, name: s.name })),
  ];
  const columns: Column<Row>[] = [
    { key: "kind", header: "Turi", render: (r) => <Badge tone={r.kind === "Jins" ? "primary" : "violet"}>{r.kind}</Badge> },
    ...LANGS.map(
      (l): Column<Row> => ({
        key: l,
        header: LANG_LABELS[l].name,
        mobile: l === "uz" ? "title" : undefined,
        render: (r) => r.name[l] || <span className={list.muted}>—</span>,
      }),
    ),
    { key: "slug", header: "Slug", hideOnTablet: true, render: (r) => <code>{r.slug}</code> },
  ];
  return (
    <>
      <div className={list.alert}>
        <Alert tone="info">
          Jinslar (3 ta) va fasllar (4 ta) backend seed'i bilan yoziladi va admin paneldan o'zgarmaydi — sayt mantig'i ularga bog'langan.
        </Alert>
      </div>
      <Table columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} emptyText="Ma'lumot yo'q" />
    </>
  );
}
