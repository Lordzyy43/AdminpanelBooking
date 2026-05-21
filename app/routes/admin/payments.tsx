import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "~/components/confirm-dialog";
import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { type AdminPayment, confirmPayment, getAdminPayments } from "~/features/admin/admin-api";
import { formatCurrency, formatDateTime, formatLabel } from "~/lib/format";

export default function AdminPayments() {
  const queryClient = useQueryClient();
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(null);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminPayments,
    queryKey: ["admin", "payments"],
  });

  const confirmPaymentMutation = useMutation({
    mutationFn: (payment: AdminPayment) => confirmPayment(payment.payment_id),
    onSuccess: async () => {
      setSelectedPayment(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "payments"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-summary"] }),
      ]);
    },
  });

  const state = <QueryState error={error} isLoading={isLoading} />;

  if (isLoading || error) {
    return state;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Payments</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Payment verification queue from admin_payments().
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Paid At</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((payment) => (
                <tr className="align-top" key={payment.payment_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{payment.booking_code}</p>
                    <p className="text-slate-500 text-xs">{payment.provider_reference ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{payment.customer_name}</p>
                    <p className="text-slate-500 text-xs">{payment.customer_email ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{payment.venue_name}</p>
                    <p className="text-slate-500 text-xs">{payment.court_name}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{formatLabel(payment.method)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={payment.payment_status} />
                  </td>
                  <td className="px-4 py-3">{formatDateTime(payment.paid_at)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <PaymentActions payment={payment} onConfirm={setSelectedPayment} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No payments found.</p>}
      </div>

      <ConfirmDialog
        confirmLabel="Confirm payment"
        description={
          selectedPayment
            ? `This will mark ${selectedPayment.booking_code} as paid and confirm its booking.`
            : ""
        }
        error={confirmPaymentMutation.error?.message ?? null}
        isOpen={Boolean(selectedPayment)}
        isPending={confirmPaymentMutation.isPending}
        onCancel={() => {
          setSelectedPayment(null);
          confirmPaymentMutation.reset();
        }}
        onConfirm={() => {
          if (selectedPayment) {
            confirmPaymentMutation.mutate(selectedPayment);
          }
        }}
        title="Confirm payment?"
      />
    </section>
  );
}

function PaymentActions({
  onConfirm,
  payment,
}: {
  onConfirm: (payment: AdminPayment) => void;
  payment: AdminPayment;
}) {
  if (payment.payment_status !== "pending") {
    return <p className="text-right text-slate-400 text-xs">No actions</p>;
  }

  return (
    <div className="flex justify-end">
      <button
        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 px-2.5 py-1.5 font-medium text-emerald-700 text-xs hover:bg-emerald-50"
        onClick={() => onConfirm(payment)}
        type="button"
      >
        <Check className="h-3.5 w-3.5" />
        Confirm
      </button>
    </div>
  );
}
