import { useEffect } from "react";

const SUFFIX = "D&S Admin";

/** Brauzer tabidagi nom: "Lekalolar · D&S Admin" */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX;
  }, [title]);
}
