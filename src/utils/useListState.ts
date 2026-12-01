import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebouncedValue } from "./useDebouncedValue";

const SIZES = [10, 20, 50, 100];

/**
 * Ro'yxat holati URL'da: ?q=palto&page=2&size=50
 * Sahifa yangilansa, havola ulashilsa yoki "orqaga" bosilsa — holat saqlanadi.
 * `page` ichkarida 0 dan, URL'da 1 dan boshlanadi.
 */
export function useListState(defaultSize = 20) {
  const [params, setParams] = useSearchParams();

  const q = params.get("q") ?? "";
  const page = Math.max(0, (Number(params.get("page")) || 1) - 1);
  const sizeParam = Number(params.get("size"));
  const size = SIZES.includes(sizeParam) ? sizeParam : defaultSize;

  const update = useCallback(
    (next: { q?: string; page?: number; size?: number }) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          const set = (key: string, value: string | null) => (value ? p.set(key, value) : p.delete(key));
          if (next.q !== undefined) set("q", next.q.trim());
          if (next.page !== undefined) set("page", next.page > 0 ? String(next.page + 1) : null);
          if (next.size !== undefined) set("size", next.size !== defaultSize ? String(next.size) : null);
          return p;
        },
        { replace: true },
      );
    },
    [setParams, defaultSize],
  );

  // input darhol yangilanadi, URL (va so'rov) esa yozib bo'lgach
  const [search, setSearch] = useState(q);
  const debounced = useDebouncedValue(search);

  // URL tashqaridan o'zgarsa (orqaga tugmasi) — input ham moslashadi
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    if (q !== debounced.trim()) setSearch(q);
  }

  useEffect(() => {
    if (debounced.trim() !== q) update({ q: debounced, page: 0 });
  }, [debounced, q, update]);

  return {
    q,
    page,
    size,
    search,
    setSearch,
    /** qidiruv kiritilgan, lekin hali so'rov ketmagan */
    typing: search.trim() !== q,
    setPage: (p: number) => {
      update({ page: p });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    setSize: (s: number) => update({ size: s, page: 0 }),
  };
}
