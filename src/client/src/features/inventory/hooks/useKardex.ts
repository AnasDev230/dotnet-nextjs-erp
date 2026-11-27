import { useQuery } from "@tanstack/react-query";
import { fetchKardex } from "../api/stock-movements";
import type { KardexQuery } from "../types/stock-movement.types";

export function useKardex(
  params: KardexQuery,
  options: { enabled?: boolean } = {}
) {
  return useQuery({
    queryKey: ["stock-movements", "kardex", params],
    queryFn: () => fetchKardex(params),
    ...options,
  });
}
