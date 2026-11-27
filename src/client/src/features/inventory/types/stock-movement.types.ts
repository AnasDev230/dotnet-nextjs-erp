export interface StockMovementListItem {
  id: string;
  movementDate: string;
  movementType: string;
  referenceType: string;
  referenceId: string;
  productId: string;
  productName: string;
  productSku: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  /** Only populated by the Kardex endpoint. */
  runningBalance: number | null;
  notes: string | null;
}

export interface KardexResult {
  openingBalance: number;
  closingBalance: number;
  items: StockMovementListItem[];
}

export interface StockMovementQuery {
  page?: number;
  pageSize?: number;
  productId?: string;
  warehouseId?: string;
  movementType?: string;
  referenceType?: string;
  from?: string;
  to?: string;
}

export interface KardexQuery {
  productId: string;
  warehouseId?: string;
  from?: string;
  to?: string;
}
