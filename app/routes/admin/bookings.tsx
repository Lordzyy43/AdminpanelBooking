import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Flag, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { ConfirmDialog } from "~/components/confirm-dialog";
import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminBooking,
  cancelBooking,
  confirmBooking,
  finishBooking,
  getAdminBookings,
} from "~/features/admin/admin-api";
import { formatCurrency, formatDate, formatLabel } from "~/lib/format";

type BookingAction = "confirm" | "finish" | "cancel";

type PendingBookingAction = {
  action: BookingAction;
  booking: AdminBooking;
};

export default function AdminBookings() {
  const queryClient = useQueryClient();
  const [pendingAction, setPendingAction] = useState<PendingBookingAction | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminBookings,
    queryKey: ["admin", "bookings"],
  });

  const actionMutation = useMutation({
    mutationFn: async ({ action, booking }: PendingBookingAction) => {
      if (action === "confirm") {
        return confirmBooking(booking.booking_id);
      }

      if (action === "finish") {
        return finishBooking(booking.booking_id);
      }

      return cancelBooking(booking.booking_id, cancelReason);
    },
    onSuccess: async () => {
      setPendingAction(null);
      setCancelReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "payments"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-summary"] }),
      ]);
    },
  });

  const dialogCopy = useMemo(() => {
    if (!pendingAction) {
      return null;
    }

    const bookingCode = pendingAction.booking.booking_code;

    if (pendingAction.action === "confirm") {
      return {
        confirmLabel: "Confirm booking",
        description: `This will mark ${bookingCode} as confirmed.`,
        title: "Confirm booking?",
      };
    }

    if (pendingAction.action === "finish") {
      return {
        confirmLabel: "Finish booking",
        description: `This will mark ${bookingCode} as finished.`,
        title: "Finish booking?",
      };
    }

    return {
      confirmLabel: "Cancel booking",
      description: `This will cancel ${bookingCode} and cancel its pending payment if one exists.`,
      title: "Cancel booking?",
    };
  }, [pendingAction]);

  const state = <QueryState error={error} isLoading={isLoading} />;

  if (isLoading || error) {
    return state;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Bookings</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Operational booking list from admin_bookings().
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Schedule</th>
                <th className="px-4 py-3 font-medium">Booking Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((booking) => (
                <tr className="align-top" key={booking.booking_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.booking_code}</p>
                    <p className="text-slate-500 text-xs">{formatDate(booking.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.customer_name}</p>
                    <p className="text-slate-500 text-xs">{booking.customer_email ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.venue_name}</p>
                    <p className="text-slate-500 text-xs">{booking.court_name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{formatDate(booking.booking_date)}</p>
                    <p className="text-slate-500 text-xs">{booking.slot_labels ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.booking_status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.payment_status} />
                    <p className="mt-1 text-slate-500 text-xs">
                      {formatLabel(booking.payment_method)}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(booking.total_price)}
                  </td>
                  <td className="px-4 py-3">
                    <BookingActions booking={booking} onAction={setPendingAction} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No bookings found.</p>}
      </div>

      <ConfirmDialog
        confirmLabel={dialogCopy?.confirmLabel ?? "Confirm"}
        description={dialogCopy?.description ?? ""}
        error={actionMutation.error?.message ?? null}
        isOpen={Boolean(pendingAction)}
        isPending={actionMutation.isPending}
        onCancel={() => {
          setPendingAction(null);
          setCancelReason("");
          actionMutation.reset();
        }}
        onConfirm={() => {
          if (pendingAction) {
            actionMutation.mutate(pendingAction);
          }
        }}
        reason={cancelReason}
        reasonLabel="Cancellation reason"
        reasonPlaceholder="Optional note sent to the customer"
        setReason={pendingAction?.action === "cancel" ? setCancelReason : undefined}
        title={dialogCopy?.title ?? ""}
      />
    </section>
  );
}

function BookingActions({
  booking,
  onAction,
}: {
  booking: AdminBooking;
  onAction: (action: PendingBookingAction) => void;
}) {
  const canConfirm = booking.booking_status === "pending_payment";
  const canFinish = booking.booking_status === "confirmed";
  const canCancel =
    booking.booking_status === "pending_payment" || booking.booking_status === "confirmed";

  if (!canConfirm && !canFinish && !canCancel) {
    return <p className="text-right text-slate-400 text-xs">No actions</p>;
  }

  return (
    <div className="flex justify-end gap-2">
      {canConfirm && (
        <button
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 px-2.5 py-1.5 font-medium text-emerald-700 text-xs hover:bg-emerald-50"
          onClick={() => onAction({ action: "confirm", booking })}
          type="button"
        >
          <Check className="h-3.5 w-3.5" />
          Confirm
        </button>
      )}
      {canFinish && (
        <button
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
          onClick={() => onAction({ action: "finish", booking })}
          type="button"
        >
          <Flag className="h-3.5 w-3.5" />
          Finish
        </button>
      )}
      {canCancel && (
        <button
          className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
          onClick={() => onAction({ action: "cancel", booking })}
          type="button"
        >
          <XCircle className="h-3.5 w-3.5" />
          Cancel
        </button>
      )}
    </div>
  );
}
