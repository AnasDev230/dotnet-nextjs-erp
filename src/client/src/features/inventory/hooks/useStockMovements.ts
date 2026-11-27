import { useQuery } from "@tanstack/react-query";
import {
  fetchStockMovements,
} from "../api/stock-movements";
import type { StockMovementQuery } from "../types/stock-movement.types";

export function useStockMovements(
  params: StockMovementQuery = {},
  options: { enabled?: boolean } = {}
) {
  return useQuery({
    queryKey: ["stock-movements", params],
    queryFn: () => fetchStockMovements(params),
    ...options,
  });
}
