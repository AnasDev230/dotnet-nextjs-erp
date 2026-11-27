"use client";

import Link from "next/link";
import { History } from "lucide-react";
import { Button } from "@/components/ui";
import { useTranslation } from "@/hooks/use-translation";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { StockMovementListItem } from "../types/stock-movement.types";
import { MovementTypeBadge, ReferenceLink } from "./movement-badges";

interface StockMovementsTableProps {
  movements: StockMovementListItem[];
  isLoading: boolean;
  /** Kardex mode: hides the product column and shows the running balance. */
  showBalance: boolean;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const COLUMN_COUNT = 8;

function SkeletonRow({ columns }: { columns: number }) {
  return (
    <tr className="border-b">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-muted animate-pulse rounded" />
        </td>
      ))}
    </tr>
  );
}

function SignedQuantity({ quantity }: { quantity: number }) {
  const isPositive = quantity > 0;
  const isNegative = quantity < 0;

  return (
    <span
      className={cn(
        "tabular-nums font-medium",
        isPositive && "text-emerald-600",
        isNegative && "text-red-600",
        !isPositive && !isNegative && "text-muted-foreground"
      )}
    >
      {isPositive ? "+" : ""}
      {formatNumber(quantity)}
    </span>
  );
}

export default function StockMovementsTable({
  movements,
  isLoading,
  showBalance,
  page,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
}: StockMovementsTableProps) {
  const { t, language } = useTranslation();
  const columnCount = showBalance ? COLUMN_COUNT + 1 : COLUMN_COUNT;

  const header = (
    <thead className="bg-muted/50 text-muted-foreground text-xs font-medium uppercase tracking-wider">
      <tr>
        <th className="px-4 py-3 text-start">{t("inventory.movements.date")}</th>
        <th className="px-4 py-3 text-start">{t("inventory.movements.type")}</th>
        {!showBalance && (
          <th className="px-4 py-3 text-start">{t("inventory.movements.product")}</th>
        )}
        <th className="px-4 py-3 text-start">{t("inventory.movements.warehouse")}</th>
        <th className="px-4 py-3 text-start">{t("inventory.movements.quantity")}</th>
        <th className="px-4 py-3 text-start">{t("inventory.movements.unitCost")}</th>
        <th className="px-4 py-3 text-start">{t("inventory.movements.totalCost")}</th>
        <th className="px-4 py-3 text-start">{t("inventory.movements.reference")}</th>
        {showBalance && (
          <th className="px-4 py-3 text-start">{t("inventory.movements.balance")}</th>
        )}
      </tr>
    </thead>
  );

  if (isLoading) {
    return (
      <div className="rounded-md border border-border overflow-x-auto">
        <table className="w-full">
          {header}
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonRow key={i} columns={columnCount} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (movements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center rounded-md border border-border">
        <div className="rounded-full bg-muted p-4 mb-4">
          <History className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-1">
          {t("inventory.movements.emptyTitle")}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t("inventory.movements.emptyDescription")}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border">
      <div className="overflow-x-auto">
        <table className="w-full">
          {header}
          <tbody>
            {movements.map((movement) => (
              <tr
                key={movement.id}
                className="hover:bg-muted/30 transition-colors border-b last:border-0"
              >
                <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                  {formatDateTime(movement.movementDate, language)}
                </td>
                <td className="px-4 py-3 text-sm">
                  <MovementTypeBadge type={movement.movementType} t={t} />
                </td>
                {!showBalance && (
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col">
                      <Link
                        href={`/inventory/products/${movement.productId}`}
                        className="font-medium hover:underline underline-offset-4"
                      >
                        {movement.productName}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {movement.productSku}
                      </span>
                    </div>
                  </td>
                )}
                <td className="px-4 py-3 text-sm">{movement.warehouseName}</td>
                <td className="px-4 py-3 text-sm">
                  <SignedQuantity quantity={movement.quantity} />
                </td>
                <td className="px-4 py-3 text-sm tabular-nums">
                  {formatCurrency(movement.unitCost, language)}
                </td>
                <td className="px-4 py-3 text-sm tabular-nums">
                  {formatCurrency(movement.totalCost, language)}
                </td>
                <td className="px-4 py-3 text-sm">
                  <ReferenceLink
                    referenceType={movement.referenceType}
                    referenceId={movement.referenceId}
                    productId={movement.productId}
                    t={t}
                  />
                </td>
                {showBalance && (
                  <td className="px-4 py-3 text-sm tabular-nums font-medium">
                    {movement.runningBalance === null
                      ? "—"
                      : formatNumber(movement.runningBalance)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
          <span>
            {t("common.showing")} {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)}{" "}
            {t("common.of")} {totalCount}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              {t("common.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              {t("common.next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
