import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/api/products";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { Icon } from "@/components/Icon/Icon";
import { useToast } from "@/components/Toast/toast";
import type { ProductFile } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { formatBytes, formatDate } from "@/utils/format";
import { useUploadBatch } from "@/utils/useUploadBatch";
import styles from "./Sections.module.scss";

const ACCEPT = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

/** Yopiq fayllar: to'liq lekalo (PDF yoki rasm). Faqat sotib olgan xaridor yuklab oladi (private storage). */
export function FilesSection({ productId, files }: { productId: string; files: ProductFile[] }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [localError, setLocalError] = useState("");
  const [deleting, setDeleting] = useState<ProductFile | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["products"] });

  const batch = useUploadBatch(
    async (file) => {
      await productsApi.addFile(productId, file);
    },
    refresh,
    "fayl",
  );

  const remove = useMutation({
    mutationFn: (fileId: string) => productsApi.removeFile(productId, fileId),
    onSuccess: () => {
      refresh();
      toast.success("Fayl o'chirildi");
      setDeleting(null);
    },
  });

  const onFiles = (list: File[]) => {
    const bad = list.find((f) => !ACCEPT.includes(f.type));
    if (bad) return setLocalError(`"${bad.name}" mos emas. PDF yoki rasm (JPG, PNG, WEBP) kerak`);
    setLocalError("");
    batch.upload(list);
  };

  const errors = [localError, ...batch.failures].filter(Boolean) as string[];

  return (
    <Card
      id="files"
      title={
        <>
          Yopiq fayllar <span className={styles.count}>{files.length}</span>
        </>
      }
      description="To'liq lekalo. Saytda ko'rinmaydi — faqat sotib olgan (yoki tekin olgan) xaridor yuklab oladi."
    >
      {errors.length > 0 && (
        <div className={styles.alert}>
          <Alert tone="danger">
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

      <Dropzone
        accept={ACCEPT}
        onFiles={onFiles}
        title="Lekalo faylini yuklash"
        hint="PDF yoki rasm · yopiq saqlanadi, to'g'ridan-to'g'ri havola bilan ochilmaydi"
        icon="lock"
        busy={batch.busy}
        busyText={batch.busyText}
        compact={files.length > 0}
      />

      {files.length === 0 && !batch.busy && (
        <div className={styles.alert}>
          <Alert tone="warning">Fayl yo'q — xaridor sotib olsa ham yuklab ololmaydi.</Alert>
        </div>
      )}

      {files.length > 0 && (
        <ul className={styles.fileList}>
          {files.map((f) => (
            <li key={f.id} className={styles.fileRow}>
              <span className={styles.fileIcon}>
                <Icon name={f.fileType === "Pdf" ? "file" : "image"} size={18} />
              </span>
              <span className={styles.fileName}>
                <strong title={f.originalName}>{f.originalName}</strong>
                <span>
                  {f.fileType === "Pdf" ? "PDF" : "Rasm"} · {formatBytes(f.sizeBytes)} · {formatDate(f.createdAt)}
                </span>
              </span>
              <span className={styles.fileActions}>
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
        message={
          <>
            <b>{deleting?.originalName}</b> o'chirilsinmi?
          </>
        }
        note="Sotib olganlar bu faylni boshqa yuklab ololmaydi."
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
