"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Banknote, Printer, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Alert,
} from "@/components/ui";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SupplierInvoiceStatusBadge } from "./SupplierInvoiceStatusBadge";
import { PaymentMethodBadge } from "./PaymentMethodBadge";
import { SupplierInvoiceStatusActions } from "./SupplierInvoiceStatusActions";
import { PurchasePaymentDialog } from "./PurchasePaymentDialog";
import { useSupplierInvoice } from "../hooks/useSupplierInvoice";
import { useDeletePurchasePayment } from "../hooks/useDeletePurchasePayment";
import type { PurchasePaymentItem } from "../types/supplier-invoice.types";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useTranslation } from "@/hooks/use-translation";
import { SupplierInvoicePrint } from "@/components/print/supplier-invoice-print";
import { usePrint } from "@/hooks/use-print";
import type { AxiosError } from "axios";
import type { ApiResponse } from "@/types/auth";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}

export default function SupplierInvoiceDetails({
  invoiceId,
}: {
  invoiceId: string;
}) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const { handlePrint } = usePrint();
  const [showPrint, setShowPrint] = useState(false);
  const { data: invoice, isLoading, error } = useSupplierInvoice(invoiceId);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] =
    useState<PurchasePaymentItem | null>(null);
  const deletePayment = useDeletePurchasePayment(invoiceId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !invoice) {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">{t("supplierInvoice.notFound")}</h1>
            <p className="text-muted-foreground text-sm">
              {t("supplierInvoice.notFoundDescription")}
            </p>
          </div>
        </div>
        {axiosError?.response?.data?.message && (
          <Alert variant="destructive">
            <p>{axiosError.response.data.message}</p>
          </Alert>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">
              <span className="font-mono">{invoice.invoiceNumber}</span>
            </h1>
            <p className="text-muted-foreground text-sm">{t("supplierInvoice.details")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShowPrint(true)}
          >
            <Printer className="h-4 w-4" />
            {t("common.print")}
          </Button>
          <SupplierInvoiceStatusBadge status={invoice.status} />
        </div>
      </div>

      <SupplierInvoiceStatusActions
        invoiceId={invoice.id}
        status={invoice.status}
        onNewPayment={() => setPaymentOpen(true)}
      />

      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t("supplierInvoice.info")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <InfoRow label={t("supplierInvoice.supplier")} value={invoice.supplierName} />
            <InfoRow
              label={t("supplierInvoice.purchaseOrder")}
              value={<span className="font-mono">{invoice.purchaseOrderNumber}</span>}
            />
            <InfoRow label={t("supplierInvoice.issueDate")} value={formatDate(invoice.issueDate, language)} />
            <InfoRow label={t("supplierInvoice.dueDate")} value={formatDate(invoice.dueDate, language)} />
            <InfoRow label={t("supplierInvoice.subtotal")} value={formatCurrency(invoice.subtotal, language)} />
            <InfoRow label={t("supplierInvoice.taxAmount")} value={formatCurrency(invoice.taxAmount, language)} />
            <InfoRow label={t("supplierInvoice.netAmount")} value={formatCurrency(invoice.netAmount, language)} />
            <InfoRow
              label={t("supplierInvoice.paidAmount")}
              value={
                <span className="text-emerald-600">
                  {formatCurrency(invoice.paidAmount, language)}
                </span>
              }
            />
            <InfoRow
              label={t("supplierInvoice.remainingAmount")}
              value={
                <span className="text-amber-600">
                  {formatCurrency(invoice.remainingAmount, language)}
                </span>
              }
            />
            {invoice.supplierReference && (
              <InfoRow label={t("supplierInvoice.supplierReference")} value={invoice.supplierReference} />
            )}
            {invoice.notes && (
              <InfoRow label={t("supplierInvoice.notes")} value={invoice.notes} />
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{t("supplierInvoice.payments")}</CardTitle>
            {(invoice.status === "Received" || invoice.status === "PartiallyPaid") && (
              <Button onClick={() => setPaymentOpen(true)} className="gap-2" size="sm">
                <Banknote className="h-4 w-4" />
                {t("supplierInvoice.newPayment")}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {invoice.payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <Banknote className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                {t("supplierInvoice.noPayments")}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t("purchasePayment.paymentDate")}</TableHead>
                  <TableHead className="text-end">{t("purchasePayment.amount")}</TableHead>
                  <TableHead>{t("purchasePayment.method")}</TableHead>
                  <TableHead>{t("purchasePayment.reference")}</TableHead>
                  {invoice.payments.some((p) => p.notes) && (
                    <TableHead>{t("purchasePayment.notes")}</TableHead>
                  )}
                  <TableHead className="text-end">
                    {t("common.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.payments.map((payment) => (
                  <TableRow key={payment.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDate(payment.paymentDate, language)}
                    </TableCell>
                    <TableCell className="text-end font-mono text-xs tabular-nums">
                      {formatCurrency(payment.amount, language)}
                    </TableCell>
                    <TableCell>
                      <PaymentMethodBadge method={payment.method} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {payment.reference || "—"}
                    </TableCell>
                    {invoice.payments.some((p) => p.notes) && (
                      <TableCell className="text-muted-foreground text-xs">
                        {payment.notes || "-"}
                      </TableCell>
                    )}
                    <TableCell className="px-4 py-3 text-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={invoice.status === "Cancelled"}
                        onClick={() => setPaymentToDelete(payment)}
                        title={t("common.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PurchasePaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        invoice={invoice}
      />

      <ConfirmDialog
        open={paymentToDelete !== null}
        onOpenChange={(open) => !open && setPaymentToDelete(null)}
        title={t("confirm.delete.title")}
        description={t("confirm.delete.description")}
        confirmLabel={t("common.delete")}
        variant="danger"
        isLoading={deletePayment.isPending}
        onConfirm={() => {
          if (!paymentToDelete) return;
          deletePayment.mutate(paymentToDelete.id, {
            onSettled: () => setPaymentToDelete(null),
          });
        }}
      />

      {showPrint && (
        <div className="fixed inset-0 z-50 bg-white overflow-auto">
          <div className="no-print flex items-center justify-between p-4 border-b bg-gray-50">
            <h3 className="font-semibold text-lg">{t("print.preview")}</h3>
            <div className="flex gap-2">
              <Button onClick={handlePrint} className="gap-2">
                <Printer className="h-4 w-4" />
                {t("print.print")}
              </Button>
              <Button variant="outline" onClick={() => setShowPrint(false)}>
                {t("print.close")}
              </Button>
            </div>
          </div>
          <SupplierInvoicePrint invoice={invoice} />
        </div>
      )}
    </div>
  );
}
