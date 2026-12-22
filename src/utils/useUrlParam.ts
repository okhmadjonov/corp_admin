import { useSearchParams } from "react-router-dom";

/** Bitta filtr qiymati URL'da (?status=Pending). O'zgarsa sahifa 1 ga qaytadi. */
export function useUrlParam<T extends string = string>(key: string): [T | "", (v: string) => void] {
  const [params, setParams] = useSearchParams();
  const value = (params.get(key) ?? "") as T | "";
  const set = (v: string) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (v) p.set(key, v);
        else p.delete(key);
        p.delete("page");
        return p;
      },
      { replace: true },
    );
  return [value, set];
}
