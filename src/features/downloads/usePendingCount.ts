import { useQuery } from "@tanstack/react-query";
import { downloadsApi } from "@/api/downloads";

/** Javob kutayotgan yuklab olish so'rovlari soni (menyudagi belgi uchun), har daqiqada yangilanadi */
export function usePendingCount() {
  const { data } = useQuery({
    queryKey: ["downloads", "pending-count"],
    queryFn: () => downloadsApi.list({ status: "pending", limit: 1, offset: 0 }).then((p) => p.total),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  return data ?? 0;
}
