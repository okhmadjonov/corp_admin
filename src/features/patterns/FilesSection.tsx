import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patternsApi } from "@/api/patterns";
import { uploadsApi } from "@/api/uploads";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { Icon } from "@/components/Icon/Icon";
import { ImageGrid, type GridImage } from "@/components/ImageGrid/ImageGrid";
import { useToast } from "@/components/Toast/toast";
import type { FileKind, PatternFile } from "@/types/patterns";
import { getErrorMessage } from "@/utils/errors";
import { useUploadBatch } from "@/utils/useUploadBatch";
import styles from "@/features/clothes/Sections.module.scss";

interface Props {
  patternId: number;
  files: PatternFile[];
}

const ALLOWED: Record<FileKind, string[]> = {
  preview: ["image/jpeg", "image/png", "image/webp"],
  download: ["application/pdf"],
};

const fileName = (url: string) => url.split("/").pop() ?? url;

export function FilesSection({ patternId, files }: Props) {
  const qc = useQueryClient();
  const toast = useToast();
  const [localError, setLocalError] = useState("");
  const [deleting, setDeleting] = useState<PatternFile | null>(null);
  const [viewError, setViewError] = useState("");
  const [opening, setOpening] = useState<number | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["patterns"] });

  const previews = files
    .filter((f) => f.kind === "preview")
    .sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order || a.id - b.id);
  const downloads = files.filter((f) => f.kind === "download");

  const uploader = (kind: FileKind) => {
    const existing = files.filter((f) => f.kind === kind).length;
    return async (file: File, firstSuccess: boolean, index: number) => {
      const uploaded = await uploadsApi.upload(file);
      await patternsApi.addFile(patternId, {
        url: uploaded.url,
        kind,
        file_type: uploaded.file_type,
        sort_order: existing + index,
        // faqat birinchi preview rasm asosiy bo'ladi
        is_main: kind === "preview" && existing === 0 && firstSuccess,
      });
    };
  };

  const previewBatch = useUploadBatch(uploader("preview"), refresh, "rasm");
  const pdfBatch = useUploadBatch(uploader("download"), refresh, "PDF");

  const makeMain = useMutation({
    mutationFn: (f: PatternFile) =>
      patternsApi.updateFile(patternId, f.id, {
        url: f.url,
        kind: f.kind,
        file_type: f.file_type,
        sort_order: f.sort_order,
        is_main: true,
      }),
    onSuccess: () => {
      refresh();
      toast.success("Asosiy rasm o'zgartirildi");
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => patternsApi.removeFile(patternId, id),
    onSuccess: () => {
      refresh();
      toast.success("Fayl o'chirildi");
      setDeleting(null);
    },
  });

  const onFiles = (kind: FileKind) => (list: File[]) => {
    const bad = list.find((f) => !ALLOWED[kind].includes(f.type));
    if (bad) {
      setLocalError(
        kind === "preview"
          ? `"${bad.name}" mos emas. Preview uchun JPG, PNG yoki WEBP kerak`
          : `"${bad.name}" mos emas. Yuklab olinadigan fayl PDF bo'lishi kerak`,
      );
      return;
    }
    setLocalError("");
    (kind === "preview" ? previewBatch : pdfBatch).upload(list);
  };

  const openPdf = async (f: PatternFile) => {
    setViewError("");
    setOpening(f.id);
    // oyna darrov (bosish paytida) ochiladi, aks holda brauzer popup'ni bloklaydi
    const win = window.open("", "_blank");
    try {
      const blob = await patternsApi.fileContent(patternId, f.id);
      const url = URL.createObjectURL(blob);
      if (win) win.location.href = url;
      else window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      win?.close();
      setViewError(getErrorMessage(err, "PDF'ni ochib bo'lmadi"));
    } finally {
      setOpening(null);
    }
  };

  const errors = [
    localError,
    viewError,
    makeMain.error && getErrorMessage(makeMain.error),
    ...previewBatch.failures,
    ...pdfBatch.failures,
  ].filter(Boolean) as string[];

  const find = (img: GridImage) => files.find((f) => f.id === img.id)!;

  return (
    <Card
      id="files"
      title={
        <>
          Fayllar <span className={styles.count}>{files.length}</span>
        </>
      }
      description="Preview rasmlar saytda hammaga ko'rinadi. PDF yopiq — faqat admin ko'ra oladi."
    >
      {errors.length > 0 && (
        <div className={styles.alert}>
          <Alert tone="danger" title={errors.length > 1 ? "Ba'zi amallar bajarilmadi" : undefined}>
            {errors.length === 1 ? (
              errors[0]
            ) : (
              <ul className={styles.errorList}>
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
          </Alert>
        </div>
      )}

      {/* ---------- preview ---------- */}
      <h3 className={styles.subtitle}>
        <Icon name="image" size={16} />
        Preview rasmlar <span className={styles.count}>{previews.length}</span>
      </h3>
      <Dropzone
        accept={ALLOWED.preview}
        onFiles={onFiles("preview")}
        title="Preview rasm yuklash"
        hint="JPG, PNG, WEBP · birinchisi asosiy bo'ladi (katalogda chiqadi)"
        icon="image"
        busy={previewBatch.busy}
        busyText={previewBatch.busyText}
        compact={previews.length > 0}
      />
      {previews.length === 0 && !previewBatch.busy && (
        <div className={styles.alert}>
          <Alert tone="warning">Preview rasm yo'q — saytdagi kartochkada rasm chiqmaydi.</Alert>
        </div>
      )}
      {previews.length > 0 && (
        <ImageGrid
          images={previews}
          busyId={makeMain.isPending ? makeMain.variables?.id : undefined}
          onMakeMain={(img) => makeMain.mutate(find(img))}
          onDelete={(img) => {
            remove.reset();
            setDeleting(find(img));
          }}
        />
      )}

      <div className={styles.divider} />

      {/* ---------- PDF ---------- */}
      <h3 className={styles.subtitle}>
        <Icon name="lock" size={16} />
        Yuklab olinadigan PDF <span className={styles.count}>{downloads.length}</span>
      </h3>
      <Dropzone
        accept={ALLOWED.download}
        onFiles={onFiles("download")}
        title="PDF yuklash"
        hint="Faqat PDF · yopiq saqlanadi, /media orqali ochilmaydi"
        icon="file"
        busy={pdfBatch.busy}
        busyText={pdfBatch.busyText}
        compact
      />
      {downloads.length > 0 && (
        <ul className={styles.fileList}>
          {downloads.map((f, i) => (
            <li key={f.id} className={styles.fileRow}>
              <span className={styles.fileIcon}>
                <Icon name="file" size={18} />
              </span>
              <span className={styles.fileName}>
                <strong title={fileName(f.url)}>{fileName(f.url)}</strong>
                <span>PDF · {i + 1}-fayl</span>
              </span>
              <span className={styles.fileActions}>
                <Button
                  size="sm"
                  variant="secondary"
                  icon="eye"
                  loading={opening === f.id}
                  onClick={() => openPdf(f)}
                >
                  Ko'rish
                </Button>
                <Button
                  size="sm"
                  variant="dangerGhost"
                  icon="trash"
                  onClick={() => {
                    remove.reset();
                    setDeleting(f);
                  }}
                >
                  O'chirish
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleting !== null}
        message={deleting?.kind === "download" ? "Bu PDF fayl o'chirilsinmi?" : "Bu rasm o'chirilsinmi?"}
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
