import { useQuery } from "@tanstack/react-query";
import {
  fetchStockMovementReferenceTypes,
  fetchStockMovementTypes,
} from "../api/stock-movements";

export function useStockMovementTypes() {
  return useQuery({
    queryKey: ["stock-movement-filters", "types"],
    queryFn: fetchStockMovementTypes,
    staleTime: 10 * 60 * 1000,
  });
}

export function useStockMovementReferenceTypes() {
  return useQuery({
    queryKey: ["stock-movement-filters", "reference-types"],
    queryFn: fetchStockMovementReferenceTypes,
    staleTime: 10 * 60 * 1000,
  });
}
