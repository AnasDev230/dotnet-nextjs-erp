import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/error-handler";
import { deletePurchasePayment } from "../api/purchase-payments";

export function useDeletePurchasePayment(invoiceId: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: (id: string) => deletePurchasePayment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-payments"] });
      queryClient.invalidateQueries({
        queryKey: ["supplier-invoice", invoiceId],
      });
      queryClient.invalidateQueries({ queryKey: ["supplier-invoices"] });
      success(t("toast.deleted"));
    },
    onError: (err) => {
      error(
        t("toast.error.generic"),
        getErrorMessage(err) || t("common.unexpectedError")
      );
    },
  });
}
