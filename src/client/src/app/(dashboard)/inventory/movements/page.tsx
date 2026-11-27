"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { History, Loader2 } from "lucide-react";
import { Button, Card, CardContent } from "@/components/ui";
import StockMovementsTable from "@/features/inventory/components/StockMovementsTable";
import StockMovementFilters from "@/features/inventory/components/StockMovementFilters";
import { useStockMovements } from "@/features/inventory/hooks/useStockMovements";
import { useKardex } from "@/features/inventory/hooks/useKardex";
import {
  useStockMovementReferenceTypes,
  useStockMovementTypes,
} from "@/features/inventory/hooks/useStockMovementFilters";
import { useProducts } from "@/features/inventory/hooks/useProducts";
import { useWarehousesForDropdown } from "@/features/inventory/hooks/useWarehousesForDropdown";
import { useTranslation } from "@/hooks/use-translation";
import { formatNumber } from "@/lib/formatters";

function MovementsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();

  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = 20;

  const productId = searchParams.get("productId") ?? undefined;
  const warehouseId = searchParams.get("warehouseId") ?? undefined;
  const movementType = searchParams.get("movementType") ?? undefined;
  const referenceType = searchParams.get("referenceType") ?? undefined;

  const fromParam = searchParams.get("from") ?? undefined;
  const toParam = searchParams.get("to") ?? undefined;
  const from = fromParam && fromParam.length === 10 ? `${fromParam}T00:00:00` : fromParam;
  const to = toParam && toParam.length === 10 ? `${toParam}T23:59:59` : toParam;

  const isKardex = !!productId;

  const { data: products, isLoading: productsLoading } = useProducts({
    page: 1,
    pageSize: 1000,
  });
  const { data: warehouses, isLoading: warehousesLoading } =
    useWarehousesForDropdown();
  const { data: types, isLoading: typesLoading } = useStockMovementTypes();
  const { data: references, isLoading: referencesLoading } =
    useStockMovementReferenceTypes();

  const { data: listData, isLoading: listLoading } = useStockMovements(
    {
      page,
      pageSize,
      productId,
      warehouseId,
      movementType,
      referenceType,
      from,
      to,
    },
    { enabled: !isKardex }
  );

  const { data: kardex, isLoading: kardexLoading } = useKardex(
    { productId: productId ?? "", warehouseId, from, to },
    { enabled: isKardex }
  );

  const productOptions = (products?.items ?? []).map((product) => ({
    value: product.id,
    label: `${product.name} (${product.sku})`,
  }));

  if (productId && !productOptions.some((opt) => opt.value === productId)) {
    const name = kardex?.items[0]?.productName;
    if (name) {
      productOptions.unshift({ value: productId, label: name });
    }
  }

  const warehouseOptions = (warehouses ?? []).map((warehouse) => ({
    value: warehouse.id,
    label: warehouse.name,
  }));

  const movements = isKardex ? kardex?.items ?? [] : listData?.items ?? [];
  const isLoading = isKardex ? kardexLoading : listLoading;

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/inventory/movements?${params.toString()}`);
  };

  const handleBackToLog = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("productId");
    params.delete("page");
    const query = params.toString();
    router.push(query ? `/inventory/movements?${query}` : "/inventory/movements");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {isKardex
              ? t("inventory.movements.kardexTitle")
              : t("inventory.movements.title")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isKardex
              ? t("inventory.movements.kardexDescription")
              : t("inventory.movements.listPageDescription")}
          </p>
        </div>
        {isKardex && (
          <Button variant="outline" className="gap-2" onClick={handleBackToLog}>
            <History className="h-4 w-4" />
            {t("inventory.movements.allMovements")}
          </Button>
        )}
      </div>

      <StockMovementFilters
        productOptions={productOptions}
        productsLoading={productsLoading}
        warehouseOptions={warehouseOptions}
        warehousesLoading={warehousesLoading}
        typeOptions={types ?? []}
        typesLoading={typesLoading}
        referenceOptions={references ?? []}
        referencesLoading={referencesLoading}
      />

      {isKardex && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">
                {t("inventory.movements.openingBalance")}
              </p>
              <p className="text-xl font-semibold tabular-nums">
                {formatNumber(kardex?.openingBalance ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">
                {t("inventory.movements.closingBalance")}
              </p>
              <p className="text-xl font-semibold tabular-nums">
                {formatNumber(kardex?.closingBalance ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">
                {t("inventory.movements.movementsCount")}
              </p>
              <p className="text-xl font-semibold tabular-nums">
                {formatNumber(kardex?.items.length ?? 0)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <StockMovementsTable
        movements={movements}
        isLoading={isLoading}
        showBalance={isKardex}
        page={isKardex ? 1 : listData?.page ?? page}
        pageSize={isKardex ? movements.length || pageSize : listData?.pageSize ?? pageSize}
        totalCount={isKardex ? movements.length : listData?.totalCount ?? 0}
        totalPages={isKardex ? 1 : listData?.totalPages ?? 0}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

export default function MovementsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <MovementsContent />
    </Suspense>
  );
}
