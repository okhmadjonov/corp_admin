import { useEffect } from "react";

const SUFFIX = "sololearn.uz Admin";

/** Brauzer tabidagi nom: "Kiyimlar · sololearn.uz Admin" */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX;
  }, [title]);
}
