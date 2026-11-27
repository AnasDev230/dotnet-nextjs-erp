import apiClient from "@/lib/api-client";
import type { ApiResponse } from "@/types/auth";
import type { PagedResult } from "../types/product.types";
import type {
  KardexQuery,
  KardexResult,
  StockMovementListItem,
  StockMovementQuery,
} from "../types/stock-movement.types";

export async function fetchStockMovements(
  params: StockMovementQuery = {}
): Promise<PagedResult<StockMovementListItem>> {
  const response = await apiClient.get<
    ApiResponse<PagedResult<StockMovementListItem>>
  >("/stock-movements", { params });
  return response.data.data;
}

export async function fetchKardex(
  params: KardexQuery
): Promise<KardexResult> {
  const response = await apiClient.get<ApiResponse<KardexResult>>(
    "/stock-movements/kardex",
    { params }
  );
  return response.data.data;
}

export async function fetchStockMovementTypes(): Promise<string[]> {
  const response = await apiClient.get<ApiResponse<string[]>>(
    "/stock-movements/filters/types"
  );
  return response.data.data;
}

export async function fetchStockMovementReferenceTypes(): Promise<string[]> {
  const response = await apiClient.get<ApiResponse<string[]>>(
    "/stock-movements/filters/references"
  );
  return response.data.data;
}
