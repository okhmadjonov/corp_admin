import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clothesApi } from "@/api/clothes";
import { uploadsApi } from "@/api/uploads";
import { Alert } from "@/components/Alert/Alert";
import { Card } from "@/components/Card/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog/ConfirmDialog";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { ImageGrid, type GridImage } from "@/components/ImageGrid/ImageGrid";
import { useToast } from "@/components/Toast/toast";
import type { ClothesImage } from "@/types/clothes";
import { getErrorMessage } from "@/utils/errors";
import { useUploadBatch } from "@/utils/useUploadBatch";
import styles from "./Sections.module.scss";

interface Props {
  clothesId: number;
  images: ClothesImage[];
}

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export function ImagesSection({ clothesId, images }: Props) {
  const qc = useQueryClient();
  const toast = useToast();
  const [localError, setLocalError] = useState("");
  const [deleting, setDeleting] = useState<ClothesImage | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["clothes"] });

  const sorted = [...images].sort(
    (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order || a.id - b.id,
  );

  const batch = useUploadBatch(
    async (file, firstSuccess, index) => {
      const uploaded = await uploadsApi.upload(file);
      await clothesApi.addImage(clothesId, {
        url: uploaded.url,
        sort_order: images.length + index,
        // birinchi yuklangan rasm avtomatik asosiy bo'ladi
        is_main: images.length === 0 && firstSuccess,
      });
    },
    refresh,
    "rasm",
  );

  const makeMain = useMutation({
    mutationFn: (img: ClothesImage) =>
      clothesApi.updateImage(clothesId, img.id, {
        url: img.url,
        sort_order: img.sort_order,
        is_main: true,
      }),
    onSuccess: () => {
      refresh();
      toast.success("Asosiy rasm o'zgartirildi");
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => clothesApi.removeImage(clothesId, id),
    onSuccess: () => {
      refresh();
      toast.success("Rasm o'chirildi");
      setDeleting(null);
    },
  });

  const onFiles = (files: File[]) => {
    const bad = files.find((f) => !ALLOWED.includes(f.type));
    if (bad) {
      setLocalError(`"${bad.name}" mos emas. Faqat JPG, PNG yoki WEBP yuklash mumkin`);
      return;
    }
    setLocalError("");
    batch.upload(files);
  };

  const errors = [
    localError,
    makeMain.error && getErrorMessage(makeMain.error),
    ...batch.failures,
  ].filter(Boolean) as string[];

  const find = (img: GridImage) => images.find((i) => i.id === img.id)!;

  return (
    <Card
      id="images"
      title={
        <>
          Rasmlar <span className={styles.count}>{images.length}</span>
        </>
      }
      description="Birinchi rasm — asosiy (katalog kartochkasida chiqadi). Yulduzcha bilan almashtiring."
    >
      <Dropzone
        accept={ALLOWED}
        onFiles={onFiles}
        title="Rasm yuklash"
        hint="Bosing yoki shu yerga sudrab tashlang · JPG, PNG, WEBP · bir nechta bo'lishi mumkin"
        icon="image"
        busy={batch.busy}
        busyText={batch.busyText}
        compact={images.length > 0}
      />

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

      {sorted.length > 0 && (
        <ImageGrid
          images={sorted}
          busyId={makeMain.isPending ? makeMain.variables?.id : undefined}
          onMakeMain={(img) => makeMain.mutate(find(img))}
          onDelete={(img) => {
            remove.reset();
            setDeleting(find(img));
          }}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        message="Bu rasm o'chirilsinmi?"
        note={deleting?.is_main ? "Bu asosiy rasm. O'chirgandan keyin boshqa rasmni asosiy qilib belgilang." : undefined}
        pending={remove.isPending}
        error={remove.error ? getErrorMessage(remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
