import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/api/products";
import { Alert } from "@/components/Alert/Alert";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { ImageGrid } from "@/components/ImageGrid/ImageGrid";
import { useToast } from "@/components/Toast/toast";
import type { ProductImage } from "@/types/domain";
import { getErrorMessage } from "@/utils/errors";
import { useUploadBatch } from "@/utils/useUploadBatch";
import styles from "./Sections.module.scss";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const MAX = 4;

/** Ochiq rasmlar: saytda hammaga ko'rinadi (wwwroot/uploads/products) */
export function ImagesSection({ productId, images }: { productId: string; images: ProductImage[] }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [localError, setLocalError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["products"] });
  const sorted = [...images].sort((a, b) => Number(b.isMain) - Number(a.isMain) || a.sortOrder - b.sortOrder);

  const batch = useUploadBatch(
    async (file) => {
      await productsApi.addImage(productId, file);
    },
    refresh,
    "rasm",
  );

  const makeMain = useMutation({
    mutationFn: (imageId: string) => productsApi.setMainImage(productId, imageId),
    onSuccess: () => {
      refresh();
      toast.success("Asosiy rasm o'zgartirildi");
    },
  });

  const remove = useMutation({
    mutationFn: (imageId: string) => productsApi.removeImage(productId, imageId),
    onSuccess: () => {
      refresh();
      toast.success("Rasm o'chirildi");
      setDeleting(null);
    },
  });

  const onFiles = (list: File[]) => {
    const bad = list.find((f) => !ACCEPT.includes(f.type));
    if (bad) return setLocalError(`"${bad.name}" mos emas. JPG, PNG yoki WEBP kerak`);
    if (images.length + list.length > MAX) return setLocalError(`Ko'pi bilan ${MAX} ta rasm. Hozir ${images.length} ta bor`);
    setLocalError("");
    batch.upload(list);
  };

  const errors = [localError, makeMain.error && getErrorMessage(makeMain.error), ...batch.failures].filter(Boolean) as string[];

  return (
    <Card
      id="images"
      title={
        <>
          Ochiq rasmlar{" "}
          <span className={styles.count}>
            {images.length}/{MAX}
          </span>
        </>
      }
      description="Saytdagi kartochka va lekalo sahifasida hammaga ko'rinadi. Odatda 1–2 ta: tayyor kiyim va lekalo sxemasi."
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

      {images.length < MAX && (
        <Dropzone
          accept={ACCEPT}
          onFiles={onFiles}
          title="Rasm yuklash"
          hint="JPG, PNG, WEBP · birinchisi asosiy bo'ladi (katalogda chiqadi)"
          icon="image"
          busy={batch.busy}
          busyText={batch.busyText}
          compact={images.length > 0}
        />
      )}
      {images.length === 0 && !batch.busy && (
        <div className={styles.alert}>
          <Alert tone="warning">Rasm yo'q — saytdagi kartochkada bo'sh joy ko'rinadi.</Alert>
        </div>
      )}
      {sorted.length > 0 && (
        <ImageGrid
          images={sorted.map((i) => ({ id: i.id, url: i.path, isMain: i.isMain }))}
          busyId={makeMain.isPending ? makeMain.variables : undefined}
          onMakeMain={(img) => makeMain.mutate(img.id)}
          onDelete={(img) => {
            remove.reset();
            setDeleting(img.id);
          }}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        message="Bu rasm o'chirilsinmi?"
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
