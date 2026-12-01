import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/Toast/toast";
import { getErrorMessage } from "./errors";

interface Result {
  ok: number;
  failed: string[];
}

/**
 * Fayllarni birma-bir yuklaydi: jarayon ("2 / 5"), bittasi xato bo'lsa qolganlari davom etadi.
 * `run(file, firstSuccess, index)` — firstSuccess: bu partiyada hali birorta fayl muvaffaqiyatli yuklanmagan
 * (asosiy rasmni belgilash uchun).
 */
export function useUploadBatch(
  run: (file: File, firstSuccess: boolean, index: number) => Promise<void>,
  onSettled: () => void,
  noun = "fayl",
) {
  const toast = useToast();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failures, setFailures] = useState<string[]>([]);

  const mutation = useMutation({
    mutationFn: async (files: File[]): Promise<Result> => {
      const failed: string[] = [];
      let ok = 0;
      for (const [i, file] of files.entries()) {
        setProgress({ done: i, total: files.length });
        try {
          await run(file, ok === 0, i);
          ok += 1;
        } catch (err) {
          failed.push(`${file.name}: ${getErrorMessage(err)}`);
        }
      }
      return { ok, failed };
    },
    onMutate: () => setFailures([]),
    onSuccess: ({ ok, failed }) => {
      setFailures(failed);
      if (ok > 0) toast.success(ok === 1 ? `1 ta ${noun} yuklandi` : `${ok} ta ${noun} yuklandi`);
      if (failed.length > 0) toast.error(`${failed.length} ta ${noun} yuklanmadi`);
    },
    onSettled: () => {
      setProgress(null);
      onSettled();
    },
  });

  return {
    upload: (files: File[]) => mutation.mutate(files),
    busy: mutation.isPending,
    busyText: progress ? `${progress.done + 1} / ${progress.total} yuklanmoqda...` : undefined,
    failures,
    clearFailures: () => setFailures([]),
  };
}
