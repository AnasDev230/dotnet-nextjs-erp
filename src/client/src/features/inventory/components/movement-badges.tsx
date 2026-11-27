"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

type Translate = (key: string) => string;

const MOVEMENT_TYPE_KEYS: Record<string, string> = {
  Purchase: "inventory.movements.types.purchase",
  Sale: "inventory.movements.types.sale",
  Transfer: "inventory.movements.types.transfer",
  Adjustment: "inventory.movements.types.adjustment",
  SalesReservation: "inventory.movements.types.salesReservation",
  SalesRelease: "inventory.movements.types.salesRelease",
  SaleReversal: "inventory.movements.types.saleReversal",
};

const MOVEMENT_TYPE_STYLES: Record<string, string> = {
  Purchase: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  SaleReversal: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  Sale: "bg-red-500/10 text-red-600 border-red-500/20",
  Transfer: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Adjustment: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  SalesReservation: "bg-muted text-muted-foreground border-border",
  SalesRelease: "bg-muted text-muted-foreground border-border",
};

const REFERENCE_TYPE_KEYS: Record<string, string> = {
  GoodsReceipt: "inventory.movements.references.goodsReceipt",
  Invoice: "inventory.movements.references.invoice",
  SalesOrder: "inventory.movements.references.salesOrder",
  StockTransfer: "inventory.movements.references.stockTransfer",
  StockAdjustment: "inventory.movements.references.stockAdjustment",
  PurchaseReturn: "inventory.movements.references.purchaseReturn",
  SalesReturn: "inventory.movements.references.salesReturn",
  InventoryLevel: "inventory.movements.references.inventoryLevel",
};

/** Falls back to the raw value so an unknown type never breaks the UI. */
export function movementTypeLabel(type: string, t: Translate): string {
  const key = MOVEMENT_TYPE_KEYS[type];
  return key ? t(key) : type;
}

/** Falls back to the raw value so an unknown type never breaks the UI. */
export function referenceTypeLabel(type: string, t: Translate): string {
  const key = REFERENCE_TYPE_KEYS[type];
  return key ? t(key) : type;
}

export function MovementTypeBadge({
  type,
  t,
}: {
  type: string;
  t: Translate;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "whitespace-nowrap",
        MOVEMENT_TYPE_STYLES[type] ?? "bg-muted text-muted-foreground border-border"
      )}
    >
      {movementTypeLabel(type, t)}
    </Badge>
  );
}

function referenceHref(
  referenceType: string,
  referenceId: string,
  productId: string
): string | null {
  switch (referenceType) {
    case "Invoice":
      return `/finance/invoices/${referenceId}`;
    case "SalesOrder":
      return `/sales/orders/${referenceId}`;
    case "GoodsReceipt":
      return `/purchasing/receipts/${referenceId}`;
    case "StockTransfer":
      return `/inventory/stock-transfers/${referenceId}`;
    case "PurchaseReturn":
      return `/purchasing/returns/${referenceId}`;
    case "SalesReturn":
      return `/sales/returns/${referenceId}`;
    case "StockAdjustment":
      return "/inventory/adjustments";
    case "InventoryLevel":
      return `/inventory/levels?productId=${productId}`;
    default:
      return null;
  }
}

export function ReferenceLink({
  referenceType,
  referenceId,
  productId,
  t,
}: {
  referenceType: string;
  referenceId: string;
  productId: string;
  t: Translate;
}) {
  const label = referenceTypeLabel(referenceType, t);
  const href = referenceHref(referenceType, referenceId, productId);

  if (!href) {
    return <span className="text-sm text-muted-foreground">{label}</span>;
  }

  return (
    <Link
      href={href}
      className="text-sm text-primary hover:underline underline-offset-4"
    >
      {label}
    </Link>
  );
}
