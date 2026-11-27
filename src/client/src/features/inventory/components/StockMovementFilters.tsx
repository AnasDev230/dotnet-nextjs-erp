"use client";

import { useCallback, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "@/components/ui";
import { useTranslation } from "@/hooks/use-translation";
import { movementTypeLabel, referenceTypeLabel } from "./movement-badges";

interface Option {
  value: string;
  label: string;
}

interface StockMovementFiltersProps {
  productOptions: Option[];
  productsLoading: boolean;
  warehouseOptions: Option[];
  warehousesLoading: boolean;
  typeOptions: string[];
  typesLoading: boolean;
  referenceOptions: string[];
  referencesLoading: boolean;
}

const dateInputClass =
  "h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const selectClass =
  "flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function StockMovementFilters({
  productOptions,
  productsLoading,
  warehouseOptions,
  warehousesLoading,
  typeOptions,
  typesLoading,
  referenceOptions,
  referencesLoading,
}: StockMovementFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      params.delete("page");
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname]
  );

  return (
    <div className="flex flex-wrap items-end gap-3">
      <select
        className={selectClass}
        aria-label={t("inventory.movements.product")}
        value={searchParams.get("productId") ?? ""}
        onChange={(e) => updateParams({ productId: e.target.value || undefined })}
        disabled={productsLoading}
      >
        <option value="">
          {productsLoading
            ? t("common.loading")
            : t("inventory.movements.allProducts")}
        </option>
        {productOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        aria-label={t("inventory.movements.warehouse")}
        value={searchParams.get("warehouseId") ?? ""}
        onChange={(e) => updateParams({ warehouseId: e.target.value || undefined })}
        disabled={warehousesLoading}
      >
        <option value="">
          {warehousesLoading
            ? t("common.loading")
            : t("inventory.movements.allWarehouses")}
        </option>
        {warehouseOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        aria-label={t("inventory.movements.type")}
        value={searchParams.get("movementType") ?? ""}
        onChange={(e) => updateParams({ movementType: e.target.value || undefined })}
        disabled={typesLoading}
      >
        <option value="">
          {typesLoading ? t("common.loading") : t("inventory.movements.allTypes")}
        </option>
        {typeOptions.map((type) => (
          <option key={type} value={type}>
            {movementTypeLabel(type, t)}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        aria-label={t("inventory.movements.reference")}
        value={searchParams.get("referenceType") ?? ""}
        onChange={(e) => updateParams({ referenceType: e.target.value || undefined })}
        disabled={referencesLoading}
      >
        <option value="">
          {referencesLoading
            ? t("common.loading")
            : t("inventory.movements.allReferences")}
        </option>
        {referenceOptions.map((type) => (
          <option key={type} value={type}>
            {referenceTypeLabel(type, t)}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">
          {t("inventory.movements.dateFrom")}
        </span>
        <input
          type="date"
          className={dateInputClass}
          value={searchParams.get("from")?.slice(0, 10) ?? ""}
          onChange={(e) => updateParams({ from: e.target.value || undefined })}
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">
          {t("inventory.movements.dateTo")}
        </span>
        <input
          type="date"
          className={dateInputClass}
          value={searchParams.get("to")?.slice(0, 10) ?? ""}
          onChange={(e) => updateParams({ to: e.target.value || undefined })}
        />
      </label>

      {searchParams.toString() && (
        <Button variant="ghost" size="sm" onClick={() => router.push(pathname)}>
          {t("common.clearFilters")}
        </Button>
      )}
    </div>
  );
}
